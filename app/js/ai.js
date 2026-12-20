// AI study assistant. Uses Claude through the page's `sample` capability when the
// app runs on claude.ai. Answers are grounded with tools that read this app's own data
// (Scripture text, curated connections, cross-references, lexicon, people, places), and
// every [Book C:V] citation in an answer is checked against the text before it is shown
// as a link. Generated content is always labelled and never replaces the Bible text.
import * as D from "./data.js";
import { esc } from "./util.js";

let samplePromise = null, limits = null;
export function sampler() {
  if (!samplePromise) samplePromise = (async () => {
    try { const s = await window.claude?.use?.("sample"); if (s) { try { limits = await s.limits(); } catch {} } return s || null; }
    catch { return null; }
  })();
  return samplePromise;
}
export const webSearchOK = () => !!limits?.webSearch;
const LKEY = "scripture.ai.";
const lget = (k) => { try { return JSON.parse(localStorage.getItem(LKEY + k) || "null"); } catch { return null; } };
const lset = (k, v) => { try { localStorage.setItem(LKEY + k, JSON.stringify(v)); } catch {} };

const RULES = `You are the study assistant inside SCRIPTURE, a Bible reading and research app.
The app's Bible text is the World English Bible (WEB, public domain). Quote only the WEB text the tools return, and never present a quotation as coming from another translation.
Writing style: write in plain, natural sentences for a general reader. Don't join clauses with colons, semicolons or dashes, and avoid stock phrases. Use short paragraphs or simple bullet points.
Accuracy rules:
- Distinguish clearly: what the text says; what is historically established; what archaeology supports; what scholars debate; what religious traditions believe; what is unknown.
- Never invent quotations, manuscript readings, archaeological findings, dates, authors, scholarly consensus or cross-references. If unsure, say so.
- When interpretations are genuinely disputed, present the main views fairly and say who holds them (e.g. "many critical scholars", "Catholic tradition", "Jewish interpretation"). Do not manufacture false balance.
- Cite Scripture as [Book Chapter:Verse] using full English book names, e.g. [John 3:16] or [Romans 5:8-10]. Only cite verses you have read with a tool or are certain of.
- Name non-biblical sources in the form [source: Name], e.g. [source: Josephus, Antiquities 18.3] or [source: Easton's Bible Dictionary]. Only name sources you are confident exist.
- Plain prose, short paragraphs, "- " bullets where useful. No headings, no markdown tables.`;

