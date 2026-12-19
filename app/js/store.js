// Personal study data: profiles ("Who's reading?") and each profile's library and settings.
//
// Where it lives
// - Always cached in this browser's localStorage, so the app works offline.
// - Inside Claude: synced to the person's private Claude storage (data/users/<id>).
// - On the public site, when signed in: synced to the person's account (Supabase, see account.js).
//   A signed-in account has its own set of profiles, kept apart from this device's profiles.
// - Otherwise: this browser only. Profiles are then not accounts: no password, and anyone
//   using the browser can open them.
//
// Item types: bookmark, highlight, note, collection, saved, plan, history, progress, searches, prefs
export const COLORS = ["#9a7a35", "#5f7a52", "#a4574b", "#4d6f8c", "#7a5a86", "#4f5b5e"];
const LS = "scripture.v1";               // device profile "main" (kept from before profiles existed)
const DEVICE_REG = "scripture.profiles";
const CHOSEN = "scripture.profileChosen"; // sessionStorage: profile picked during this visit

let ns = "";                // "" = this device, "acct.<user id>" = a signed-in account
let reg = { list: [], current: null };
let state = { items: {}, prefs: {} };
const subs = new Set();
export const backend = { kind: "browser", error: null, email: null };

const regKey = () => (ns ? `scripture.${ns}.profiles` : DEVICE_REG);
const dataKey = (id) => (ns ? `scripture.${ns}.p.${id}` : id === "main" ? LS : `${LS}.${id}`);
const chosenKey = () => CHOSEN + (ns ? "." + ns : "");
const lsGet = (k) => { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };

function loadReg() {
  reg = { list: [], current: null };
  const r = lsGet(regKey()); if (r && Array.isArray(r.list)) reg = r;
  if (!ns && !reg.list.length) {
    // a library saved before profiles existed becomes the first profile
    const legacy = lsGet(LS);
    if (legacy?.items && Object.keys(legacy.items).length) { reg = { list: [{ id: "main", name: "Me", color: COLORS[0], t: Date.now() }], current: "main" }; saveRegLocal(); }
  }
  if (reg.current && !reg.list.some((p) => p.id === reg.current)) reg.current = reg.list[0]?.id || null;
}
const saveRegLocal = () => lsSet(regKey(), reg);
function saveReg() { saveRegLocal(); remoteReg(); }
function loadLocal() {
  state = { items: {}, prefs: {} };
  if (reg.current) { const s = lsGet(dataKey(reg.current)); if (s?.items) state = s; }
  state.prefs ||= {};
}
function saveLocal() { if (reg.current) lsSet(dataKey(reg.current), state); }
loadReg(); loadLocal();

const emit = () => subs.forEach((f) => { try { f(); } catch (e) { console.error(e); } });
export const onChange = (f) => { subs.add(f); return () => subs.delete(f); };

// ---- profiles API
export const profiles = () => reg.list.slice();
export const currentProfile = () => reg.list.find((p) => p.id === reg.current) || null;
export const chosenThisVisit = () => { try { return !!reg.current && sessionStorage.getItem(chosenKey()) === reg.current; } catch { return !!reg.current; } };
export function switchProfile(id) {
  if (!reg.list.some((p) => p.id === id)) return;
  reg.current = id; saveRegLocal(); loadLocal();
  try { sessionStorage.setItem(chosenKey(), id); } catch {}
  mergeCloud(); emit();
}
const newId = () => "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
export function createProfile(name, color, photo) {
  const id = !ns && !reg.list.length && !localStorage.getItem(LS) ? "main" : newId();
  const p = { id, name: String(name).trim().slice(0, 24) || "Reader", color: color || COLORS[reg.list.length % COLORS.length], ...(photo ? { photo } : {}), t: Date.now(), u: Date.now() };
  reg.list.push(p); saveReg(); emit(); return p;
}
export function updateProfile(id, patch) {
  const p = reg.list.find((x) => x.id === id); if (!p) return;
  if (patch.name != null) p.name = String(patch.name).trim().slice(0, 24) || p.name;
  if (patch.color) p.color = patch.color;
  if (patch.photo !== undefined) { if (patch.photo) p.photo = patch.photo; else delete p.photo; }
  p.u = Date.now(); saveReg(); emit();
}
export function deleteProfile(id) {
  if (!reg.list.some((x) => x.id === id)) return;
  const data = lsGet(dataKey(id));
  try { localStorage.removeItem(dataKey(id)); } catch {}
  if (sync) {
    const ids = new Set([...Object.keys(data?.items || {}), "prefs", ...cloudItems.filter((v) => v._p === id).map((v) => v.id)]);
    sync.delProfile(id, [...ids]).catch((e) => fail(e));
    cloudItems = cloudItems.filter((v) => v._p !== id);
  }
  reg.list = reg.list.filter((x) => x.id !== id);
  if (reg.current === id) { reg.current = null; state = { items: {}, prefs: {} }; try { sessionStorage.removeItem(chosenKey()); } catch {} }
  saveReg(); emit();
}
export const initials = (name) => (String(name || "?").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2) || "?").toUpperCase();

