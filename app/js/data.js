// Data layer: every piece of content comes from JSON files in data/. Nothing is
// hard-coded in the views. Swap data/text/*.json for a licensed translation and the
// reader, search and study panel keep working.
const cache = new Map();
const BASE = "data/";

export async function json(path, onProgress) {
  if (cache.has(path)) return cache.get(path);
  const p = (async () => {
    const res = await fetch(BASE + path);
    if (!res.ok) throw new Error(`Could not load ${path} (${res.status})`);
    if (!onProgress || !res.body) return res.json();
    const reader = res.body.getReader(); const chunks = []; let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); got += value.length; onProgress(got); }
    const all = new Uint8Array(got); let o = 0; for (const c of chunks) { all.set(c, o); o += c.length; }
    return JSON.parse(new TextDecoder().decode(all));
  })();
  cache.set(path, p);
  p.catch(() => cache.delete(path));
  return p;
}
export const isLoaded = (path) => cache.has(path);

// ---------- books & references ----------
export let META = null;           // {translation, books, canons}
export const BOOK = {};           // id -> book
const ALIAS = new Map();
export async function init() {
  META = await json("books.json");
  META.books.forEach((b, i) => {
    b.idx = i; BOOK[b.id] = b;
    const names = [b.id, b.name, b.short, b.step, b.osis, b.ob, ...b.abbrs];
    for (const n of names) {
      if (!n) continue;
      const k = n.toLowerCase().replace(/\./g, "");
      ALIAS.set(k, b.id); ALIAS.set(k.replace(/\s+/g, ""), b.id);
    }
  });
  ALIAS.set("psalm", "PSA"); ALIAS.set("song of songs", "SNG"); ALIAS.set("canticle", "SNG");
  ALIAS.set("revelations", "REV"); ALIAS.set("ecclesiasticus", "SIR");
  return META;
}
export const books = () => META.books;
export const chapters = (b) => BOOK[b]?.vc.length || 0;
export const verseCount = (b, c) => BOOK[b]?.vc[c - 1] || 0;

