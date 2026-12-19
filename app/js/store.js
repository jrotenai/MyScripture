// Personal study data. Saved privately per person in the artifact database when the
// page runs on claude.ai (path data/users/<id>, readable by nobody else), and mirrored
// in this browser's localStorage so the app works offline or outside claude.ai.
// Item types: bookmark, highlight, note, collection, saved, plan, history, progress, search
//
// Profiles ("Who's reading?"): several people can share one device, each with their own
// library and preferences. Profiles are not accounts: there is no password, and anyone
// using the device can open any profile. The first profile ("main") keeps the original
// storage key so data saved before profiles existed is kept.
const LS = "scripture.v1";
const REG = "scripture.profiles";
const CHOSEN = "scripture.profileChosen"; // sessionStorage: picked during this visit
export const COLORS = ["#9a7a35", "#5f7a52", "#a4574b", "#4d6f8c", "#7a5a86", "#4f5b5e"];
let reg = { list: [], current: null };
let state = { items: {}, prefs: {} };
let db = null, uid = null, coll = null, cloudDocs = null;
const subs = new Set();
export const backend = { kind: "browser" };
const keyFor = (id) => (id === "main" ? LS : `${LS}.${id}`);
const docPrefix = () => (reg.current && reg.current !== "main" ? reg.current + "~" : "");

function loadReg() {
  try { const r = JSON.parse(localStorage.getItem(REG) || "null"); if (r && Array.isArray(r.list)) reg = r; } catch {}
  if (!reg.list.length) {
    // data from before profiles existed becomes the first profile
    let legacy = null; try { legacy = JSON.parse(localStorage.getItem(LS) || "null"); } catch {}
    if (legacy && legacy.items && Object.keys(legacy.items).length) { reg = { list: [{ id: "main", name: "Me", color: COLORS[0], t: Date.now() }], current: "main" }; saveReg(); }
  }
  if (reg.current && !reg.list.some((p) => p.id === reg.current)) reg.current = reg.list[0]?.id || null;
}
function saveReg() { try { localStorage.setItem(REG, JSON.stringify(reg)); } catch {} remoteReg(); }
function loadLocal() {
  state = { items: {}, prefs: {} };
  if (reg.current) { try { const s = JSON.parse(localStorage.getItem(keyFor(reg.current)) || "null"); if (s && s.items) state = s; } catch {} }
  state.prefs ||= {};
}
function saveLocal() { if (!reg.current) return; try { localStorage.setItem(keyFor(reg.current), JSON.stringify(state)); } catch {} }
loadReg(); loadLocal();