// ---- library items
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
  state.prefs[k] = v; state.prefs._u = Date.now(); saveLocal(); emit();
  remote("prefs", { id: "prefs", type: "prefs", v: state.prefs, u: Date.now() });
}

// convenience for verse-keyed things
export const bookmarkFor = (k) => state.items["bm-" + k];
export const highlightFor = (k) => state.items["hl-" + k];
export function notesFor(k) { return list("note").filter((n) => n.ref === k || (n.refs || []).includes(k)); }
export function toggleBookmark(k) { if (bookmarkFor(k)) del("bm-" + k); else put({ id: "bm-" + k, type: "bookmark", ref: k }); }
export function setHighlight(k, color) { if (!color) del("hl-" + k); else put({ id: "hl-" + k, type: "highlight", ref: k, color }); }

// reading history + progress
export function visit(b, c) {
  const h = state.items.history || { id: "history", type: "history", list: [] };
  h.list = [{ b, c, t: Date.now() }, ...h.list.filter((x) => !(x.b === b && x.c === c))].slice(0, 120);
  state.items.history = h; h.u = Date.now(); saveLocal(); remote("history", h);
  setPref("last", { b, c });
}
export const historyList = () => (state.items.history?.list || []);
export function markRead(b, c, on = true) {
  const p = state.items.progress || { id: "progress", type: "progress", read: {} };
  const k = b + "." + c;
  if (on) p.read[k] = Date.now(); else delete p.read[k];
  state.items.progress = p; p.u = Date.now(); saveLocal(); emit(); remote("progress", p);
}
export const readMap = () => (state.items.progress?.read || {});
export function addSearch(q) {
  const s = state.items.searches || { id: "searches", type: "searches", list: [] };
  s.list = [q, ...s.list.filter((x) => x !== q)].slice(0, 30);
  state.items.searches = s; s.u = Date.now(); saveLocal(); remote("searches", s);
}
export const searchHistory = () => (state.items.searches?.list || []);

// ---- syncing
// A sync adapter: { kind, load() -> {profiles, items:[{_p, id, ...}]}, putReg(list),
//   putItem(profileId, id, value), delItem(profileId, id), delProfile(profileId, itemIds) }
let sync = null;
let cloudItems = [];
const pending = new Map(); let regDirty = false, flushT = null, flushing = null;
const schedule = () => { clearTimeout(flushT); flushT = setTimeout(flush, 600); };
function fail(e) { console.warn("sync failed", e); backend.error = String(e?.message || e); emit(); }
function remote(id, val) { if (!sync || !reg.current) return; pending.set(reg.current + "\u0000" + id, [reg.current, id, val]); schedule(); }
function remoteReg() { if (!sync) return; regDirty = true; schedule(); }
async function flush() {
  if (!sync) return;
  if (flushing) { await flushing; return schedule(); }
  flushing = (async () => {
    const s = sync;
    try {
      if (regDirty) { regDirty = false; await s.putReg(reg.list.slice()); }
      const batch = [...pending.values()]; pending.clear();
      for (const [p, id, val] of batch) {
        if (s !== sync) return;
        if (val) await s.putItem(p, id, JSON.parse(JSON.stringify(val))); else await s.delItem(p, id);
      }
      backend.error = null;
    } catch (e) { fail(e); }
  })();
  await flushing; flushing = null;
}
export const flushNow = () => { clearTimeout(flushT); return flush(); };

let readyP = Promise.resolve();
export const whenReady = () => readyP;
export const syncing = () => !!sync || !!window.claude?.use;

async function pull(migrateLegacy) {
  const { profiles: rps, items } = await sync.load();
  for (const p of rps || []) { const mine = reg.list.find((x) => x.id === p.id); if (!mine) reg.list.push(p); else if ((p.u || 0) > (mine.u || 0)) Object.assign(mine, p); }
  cloudItems = items || [];
  if (migrateLegacy && !reg.list.some((p) => p.id === "main") && cloudItems.some((v) => v._p === "main"))
    reg.list.unshift({ id: "main", name: "Me", color: COLORS[0], t: Date.now() });
  if (reg.current && !reg.list.some((p) => p.id === reg.current)) reg.current = null;
  saveRegLocal(); remoteReg();
  mergeCloud(); emit();
}
// merge the current profile's synced items with the local copy: newest wins
function mergeCloud() {
  if (!sync || !reg.current) return;
  const remoteItems = {};
  for (const v of cloudItems) { if (v._p !== reg.current || !v.id) continue; const { _p, ...item } = v; remoteItems[item.id] = item; }
  for (const [k, v] of Object.entries(remoteItems)) {
    if (k === "prefs") { if (!state.prefs._u || (v.u || 0) > state.prefs._u) state.prefs = { ...state.prefs, ...v.v }; continue; }
    const l = state.items[k]; if (!l || (v.u || 0) > (l.u || 0)) state.items[k] = v;
  }
  for (const [k, v] of Object.entries(state.items)) if (!remoteItems[k] || (v.u || 0) > (remoteItems[k].u || 0)) remote(k, v);
  if (state.prefs._u && (!remoteItems.prefs || state.prefs._u > (remoteItems.prefs.u || 0))) remote("prefs", { id: "prefs", type: "prefs", v: state.prefs, u: state.prefs._u });
  saveLocal();
}