export function bookFromName(s) {
  const k = s.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();
  return ALIAS.get(k) || ALIAS.get(k.replace(/\s+/g, "")) || null;
}
// Parse "John 3:16", "1 cor 13:4-7", "Ps 23", "GEN.1.1", "GEN.1.1-3", "Jude 5".
export function parseRef(input) {
  if (!input) return null;
  let s = String(input).trim().replace(/[–—]/g, "-");
  let m = s.match(/^([1-4]?[A-Z]{2,3}|[A-Z0-9]{3})\.(\d+)(?:\.(\d+))?(?:-(\d+))?$/);
  if (m && BOOK[m[1]]) return norm({ b: m[1], c: +m[2], v: m[3] ? +m[3] : 0, v2: m[4] ? +m[4] : 0 });
  m = s.match(/^((?:[1-4]|i{1,3}v?)?\s*[a-z][a-z .']*?)\s*(\d+)?(?:\s*[:.]\s*(\d+))?(?:\s*-\s*(\d+))?(?:\s*[:.]\s*(\d+))?\s*$/i);
  if (!m) return null;
  let name = m[1].replace(/^iii\s*/i, "3 ").replace(/^ii\s*/i, "2 ").replace(/^i\s+/i, "1 ");
  const b = bookFromName(name);
  if (!b) return null;
  let c = m[2] ? +m[2] : 1, v = m[3] ? +m[3] : 0, v2 = m[4] ? +m[4] : 0;
  if (m[5]) { v2 = +m[5]; } // cross-chapter ranges collapse to start chapter
  if (chapters(b) === 1 && m[2] && !m[3]) { v = c; c = 1; if (m[4]) v2 = +m[4]; }
  return norm({ b, c, v, v2 });
}
function norm(r) {
  if (!BOOK[r.b]) return null;
  if (r.c < 1 || r.c > chapters(r.b)) return null;
  const vc = verseCount(r.b, r.c);
  if (r.v && r.v > vc) return null;
  if (r.v2 && r.v2 <= r.v) r.v2 = 0;
  if (r.v2 > vc) r.v2 = vc;
  return r;
}
export const key = (b, c, v) => `${b}.${c}.${v}`;
export function splitKey(k) { const [b, c, v] = k.split("."); return { b, c: +c, v: +(v || 0), v2: 0 }; }
export function rangeOf(k) { // "GEN.1.1-3" -> {b,c,v,v2}
  const [main, end] = k.split("-"); const r = splitKey(main); if (end) r.v2 = +end; return r;
}
const SHORT = { PHP: "Phil", PHM: "Phlm", SNG: "Song", JDG: "Judg", MAT: "Matt", LJE: "EpJer", S3Y: "Pr Az", MAN: "Pr Man" };
function shortName(b) { // "1 Pet", "Gen", "Song"
  if (SHORT[b.id]) return SHORT[b.id];
  const m = b.name.match(/^([1-4]) (.*)$/); const base = m ? m[2] : b.name;
  const s = base.length <= 5 ? base : base.slice(0, 3);
  return m ? `${m[1]} ${s}` : s;
}
export function fmt(r, short = false) {
  if (typeof r === "string") r = rangeOf(r);
  const b = BOOK[r.b]; if (!b) return String(r.b);
  const n = short ? shortName(b) : (b.id === "PSA" ? "Psalm" : b.name);
  if (!r.v) return `${n} ${r.c}`;
  return `${n} ${r.c}:${r.v}${r.v2 ? "–" + r.v2 : ""}`;
}
export const hashOf = (r) => { if (typeof r === "string") r = rangeOf(r); return `#read-${r.b}-${r.c}${r.v ? "-" + r.v : ""}${r.v2 ? "-" + r.v2 : ""}`; };
export function cmpKey(a, b) {
  const A = splitKey(a), B = splitKey(b);
  return (BOOK[A.b].idx - BOOK[B.b].idx) || (A.c - B.c) || (A.v - B.v);
}
export function nextChapter(b, c, dir, order) {
  const ids = order || META.books.map((x) => x.id);
  let i = ids.indexOf(b);
  if (dir > 0) { if (c < chapters(b)) return { b, c: c + 1 }; if (i < ids.length - 1) return { b: ids[i + 1], c: 1 }; }
  else { if (c > 1) return { b, c: c - 1 }; if (i > 0) return { b: ids[i - 1], c: chapters(ids[i - 1]) }; }
  return null;
}

// ---------- text ----------
export const bookText = (b) => json(`text/${b}.json`);
export function chapterVerses(blocks) { // -> {v: text}
  const out = {}; let cur = 0;
  for (const bl of blocks) {
    if (bl[0] === "d" || bl[0] === "ms") continue;
    let nb = true;
    for (let i = 1; i < bl.length; i++) {
      const it = bl[i];
      if (typeof it === "number") { cur = it; out[cur] = out[cur] || ""; }
      else if (typeof it === "string" && cur) { out[cur] += (nb && out[cur] ? " " : "") + it; nb = false; }
    }
  }
  for (const k in out) out[k] = out[k].replace(/\s+/g, " ").trim();
  return out;
}
const chapterCache = new Map();
export async function verses(b, c) {
  const id = b + "." + c;
  if (chapterCache.has(id)) return chapterCache.get(id);
  const t = await bookText(b); const v = chapterVerses(t.ch[c - 1] || []);
  chapterCache.set(id, v); return v;
}
export async function text(r) { // range text
  if (typeof r === "string") r = rangeOf(r);
  const vs = await verses(r.b, r.c);
  if (!r.v) return Object.entries(vs).map(([n, t]) => `${n} ${t}`).join(" ");
  const end = r.v2 || r.v; const out = [];
  for (let i = r.v; i <= end; i++) if (vs[i]) out.push((end > r.v ? i + " " : "") + vs[i]);
  return out.join(" ");
}
// Whole-Bible verse list for search (5 MB, loaded on demand with progress)
let ALLV = null;
export async function allVerses(onProgress) {
  if (ALLV) return ALLV;
  const rows = await json("verses.json", onProgress);
  ALLV = rows; ALLV.map = new Map(rows); return ALLV;
}
export const allVersesReady = () => !!ALLV;

// ---------- research data ----------
export const xrefs = (b) => json(`xref/${b}.json`).catch(() => ({}));
export const orig = (b) => json(`orig/${b}.json`).catch(() => ({}));
export const ents = (b) => json(`ents/${b}.json`).catch(() => ({}));
export const lex = (lang) => json(`lex/${lang}.json`);
export async function conc(strong) {
  const m = strong.match(/^([HG])(\d+)/); if (!m) return null;
  const f = `${m[1]}${Math.floor(+m[2] / 250)}`;
  const idx = await json("conc/index.json").catch(() => null);
  if (idx && !idx.includes(f)) return null;
  const d = await json(`conc/${f}.json`).catch(() => ({}));
  return d[strong] || null;
}
export async function lexEntry(strong) {
  if (!strong) return null;
  const L = await lex(strong[0]);
  return L[strong] || L[strong.replace(/[A-Z]$/, "")] || L[strong + "G"] || null;
}
export const people = () => json("people.json");
export const places = () => json("places.json");
export const connections = () => json("connections.json");
export const themes = () => json("themes.json");
export const history = () => json("history.json");
export const explainSamples = () => json("explain.json");
export const basemap = () => json("basemap.json");

let PIDX = null, LIDX = null;
export async function personById(id) { if (!PIDX) { PIDX = new Map((await people()).map((p) => [p.id, p])); } return PIDX.get(id); }
export async function placeById(id) { if (!LIDX) { LIDX = new Map((await places()).map((p) => [p.id, p])); } return LIDX.get(id); }

// Curated connections touching a verse (either end, incl. range overlap at verse level)
export async function curatedFor(k) {
  const C = (await connections()).items;
  return C.filter((c) => c.a === k || c.b === k);
}