// ---------- tools over the app's data ----------
const tools = [
  { name: "get_passage", description: "Read Bible text (World English Bible) for a reference like 'John 3:16' or 'Genesis 1:1-5' or 'Psalm 23'. Returns verse text.",
    inputSchema: { type: "object", properties: { ref: { type: "string" } }, required: ["ref"] },
    async execute({ ref }) {
      const r = D.parseRef(ref); if (!r) throw new Error("Unknown reference: " + ref);
      if (!r.v) { const vs = await D.verses(r.b, r.c); return { ref: D.fmt(r), text: Object.entries(vs).slice(0, 60).map(([n, t]) => n + " " + t).join(" ") }; }
      return { ref: D.fmt(r), text: await D.text(r) };
    } },
  { name: "search_bible", description: "Exact-word search of the whole Bible text. Returns up to 25 matching verses.",
    inputSchema: { type: "object", properties: { query: { type: "string" } }, required: ["query"] },
    async execute({ query }) {
      const all = await D.allVerses(); const words = query.toLowerCase().split(/\s+/).filter(Boolean);
      const out = []; for (const [k, t] of all) { const l = t.toLowerCase(); if (words.every((w) => l.includes(w))) { out.push({ ref: D.fmt(k), text: t }); if (out.length >= 25) break; } }
      return { count: out.length, results: out };
    } },
  { name: "get_connections", description: "Curated, typed connections (quotation, allusion, prophecy etc., with confidence labels) and community cross-references for a verse.",
    inputSchema: { type: "object", properties: { ref: { type: "string" } }, required: ["ref"] },
    async execute({ ref }) {
      const r = D.parseRef(ref); if (!r || !r.v) throw new Error("Need a single verse");
      const k = D.key(r.b, r.c, r.v);
      const cur = (await D.curatedFor(k)).map((c) => ({ from: D.fmt(c.a), to: D.fmt(c.b), type: c.type, confidence: c.conf, explanation: c.expl, evidence: c.why }));
      const x = ((await D.xrefs(r.b))[r.c + "." + r.v] || []).slice(0, 12).map(([t, v]) => ({ ref: D.fmt(t), votes: v }));
      return { curated: cur, community_cross_references_unclassified: x };
    } },
  { name: "get_original_words", description: "Hebrew or Greek words of a verse with transliteration, gloss, Strong's number and morphology (STEPBible data).",
    inputSchema: { type: "object", properties: { ref: { type: "string" } }, required: ["ref"] },
    async execute({ ref }) {
      const r = D.parseRef(ref); if (!r || !r.v) throw new Error("Need a single verse");
      const w = (await D.orig(r.b))[r.c + "." + r.v] || [];
      return { words: w.map(([o, t, g, s, m, f]) => ({ word: o, translit: t, gloss: g, strong: s, morph: m, editions: f || "all" })) };
    } },
  { name: "lookup_word", description: "Lexicon entry and occurrence statistics for a Strong's number such as H1285 or G26.",
    inputSchema: { type: "object", properties: { strong: { type: "string" } }, required: ["strong"] },
    async execute({ strong }) {
      const s = strong.toUpperCase().replace(/^([HG])(\d+)/, (m, a, n) => a + n.padStart(4, "0"));
      const e = await D.lexEntry(s); const c = await D.conc(s);
      return { strong: s, lemma: e?.[0], translit: e?.[1], gloss: e?.[3], definition: e?.[4]?.slice(0, 700), occurrences: c?.n, translated_as: c?.t };
    } },
  { name: "find_person_or_place", description: "Look up a biblical person or place by name: family, coordinates, key passages.",
    inputSchema: { type: "object", properties: { name: { type: "string" } }, required: ["name"] },
    async execute({ name }) {
      const n = name.toLowerCase();
      const P = (await D.people()).filter((p) => p.name.toLowerCase() === n).slice(0, 3);
      const L = (await D.places()).filter((p) => p.name.toLowerCase() === n).slice(0, 2);
      const nm = async (ids) => Promise.all(ids.map(async (i) => (await D.personById(i))?.name || i));
      return {
        people: await Promise.all(P.map(async (p) => ({ name: p.name, mentions: p.n, father: await nm(p.fa), mother: await nm(p.mo), children: await nm(p.ch.slice(0, 12)), first_passages: p.refs.slice(0, 8).map((k) => D.fmt(k)) }))),
        places: L.map((p) => ({ name: p.name, lat: p.lat, lon: p.lon, note: p.note, first_passages: p.refs.slice(0, 8).map((k) => D.fmt(k)) })),
      };
    } },
];

export async function ask(question, context, { onText, signal, web = false } = {}) {
  const s = await sampler(); if (!s) throw Object.assign(new Error("AI is available when this app is opened on claude.ai."), { code: "unavailable" });
  let ctx = "";
  if (context?.ref) {
    const r = D.parseRef(context.ref);
    if (r) ctx = `The reader is looking at ${D.fmt(r)}: "${await D.text(r)}"`;
  }
  const prompt = `${RULES}\n\n${ctx}\n\nQuestion: ${question}\n\nUse the tools to read passages and data before answering. End with one line beginning "Confidence:" stating how certain the answer is and why.`;
  const opts = { onText, signal, cache: false, modelTier: "default" };
  if (web && webSearchOK()) { opts.webSearch = true; } else { opts.tools = tools; }
  return s(prompt, opts);
}

export async function explainChapter(b, c, { force = false } = {}) {
  const ck = `ch.${b}.${c}`;
  if (!force) { const hit = lget(ck); if (hit) return hit; }
  const samples = (await D.explainSamples()).items;
  if (!force && samples[`${b}.${c}`]) return { ...samples[`${b}.${c}`], pre: true };
  const s = await sampler(); if (!s) return null;
  const vs = await D.verses(b, c);
  const body = Object.entries(vs).map(([n, t]) => `${n} ${t}`).join("\n");
  const r = await s.json(`${RULES}

Write a Plain English explanation and a TL;DR for ${D.BOOK[b].name} chapter ${c}. These are explanations, NOT a translation.
Plain English: conversational and contemporary; explain unfamiliar terms, metaphors, cultural and historical references and difficult ideas; preserve nuance and ambiguity; where interpretations differ, say so briefly. Split the chapter into 2–6 sections that follow its natural units, covering every verse.
TL;DR: one or two plain sentences for someone with no background.
Return JSON: {"tldr": string, "sections": [[startVerse, endVerse, "explanation"], ...]}

Text:
${body}`, { modelTier: "default" });
  if (!r || !Array.isArray(r.sections)) throw new Error("The explanation came back in an unexpected format. Try again.");
  const out = { tldr: String(r.tldr || ""), sections: r.sections.map((x) => [+x[0], +x[1], String(x[2] || "")]), at: Date.now() };
  lset(ck, out); return out;
}
export const cachedChapter = (b, c) => lget(`ch.${b}.${c}`);

