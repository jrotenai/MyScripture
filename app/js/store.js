// Personal study data. Saved privately per person in the artifact database when the
// page runs on claude.ai (path data/users/<id>, readable by nobody else), and mirrored
// in this browser's localStorage so the app works offline or outside claude.ai.
// Item types: bookmark, highlight, note, collection, saved, plan, history, progress, search
const LS = "scripture.v1";
let state = { items: {}, prefs: {} };
let db = null, uid = null, coll = null;
const subs = new Set();
export const backend = { kind: "browser" };

function loadLocal() {
  try { const s = JSON.parse(localStorage.getItem(LS) || "null"); if (s && s.items) state = s; } catch {}
  state.prefs ||= {};
}
function saveLocal() { try { localStorage.setItem(LS, JSON.stringify(state)); } catch {} }
loadLocal();

const emit = () => subs.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
export const onChange = (f) => { subs.add(f); return () => subs.delete(f); };

export function list(type) {
  return Object.values(state.items).filter((i) => i.type === type).sort((a, b) => (b.t || 0) - (a.t || 0));
}
export const get = (id) => state.items[id];
export function put(item) {
  item.t = item.t || Date.now(); item.u = Date.now();
  state.items[item.id] = item; saveLocal(); emit(); remote(item.id, item);
  return item;
}
export function del(id) { delete state.items[id]; saveLocal(); emit(); remote(id, null); }
export const uidGen = (p) => p + "-" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

export const pref = (k, d) => (k in state.prefs ? state.prefs[k] : d);
export function setPref(k, v) {
  state.prefs[k] = v; saveLocal(); emit();
  const p = { id: "prefs", type: "prefs", v: state.prefs, u: Date.now() };
  remote("prefs", p);
}

// ---- convenience for verse-keyed things
export const bookmarkFor = (k) => state.items["bm-" + k];
export const highlightFor = (k) => state.items["hl-" + k];
export function notesFor(k) { return list("note").filter((n) => n.ref === k || (n.refs || []).includes(k)); }
export function toggleBookmark(k) { if (bookmarkFor(k)) del("bm-" + k); else put({ id: "bm-" + k, type: "bookmark", ref: k }); }
export function setHighlight(k, color) { if (!color) del("hl-" + k); else put({ id: "hl-" + k, type: "highlight", ref: k, color }); }

// reading history + progress
export function visit(b, c) {
  const h = state.items.history || { id: "history", type: "history", list: [] };
  h.list = [{ b, c, t: Date.now() }, ...h.list.filter((x) => !(x.b === b && x.c === c))].slice(0, 120);
  state.items.history = h; h.u = Date.now(); saveLocal(); remoteSoon("history");
  setPref("last", { b, c });
}
export const historyList = () => (state.items.history?.list || []);
export function markRead(b, c, on = true) {
  const p = state.items.progress || { id: "progress", type: "progress", read: {} };
  const k = b + "." + c;
  if (on) p.read[k] = Date.now(); else delete p.read[k];
  state.items.progress = p; p.u = Date.now(); saveLocal(); emit(); remoteSoon("progress");
}
export const readMap = () => (state.items.progress?.read || {});
export function addSearch(q) {
  const s = state.items.searches || { id: "searches", type: "searches", list: [] };
  s.list = [q, ...s.list.filter((x) => x !== q)].slice(0, 30);
  state.items.searches = s; s.u = Date.now(); saveLocal(); remoteSoon("searches");
}
export const searchHistory = () => (state.items.searches?.list || []);

// ---- remote (claude.ai artifact database), optional
const pending = new Map(); let flushT = null;
function remote(id, val) { if (!coll) return; pending.set(id, val); clearTimeout(flushT); flushT = setTimeout(flush, 600); }
function remoteSoon(id) { remote(id, state.items[id]); }
async function flush() {
  const batch = [...pending]; pending.clear();
  for (const [id, val] of batch) {
    try {
      const d = db.doc(coll + "/" + id.replace(/[\/.#$\[\]]/g, "_"));
      if (val) await d.set(JSON.parse(JSON.stringify(val))); else await d.delete();
    } catch (e) { console.warn("save failed", e); backend.error = String(e?.message || e); }
  }
}
export async function connect() {
  try {
    const use = window.claude?.use; if (!use) return;
    const [d, u] = await Promise.all([use("db"), use("user")]);
    if (!d || !u) return;
    const id = await u.id?.(); if (!id) return;
    db = d; uid = id; coll = "data/users/" + uid;
    const snap = await db.collection(coll).get();
    if (snap.metadata?.fromCache && !snap.docs.length) { backend.kind = "cloud"; return; }
    const remoteItems = {};
    for (const s of snap.docs) { const v = s.data(); if (v && v.id) remoteItems[v.id] = { ...v }; }
    // merge: newest wins; push local-only items up
    for (const [k, v] of Object.entries(remoteItems)) {
      if (k === "prefs") { if (!state.prefs._u || (v.u || 0) > state.prefs._u) state.prefs = { ...state.prefs, ...v.v }; continue; }
      const l = state.items[k]; if (!l || (v.u || 0) > (l.u || 0)) state.items[k] = v;
    }
    for (const [k, v] of Object.entries(state.items)) if (!remoteItems[k] || (v.u || 0) > (remoteItems[k].u || 0)) remote(k, v);
    saveLocal(); backend.kind = "cloud"; emit();
  } catch (e) { console.warn("cloud library unavailable", e); }
}
export function exportAll() { return JSON.stringify(state, null, 1); }