// ---- profiles API
export const profiles = () => reg.list.slice();
export const currentProfile = () => reg.list.find((p) => p.id === reg.current) || null;
export const chosenThisVisit = () => { try { return !!reg.current && sessionStorage.getItem(CHOSEN) === reg.current; } catch { return !!reg.current; } };
export function switchProfile(id) {
  if (!reg.list.some((p) => p.id === id)) return;
  reg.current = id; saveReg(); loadLocal();
  try { sessionStorage.setItem(CHOSEN, id); } catch {}
  mergeCloud(); emit();
}
export function createProfile(name, color, photo) {
  const id = reg.list.length || localStorage.getItem(LS) ? "p" + Date.now().toString(36) : "main";
  const p = { id: reg.list.some((x) => x.id === id) ? "p" + Date.now().toString(36) : id, name: String(name).trim().slice(0, 24) || "Reader", color: color || COLORS[reg.list.length % COLORS.length], ...(photo ? { photo } : {}), t: Date.now() };
  reg.list.push(p); saveReg(); return p;
}
export function updateProfile(id, patch) {
  const p = reg.list.find((x) => x.id === id); if (!p) return;
  if (patch.name != null) p.name = String(patch.name).trim().slice(0, 24) || p.name;
  if (patch.color) p.color = patch.color;
  if (patch.photo !== undefined) { if (patch.photo) p.photo = patch.photo; else delete p.photo; }
  p.u = Date.now(); saveReg(); emit();
}
export function deleteProfile(id) {
  const p = reg.list.find((x) => x.id === id); if (!p) return;
  let data = null; try { data = JSON.parse(localStorage.getItem(keyFor(id)) || "null"); } catch {}
  try { localStorage.removeItem(keyFor(id)); } catch {}
  if (db && coll) { // remove this profile's synced items too
    const pre = id === "main" ? "" : id + "~";
    const ids = new Set([...Object.keys(data?.items || {}), "prefs", ...(cloudDocs || []).filter((d) => (pre ? d.startsWith(pre) : !d.includes("~") && d !== "_profiles")).map((d) => d.slice(pre.length))]);
    for (const k of ids) db.doc(coll + "/" + docId(pre + k)).delete().catch(() => {});
  }
  reg.list = reg.list.filter((x) => x.id !== id);
  if (reg.current === id) { reg.current = null; state = { items: {}, prefs: {} }; try { sessionStorage.removeItem(CHOSEN); } catch {} }
  saveReg(); emit();
}
export const initials = (name) => (String(name || "?").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2) || "?").toUpperCase();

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
const docId = (id) => id.replace(/[\/.#$\[\]]/g, "_");
function remote(id, val) { if (!coll || !reg.current) return; pending.set(docPrefix() + id, val); clearTimeout(flushT); flushT = setTimeout(flush, 600); }
function remoteReg() { if (!coll) return; pending.set("_profiles", { id: "_profiles", type: "profiles", list: reg.list, u: Date.now() }); clearTimeout(flushT); flushT = setTimeout(flush, 600); }
function remoteSoon(id) { remote(id, state.items[id]); }
async function flush() {
  const batch = [...pending]; pending.clear();
  for (const [id, val] of batch) {
    try {
      const d = db.doc(coll + "/" + docId(id));
      if (val) await d.set(JSON.parse(JSON.stringify(val))); else await d.delete();
    } catch (e) { console.warn("save failed", e); backend.error = String(e?.message || e); }
  }
}
// Resolves once synced profiles (inside Claude) have loaded, or straight away elsewhere.
let readyDone; export const ready = new Promise((r) => (readyDone = r));
export const syncing = () => !!window.claude?.use;
export async function connect() {
  try { return await connectInner(); } finally { readyDone(); }
}
async function connectInner() {
  try {
    const use = window.claude?.use; if (!use) return;
    const [d, u] = await Promise.all([use("db"), use("user")]);
    if (!d || !u) return;
    const id = await u.id?.(); if (!id) return;
    db = d; uid = id; coll = "data/users/" + uid;
    const snap = await db.collection(coll).get();
    backend.kind = "cloud";
    cloudDocs = snap.docs.map((s) => s.id);
    connect.snap = snap.docs.map((s) => [s.id, s.data()]);
    // profile list: union of this device's and the synced list
    const rp = connect.snap.find(([k]) => k === "_profiles")?.[1];
    if (rp?.list) { for (const p of rp.list) if (!reg.list.some((x) => x.id === p.id)) reg.list.push(p); try { localStorage.setItem(REG, JSON.stringify(reg)); } catch {} }
    remoteReg();
    mergeCloud(); emit();
  } catch (e) { console.warn("cloud library unavailable", e); }
}
// merge the current profile's synced items with this device's: newest wins
function mergeCloud() {
  if (!connect.snap || !reg.current) return;
  const pre = docPrefix(); const remoteItems = {};
  for (const [k, v] of connect.snap) {
    if (k === "_profiles" || !v || !v.id) continue;
    if (pre ? !k.startsWith(pre) : k.includes("~")) continue;
    remoteItems[v.id] = { ...v };
  }
  for (const [k, v] of Object.entries(remoteItems)) {
    if (k === "prefs") { if (!state.prefs._u || (v.u || 0) > state.prefs._u) state.prefs = { ...state.prefs, ...v.v }; continue; }
    const l = state.items[k]; if (!l || (v.u || 0) > (l.u || 0)) state.items[k] = v;
  }
  for (const [k, v] of Object.entries(state.items)) if (!remoteItems[k] || (v.u || 0) > (remoteItems[k].u || 0)) remote(k, v);
  saveLocal();
}
export function exportAll() { return JSON.stringify({ profile: currentProfile()?.name, ...state }, null, 1); }