export async function studyNotes(k, { force = false } = {}) {
  const ck = "sn." + k;
  if (!force) { const hit = lget(ck); if (hit) return hit; }
  const s = await sampler(); if (!s) return null;
  const r = D.rangeOf(k); const t = await D.text(r);
  const before = await D.text({ ...r, v: Math.max(1, r.v - 3), v2: Math.max(1, r.v - 1) }).catch(() => "");
  const res = await s.json(`${RULES}

Study notes for ${D.fmt(r)}: "${t}"
Preceding verses: "${before}"
Book: ${D.BOOK[r.b].name}; genre ${D.BOOK[r.b].genre}; composed ${D.BOOK[r.b].composed}.
Return JSON with these string fields (each 1–4 sentences, plain English, citations in [Book C:V] form where relevant):
{"plain": explanation of the verse in context,
 "tldr": one sentence,
 "historical": historical and cultural background — label anything uncertain,
 "literary": literary context and genre: where this sits in the chapter and book,
 "interpretations": [{"view": short description, "held_by": who holds it}] (1–4 items; only real, significant positions),
 "certainty": what is well established vs debated about this verse}`, { modelTier: "default" });
  if (!res || typeof res !== "object") throw new Error("Unexpected response");
  res.at = Date.now(); lset(ck, res); return res;
}

export async function semanticSearch(q) {
  const s = await sampler(); if (!s) return null;
  const r = await s.json(`${RULES}

A reader is searching the Bible by meaning for: "${q}".
Use search_bible and get_passage to find the most relevant passages (up to 10). Only include references you have verified with a tool.
Return JSON: {"results": [{"ref": "Book C:V or Book C:V-V", "why": "one sentence on why it is relevant"}]}`, { tools, modelTier: "default" });
  return Array.isArray(r?.results) ? r.results : [];
}

export async function traceConcept(q) {
  const s = await sampler(); if (!s) return null;
  return s.json(`${RULES}

Trace the concept "${q}" through the Bible. Use search_bible and get_passage to check passages.
Return JSON: {"summary": string, "first": "Book C:V", "stages": [{"label": string, "text": string, "refs": ["Book C:V"]}] (3–6 stages, canonical order), "views": [{"view": string, "held_by": string}]}`, { tools, modelTier: "default" });
}

// ---------- rendering AI text safely with validated citations ----------
export async function renderAnswer(el, text) {
  el.textContent = "";
  const lines = String(text || "").split(/\n/);
  let ul = null;
  const refs = [];
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) { ul = null; continue; }
    const isLi = /^[-•*]\s+/.test(line);
    const host = document.createElement(isLi ? "li" : "p");
    if (isLi) { if (!ul) { ul = document.createElement("ul"); el.append(ul); } ul.append(host); } else { ul = null; el.append(host); }
    inline(host, line.replace(/^[-•*]\s+/, ""), refs);
  }
  // validate citations against the text
  await Promise.all(refs.map(async ({ a, r }) => {
    let ok = !!r;
    if (r && r.v) { try { ok = !!(await D.verses(r.b, r.c))[r.v]; } catch { ok = false; } }
    if (!ok) { a.classList.add("bad"); a.removeAttribute("href"); a.title = "This citation could not be matched to a verse"; }
  }));
}
function inline(host, s, refs) {
  const re = /\[([^\[\]]{2,80})\]|\*\*([^*]+)\*\*/g; let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) host.append(s.slice(last, m.index));
    if (m[2]) { const b = document.createElement("strong"); b.textContent = m[2]; host.append(b); }
    else {
      const inner = m[1].trim();
      if (/^source:/i.test(inner)) { const sp = document.createElement("span"); sp.className = "src"; sp.textContent = inner.replace(/^source:\s*/i, ""); host.append(sp); }
      else {
        const parts = inner.split(/;\s*/); parts.forEach((p, i) => {
          const r = D.parseRef(p); const a = document.createElement("a"); a.className = "cite"; a.textContent = p;
          if (r) a.href = D.hashOf(r); refs.push({ a, r }); host.append(a); if (i < parts.length - 1) host.append("; ");
        });
      }
    }
    last = re.lastIndex;
  }
  if (last < s.length) host.append(s.slice(last));
}
export function aiLabel(extra = "") { return `<span class="tag ai">AI-generated</span>${extra ? ` <span class="faint small">${esc(extra)}</span>` : ""}`; }