// Inside Claude: the artifact's private per-user storage
function claudeAdapter(db, coll) {
  const REGDOC = "profiles-registry";
  const docId = (id) => id.replace(/[\/.#$\[\]~]/g, "_");
  const key = (p, id) => docId((p === "main" ? "" : p + "--") + id);
  const isReg = (v) => v.type === "profiles" || v.id === "_profiles" || v.id === REGDOC;
  return {
    kind: "cloud",
    async load() {
      const snap = await db.collection(coll).get();
      const docs = []; for (const s of snap.docs || []) { let v = null; try { v = s.data(); } catch {} if (v && typeof v === "object") docs.push(v); }
      return { profiles: docs.find(isReg)?.list || [], items: docs.filter((v) => !isReg(v) && v.id).map((v) => ({ ...v, _p: v._p || "main" })) };
    },
    putReg: (list) => db.doc(coll + "/" + REGDOC).set({ id: REGDOC, type: "profiles", list, u: Date.now() }),
    putItem: (p, id, v) => db.doc(coll + "/" + key(p, id)).set({ ...v, _p: p }),
    delItem: (p, id) => db.doc(coll + "/" + key(p, id)).delete(),
    async delProfile(p, ids) { for (const id of ids) await db.doc(coll + "/" + key(p, id)).delete().catch(() => {}); },
  };
}
export async function connect() {
  let done; readyP = new Promise((r) => (done = r));
  try {
    const use = window.claude?.use; if (!use) return;
    const [d, u] = await Promise.all([use("db"), use("user")]);
    const id = d && u ? await u.id?.() : null; if (!id) return;
    sync = claudeAdapter(d, "data/users/" + id); backend.kind = "cloud";
    await pull(true);
  } catch (e) { fail(e); } finally { done(); }
}

// On the public site: a signed-in account. `adapter` comes from account.js; null signs out.
export async function useAccount(adapter, email) {
  const target = adapter ? "acct." + adapter.uid : "";
  if (target === ns && !!adapter === !!sync) return;
  await flushNow();
  if (!adapter && ns) { // signing out: forget the account's cached copy on this device
    try { for (const k of Object.keys(localStorage)) if (k.startsWith(`scripture.${ns}.`)) localStorage.removeItem(k); sessionStorage.removeItem(chosenKey()); } catch {}
  }
  ns = target; sync = adapter || null; cloudItems = []; pending.clear(); regDirty = false;
  backend.kind = adapter ? "account" : "browser"; backend.email = adapter ? email : null; backend.error = null;
  loadReg(); loadLocal();
  let done; readyP = new Promise((r) => (done = r));
  try { if (sync) await pull(false); else emit(); } catch (e) { fail(e); } finally { done(); }
}
export const signedIn = () => backend.kind === "account";

// Copy this device's profiles (with their libraries and settings) into the signed-in account.
export function deviceProfiles() { const r = lsGet(DEVICE_REG); return r?.list || []; }
export async function copyDeviceProfiles() {
  if (!signedIn()) return 0;
  let n = 0;
  for (const p of deviceProfiles()) {
    const data = lsGet(p.id === "main" ? LS : `${LS}.${p.id}`) || { items: {}, prefs: {} };
    const np = { ...p, id: reg.list.some((x) => x.id === p.id) ? newId() : p.id, u: Date.now() };
    reg.list.push(np); lsSet(dataKey(np.id), data); n++;
    for (const [id, v] of Object.entries(data.items || {})) pending.set(np.id + "\u0000" + id, [np.id, id, v]);
    if (data.prefs && Object.keys(data.prefs).length) pending.set(np.id + "\u0000prefs", [np.id, "prefs", { id: "prefs", type: "prefs", v: data.prefs, u: Date.now() }]);
  }
  saveReg(); emit(); await flushNow();
  return n;
}

export function exportAll() { return JSON.stringify({ profile: currentProfile()?.name, ...state }, null, 1); }
