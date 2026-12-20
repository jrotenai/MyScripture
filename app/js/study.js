import * as D from "./data.js";
import * as S from "./store.js";
import * as AI from "./ai.js";
import { decode } from "./morph.js";
import { $, $$, esc, toast, copyText, toHash } from "./util.js";

let active = null; // {panel, opts, abort}
const TYPE = { quotation: "Direct quotation", reference: "Explicit reference", allusion: "Allusion / echo", thematic: "Thematic parallel", prophecy: "Prophecy & fulfilment", historical: "Historical / narrative", development: "Developing idea" };
export const TYPES = TYPE;
const CONF = { explicit: "Explicit", "widely-recognized": "Widely recognized", plausible: "Plausible", debated: "Debated", thematic: "Thematic" };
export const CONFS = CONF;

export function closeStudy(fromKey) {
  if (!active) return;
  active.abort?.abort();
  const { panel, opts } = active; active = null;
  panel.hidden = true; panel.innerHTML = "";
  opts.onClose?.();
  if (fromKey) $(".v.sel")?.focus();
}

export async function openStudy(panel, r, opts) {
  active?.abort?.abort();
  const abort = new AbortController();
  active = { panel, opts, abort };
  const k = D.key(r.b, r.c, r.v);
  const rk = r.v2 ? `${k}-${r.v2}` : k;
  const book = D.BOOK[r.b];
  panel.hidden = false;
  panel.innerHTML = `<div class="ph">
      <button class="grab" id="grab" aria-label="Expand or shrink panel"></button>
      <button class="btn ghost icon pclose" id="pclose" aria-label="Close study panel">✕</button>
      <h2>${esc(D.fmt(r))}</h2>
      <nav class="ptabs" aria-label="Study sections">
        <a href="#s-text">Text</a><a href="#s-explain">Explain</a><a href="#s-context">Context</a><a href="#s-orig">Original language</a>
        <a href="#s-conn">Connections</a><a href="#s-ents">People &amp; places</a><a href="#s-themes">Themes</a><a href="#s-textual">Textual notes</a><a href="#s-notes">My notes</a><a href="#s-ask">Ask</a>
      </nav></div>
    <section class="psec" id="s-text"><div class="vtext" id="vt">…</div>
      <p class="faint small" style="margin:8px 0 10px">${esc(D.META.translation.name)} · ${esc(D.META.translation.license)}</p>
      <div class="row" id="acts"></div></section>
    <section class="psec" id="s-explain"><h3>Modern Day</h3><div id="ex"></div></section>
    <section class="psec ctx" id="s-context"><h3>Literary &amp; historical context <span class="tag ed">Editorial</span></h3><div id="cx"></div></section>
    <section class="psec" id="s-orig"><h3>Original language <span class="tag data">STEPBible data</span></h3><div id="og"></div></section>
    <section class="psec" id="s-conn"><h3>Connections</h3><div id="cn"></div></section>
    <section class="psec" id="s-ents"><h3>People &amp; places mentioned <span class="tag data">Theographic data</span></h3><div id="en"></div></section>
    <section class="psec" id="s-themes"><h3>Related themes</h3><div id="th"></div></section>
    <section class="psec" id="s-textual"><h3>Manuscript &amp; translation notes</h3><div id="tx"></div></section>
    <section class="psec" id="s-notes"><h3>My notes <span class="faint small">private</span></h3><div id="nt"></div></section>
    <section class="psec" id="s-ask"><h3>Ask anything about this passage</h3><div id="ak"></div></section>`;
  panel.scrollTop = 0;
  $("#pclose", panel).onclick = () => closeStudy(true);
  $("#grab", panel).onclick = () => panel.classList.toggle("max");
  panel.querySelector(".ptabs").addEventListener("click", (e) => {
    const a = e.target.closest("a"); if (!a) return; e.preventDefault();
    panel.querySelector(a.getAttribute("href"))?.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  const guard = (fn) => async (...a) => { try { if (!abort.signal.aborted) await fn(...a); } catch (e) { console.error(e); } };
  const vt = await D.text(r);
  if (abort.signal.aborted) return;
  $("#vt", panel).textContent = vt;
  actions(panel, r, k, rk, vt, opts);
  await Promise.all([
    guard(explain)(panel, r, rk, vt), guard(context)(panel, r, book), guard(original)(panel, r),
    guard(conns)(panel, r, k), guard(entities)(panel, r), guard(themes)(panel, r, vt), guard(textual)(panel, r),
    guard(notes)(panel, r, k, opts), guard(askBox)(panel, rk),
  ]);
}

function actions(panel, r, k, rk, vt, opts) {
  const box = $("#acts", panel);
  const draw = () => {
    const bm = !!S.bookmarkFor(k); const hl = S.highlightFor(k)?.color;
    box.innerHTML = `<button class="btn sm" id="bm" aria-pressed="${bm}">${bm ? "◆ Bookmarked" : "◇ Bookmark"}</button>
      <span class="hlpick" role="group" aria-label="Highlight colour">${["gold", "sage", "rose", "sky"].map((c) => `<button class="sw-${c}" data-hl="${c}" aria-pressed="${hl === c}" aria-label="Highlight ${c}" title="Highlight"></button>`).join("")}
      ${hl ? `<button class="btn ghost sm" data-hl="" title="Remove highlight">Clear</button>` : ""}</span>
      <button class="btn sm" id="cp">Copy</button>
      <a class="btn sm" href="#connections-${r.b}-${r.c}-${r.v}">Graph</a>`;
  };
  draw();
  box.onclick = (e) => {
    if (e.target.closest("#bm")) { S.toggleBookmark(k); draw(); opts.onChange?.(); toast(S.bookmarkFor(k) ? "Bookmarked" : "Bookmark removed"); }
    const h = e.target.closest("[data-hl]");
    if (h) { const end = r.v2 || r.v; for (let v = r.v; v <= end; v++) S.setHighlight(D.key(r.b, r.c, v), h.dataset.hl); draw(); opts.onChange?.(); }
    if (e.target.closest("#cp")) copyText(`“${vt}” — ${D.fmt(r)} (${D.META.translation.name}, ${D.META.translation.license})`);
  };
}

async function explain(panel, r, rk, vt) {
  const box = $("#ex", panel);
  const ch = AI.cachedChapter(r.b, r.c) || (await D.explainSamples()).items[`${r.b}.${r.c}`];
  const s = await AI.sampler();
  let html = "";
  if (ch) {
    const sec = ch.sections.find(([a, z]) => r.v >= a && r.v <= (z || a));
    html += `<p class="lbl">The chapter in short</p><p class="tl"></p>${sec ? `<p class="lbl">Verses ${sec[0]}–${sec[1]} in today’s English</p><p class="pe"></p>` : ""}<p class="small">${AI.aiLabel(ch.at ? "Generated for this chapter" : "Pre-generated sample · awaiting review")}</p>`;
    box.innerHTML = html; box.querySelector(".tl").textContent = ch.tldr; if (sec) box.querySelector(".pe").textContent = sec[2];
  }
  const notesBox = document.createElement("div"); box.append(notesBox);
  const show = async (n) => {
    notesBox.innerHTML = `<hr><p class="row"><strong>Explain this passage</strong> ${AI.aiLabel()}</p>
      <p class="lbl">In today’s English</p><div class="answer" data-f="plain"></div>
      <p class="lbl">In short</p><div class="answer" data-f="tldr"></div>
      <p class="lbl">Historical &amp; cultural context</p><div class="answer" data-f="historical"></div>
      <p class="lbl">Literary context</p><div class="answer" data-f="literary"></div>
      <p class="lbl">Interpretations</p><ul class="answer" id="iv"></ul>
      <p class="lbl">What is certain and what is debated</p><div class="answer" data-f="certainty"></div>
      <div class="row"><button class="btn sm" id="sv">Save to library</button><button class="btn ghost sm" id="rg">Regenerate</button></div>`;
    for (const el of notesBox.querySelectorAll("[data-f]")) await AI.renderAnswer(el, String(n[el.dataset.f] || "—"));
    const iv = notesBox.querySelector("#iv");
    for (const x of n.interpretations || []) { const li = document.createElement("li"); const tmp = document.createElement("span"); await AI.renderAnswer(tmp, `${x.view}`); li.append(...tmp.querySelector("p")?.childNodes || []); const w = document.createElement("span"); w.className = "faint"; w.textContent = x.held_by ? ` — ${x.held_by}` : ""; li.append(w); iv.append(li); }
    notesBox.querySelector("#sv").onclick = () => { S.put({ id: S.uidGen("saved"), type: "saved", ref: rk, title: `Study notes: ${D.fmt(rk)}`, body: [n.plain, "Historical: " + n.historical, "Literary: " + n.literary, ...(n.interpretations || []).map((x) => `• ${x.view} (${x.held_by})`), "Certainty: " + n.certainty].join("\n\n"), ai: true }); toast("Saved to your library"); };
    notesBox.querySelector("#rg").onclick = () => run(true);
  };
  const run = async (force) => {
    notesBox.innerHTML = `<p class="muted">Writing study notes…</p>`;
    try { const n = await AI.studyNotes(rk, { force }); if (n) show(n); }
    catch (e) { notesBox.innerHTML = `<p class="muted">${esc(e.message || "AI request failed")}</p>`; }
  };
  const cached = (() => { try { return JSON.parse(localStorage.getItem("scripture.ai.sn." + rk) || "null"); } catch { return null; } })();
  if (cached) show(cached);
  else if (s) { notesBox.innerHTML = `<p class="small muted">${ch ? "" : "No explanation has been generated for this chapter yet. "}Get a fuller AI explanation of this passage in today’s English, with its historical and literary context, how it has been interpreted and how certain each point is.</p><button class="btn primary sm" id="go">Explain this passage</button>`; notesBox.querySelector("#go").onclick = () => run(false); }
  else if (!ch) notesBox.innerHTML = `<p class="note">AI explanations appear when the app is opened on claude.ai. Samples are included for Genesis 1, Psalm 23 and John 1. The context, original-language and connection sections below come from curated data and work everywhere.</p>`;
}

async function context(panel, r, book) {
  const box = $("#cx", panel);
  const vs = await D.verses(r.b, r.c);
  const end = r.v2 || r.v;
  const around = [];
  for (let v = Math.max(1, r.v - 2); v <= Math.min(D.verseCount(r.b, r.c), end + 2); v++) if (v < r.v || v > end) around.push(v);
  const tl = (await D.history()).timeline.filter((e) => e.refs.some((x) => x.startsWith(r.b + ".")));
  box.innerHTML = `<p><strong>${esc(book.name)}</strong> · ${esc(book.genre)}</p>
    <p class="small">${esc(book.summary)}</p>
    <p class="small"><span class="lbl">Composed</span> ${esc(book.composed)} <span class="tag ${book.status === "debated" ? "warn" : "data"}">${esc(book.status)}</span></p>
    <p class="small"><span class="lbl">Authorship</span> ${esc(book.author)}</p>
    <p class="lbl" style="margin-top:12px">Surrounding verses</p>
    ${around.map((v) => `<p class="cv"><a href="#read-${r.b}-${r.c}-${v}">${v}</a> ${esc(vs[v] || "")}</p>`).join("") || `<p class="small muted">—</p>`}
    ${tl.length ? `<p class="lbl" style="margin-top:12px">Historical setting for ${esc(book.short)}</p>${tl.slice(0, 4).map((e) => `<p class="small"><strong>${esc(e.title)}</strong> <span class="st-${e.status} small">${esc(e.status)}</span><br><span class="muted">${esc(e.note)}</span></p>`).join("")}<p class="small"><a href="#timeline">Open the timeline →</a></p>` : ""}`;
}

async function original(panel, r) {
  const box = $("#og", panel);
  const O = await D.orig(r.b);
  const end = r.v2 || r.v; const words = [];
  for (let v = r.v; v <= end; v++) (O[r.c + "." + v] || []).forEach((w) => words.push(w));
  if (!words.length) { box.innerHTML = `<p class="small muted">${D.BOOK[r.b].coll === "DC" ? "Word-level Greek data for the deuterocanonical books is not yet included." : "No original-language data for this verse."}</p>`; return; }
  const heb = words[0][3]?.[0] === "H";
  const vars = words.filter((w) => w[5]);
  box.innerHTML = `<p class="small muted">${heb ? "Hebrew (Leningrad Codex), read right to left" : "Greek (amalgamated critical and traditional editions)"}. Tap a word for its lexicon entry. A single English gloss never captures a word's full range of meaning.</p>
    <div class="words ${heb ? "rtl" : ""}">${words.map((w, i) => `<button class="word ${w[5] && !heb ? "var" : ""}" data-i="${i}" aria-pressed="false"><span class="o" lang="${heb ? "he" : "grc"}">${esc(w[0].replace(/[\/\\]/g, ""))}</span><span class="t">${esc(w[1].replace(/[.\/\\]/g, ""))}</span><span class="g">${esc(w[2].replace(/[<>]/g, ""))}</span>${w[5] && !heb ? `<span class="flag">${esc(shortEd(w[5]))}</span>` : ""}</button>`).join("")}</div>
    ${!heb && vars.length ? `<p class="note">Dashed words are not in every edition of the Greek text (${esc([...new Set(vars.map((w) => shortEd(w[5])))].join("; "))}). See textual notes below.</p>` : ""}
    <div id="lx"></div><p class="faint small" style="margin-top:8px">Word tagging from STEPBible.org TAHOT/TAGNT (CC BY). Transliteration capitals mark the stressed syllable in Hebrew.</p>`;
  box.querySelector(".words").onclick = async (e) => {
    const b = e.target.closest(".word"); if (!b) return;
    for (const x of box.querySelectorAll(".word")) x.setAttribute("aria-pressed", x === b);
    const w = words[+b.dataset.i];
    box.querySelector("#lx").innerHTML = await lexCard(w);
  };
}
function shortEd(f) { if (/^TR(\+Byz)?$/.test(f) || f === "Byz" || f === "TR+Byz") return "Textus Receptus / Byzantine only"; if (!f.includes("NA28")) return "not in NA28"; if (!f.includes("TR")) return "not in Textus Receptus"; return f; }
export async function lexCard(w) {
  const [o, t, g, s, m] = w;
  const e = await D.lexEntry(s); const c = await D.conc(s);
  const glosses = c ? Object.entries(c.t).filter(([x]) => x && !/^(my|his|her|your|their|our|its|the|a|of|and|to|in)$/.test(x)).slice(0, 8) : [];
  return `<div class="lexcard">
    <div class="row" style="justify-content:space-between"><span class="lemma" lang="${s[0] === "H" ? "he" : "grc"}">${esc(e?.[0] || o)}</span><a class="chip" href="#word-${esc(s)}">${esc(s)} · all occurrences →</a></div>
    <p style="margin:4px 0"><em>${esc(e?.[1] || t)}</em> — <strong>${esc(e?.[3] || g)}</strong></p>
    <p class="small"><span class="lbl">This form</span> ${esc(o)} · ${esc(m)}${decode(m, s) ? ` — ${esc(decode(m, s))}` : ""}</p>
    ${e?.[4] ? `<p class="small">${esc(e[4].slice(0, 520))}${e[4].length > 520 ? "…" : ""}</p>` : ""}
    ${c ? `<p class="small"><span class="lbl">Occurrences</span> ${c.n.toLocaleString()} times in ${c.r.length.toLocaleString()} verses</p>
    ${glosses.length ? `<p class="small"><span class="lbl">Glossed elsewhere as</span> ${glosses.map(([x, n]) => `${esc(x)} <span class="faint">(${n})</span>`).join(", ")}</p>` : ""}` : ""}
    <p class="faint small">Lexicon: STEPBible ${s[0] === "H" ? "TBESH (based on BDB / Strong)" : "TBESG (Abbott-Smith / Strong)"}, CC BY.</p></div>`;
}

export function connCard(c, here) {
  const other = here ? (c.a === here ? c.b : c.a) : null;
  const dir = here ? (c.a === here ? "Later use" : "Earlier source") : "";
  return `<div class="conn">
    <div class="top"><span class="ttype ty-${c.type}">${esc(TYPE[c.type])}</span><span class="conf conf-${c.conf}">${esc(CONF[c.conf])}</span>${dir ? `<span class="faint small">${dir}</span>` : ""}</div>
    <div class="cref">${here ? `<a href="${D.hashOf(other)}">${esc(D.fmt(other))}</a>` : `<a href="${D.hashOf(c.a)}">${esc(D.fmt(c.a))}</a> → <a href="${D.hashOf(c.b)}">${esc(D.fmt(c.b))}</a>`}</div>
    <p>${esc(c.expl)}</p>
    <details><summary>Why, context &amp; provenance</summary>
      <p><strong>Evidence:</strong> ${esc(c.why)}</p>
      ${c.ctx ? `<p><strong>Context:</strong> ${esc(c.ctx)}</p>` : ""}
      ${c.persp ? `<p><strong>Interpretations:</strong> ${esc(c.persp)}</p>` : ""}
      <p class="small"><span class="tag ed">Editorial · unreviewed</span> AI-drafted, awaiting scholarly review. ID ${esc(c.id)}.</p>
    </details></div>`;
}

async function conns(panel, r, k) {
  const box = $("#cn", panel);
  const cur = await D.curatedFor(k);
  const X = (await D.xrefs(r.b))[r.c + "." + r.v] || [];
  box.innerHTML = `${cur.length ? `<p class="lbl">Curated connections <span class="tag ed">Editorial</span></p>${cur.map((c) => connCard(c, k)).join("")}` : `<p class="small muted">No curated, typed connection for this verse yet.</p>`}
    <p class="lbl" style="margin-top:14px">Community cross-references <span class="tag data">OpenBible.info</span></p>
    <p class="small muted">These links are unclassified, because nobody has reviewed what kind of relationship they show. Votes count how many readers found a link helpful; they don’t prove a connection.</p>
    <div id="xl">${X.length ? "" : `<p class="small muted">None with enough votes.</p>`}</div>
    ${X.length > 10 ? `<button class="btn ghost sm" id="more">Show all ${X.length}</button>` : ""}
    <p style="margin-top:10px"><a class="btn sm" href="#connections-${r.b}-${r.c}-${r.v}">Explore in the connection graph →</a></p>`;
  const draw = async (n) => {
    const rows = await Promise.all(X.slice(0, n).map(async ([t, v]) => [t, v, await D.text(t).catch(() => "")]));
    box.querySelector("#xl").innerHTML = rows.map(([t, v, tx]) => `<div class="xr"><a href="${D.hashOf(t)}">${esc(D.fmt(t, true))}</a><span>${esc(tx.slice(0, 110))}${tx.length > 110 ? "…" : ""}</span><span class="votes">${v} votes</span></div>`).join("");
  };
  if (X.length) await draw(10);
  box.querySelector("#more")?.addEventListener("click", (e) => { e.target.remove(); draw(X.length); });
}

async function entities(panel, r) {
  const box = $("#en", panel);
  const E = await D.ents(r.b); const end = r.v2 || r.v;
  const P = new Set(), L = new Set();
  for (let v = r.v; v <= end; v++) { const e = E[r.c + "." + v]; if (e) { e[0].forEach((x) => P.add(x)); e[1].forEach((x) => L.add(x)); } }
  if (!P.size && !L.size) { box.innerHTML = `<p class="small muted">${D.BOOK[r.b].coll === "DC" ? "Entity data is not yet available for the deuterocanonical books." : "No named people or places tagged in this verse."}</p>`; return; }
  const ps = (await Promise.all([...P].map(D.personById))).filter(Boolean);
  const ls = (await Promise.all([...L].map(D.placeById))).filter(Boolean);
  box.innerHTML = `${ps.length ? `<p class="lbl">People</p><div class="row">${ps.map((p) => `<a class="chip" href="#person-${toHash(p.id)}">${esc(p.name)} <span class="faint">${p.n}</span></a>`).join("")}</div>` : ""}
    ${ls.length ? `<p class="lbl" style="margin-top:10px">Places</p><div class="row">${ls.map((p) => `<a class="chip" href="#place-${toHash(p.id)}">${esc(p.name)}</a>`).join("")}</div>` : ""}
    <p class="faint small" style="margin-top:8px">Numbers are verse mentions. Identifications of people with the same name can be uncertain.</p>`;
}

async function themes(panel, r, vt) {
  const box = $("#th", panel);
  const T = (await D.themes()).items; const end = r.v2 || r.v;
  const keys = []; const words = [];
  const low = " " + vt.toLowerCase().replace(/[^a-z' ]/g, " ") + " ";
  for (const t of T) {
    const kp = t.keys.find(([k]) => { const x = D.splitKey(k); return x.b === r.b && x.c === r.c && x.v >= r.v && x.v <= end; });
    if (kp) keys.push([t, kp[1]]);
    else { const w = t.words.find((w) => low.includes(" " + w + " ")); if (w) words.push([t, w]); }
  }
  box.innerHTML = (keys.length ? keys.map(([t, n]) => `<p class="small"><a href="#theme-${t.id}"><strong>${esc(t.name)}</strong></a> <span class="tag ed">key passage</span><br><span class="muted">${esc(n)}</span></p>`).join("") : "")
    + (words.length ? `<p class="lbl">Word matches</p><div class="row">${words.map(([t, w]) => `<a class="chip" href="#theme-${t.id}" title="The word “${esc(w)}” appears in this verse (translation-dependent)">${esc(t.name)} · “${esc(w)}”</a>`).join("")}</div><p class="faint small">Exact English word matches in the World English Bible. They depend on the translation’s wording and don’t mean the verse is about this theme.</p>` : "")
    || `<p class="small muted">No curated theme for this verse. <a href="#themes">Browse themes</a></p>`;
}

async function textual(panel, r) {
  const box = $("#tx", panel);
  const H = await D.history(); const end = r.v2 || r.v;
  const inRange = (a, z) => { const A = D.splitKey(a), Z = D.splitKey(z); if (A.b !== r.b) return false; const lo = A.c * 1000 + A.v, hi = Z.c * 1000 + Z.v; return r.c * 1000 + end >= lo && r.c * 1000 + r.v <= hi; };
  const vars = H.variants.filter((v) => inRange(v.ref, v.end));
  const t = await D.bookText(r.b); const fns = [];
  let cur = 0; for (const bl of t.ch[r.c - 1] || []) for (const it of bl.slice(1)) { if (typeof it === "number") cur = it; else if (it?.f && cur >= r.v && cur <= end) fns.push(it.f); }
  const O = await D.orig(r.b); let edw = [];
  for (let v = r.v; v <= end; v++) edw = edw.concat((O[r.c + "." + v] || []).filter((w) => w[5] && w[3][0] === "G"));
  box.innerHTML = (vars.map((v) => `<div class="conn"><div class="top"><strong>${esc(v.title)}</strong> <span class="tag ed">Editorial</span></div><p>${esc(v.note)}</p><p class="faint small">Further reading: ${esc(v.src)}</p></div>`).join(""))
    + (edw.length ? `<p class="small"><span class="lbl">Edition differences</span> ${edw.length} Greek word${edw.length > 1 ? "s" : ""} here ${edw.length > 1 ? "are" : "is"} not in every edition, namely ${esc([...new Set(edw.map((w) => shortEd(w[5])))].join("; "))}. <span class="faint">(STEPBible TAGNT)</span></p>` : "")
    + (fns.length ? `<p class="lbl">Translator's footnotes (${esc(D.META.translation.id)})</p>${fns.map((f) => `<p class="small">${esc(f)}</p>`).join("")}` : "")
    || `<p class="small muted">No significant manuscript or translation note recorded for this verse. <a href="#manuscripts">About manuscripts →</a></p>`;
  if (D.META.translation.id === "WEB" && D.BOOK[r.b].coll === "NT") box.insertAdjacentHTML("beforeend", `<p class="faint small">The World English Bible follows the Majority (Byzantine) Greek text in the New Testament, so it can include readings that the NRSVue footnotes or omits.</p>`);
}

async function notes(panel, r, k, opts) {
  const box = $("#nt", panel);
  const draw = () => {
    const ns = S.notesFor(k);
    const cols = S.list("collection");
    box.innerHTML = `${ns.map((n) => `<div class="conn" data-id="${esc(n.id)}"><p class="nb"></p><p class="faint small">${new Date(n.u || n.t).toLocaleString()} · <button class="btn ghost sm" data-ed>Edit</button><button class="btn ghost sm" data-del>Delete</button></p></div>`).join("")}
      <label class="sr" for="nnew">New note</label><textarea id="nnew" placeholder="Write a note on ${esc(D.fmt(k))}… (private to you)"></textarea>
      <div class="row" style="margin-top:8px"><button class="btn primary sm" id="nsave">Save note</button>
      <label class="sr" for="ncol">Add verse to collection</label><select id="ncol"><option value="">Add to collection…</option>${cols.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}<option value="+">New collection…</option></select></div>
      <p class="faint small">${S.backend.kind === "cloud" ? "Saved privately to your account." : "Saved in this browser."}</p>`;
    ns.forEach((n, i) => { box.querySelectorAll(".nb")[i].textContent = n.body; });
  };
  draw();
  box.onclick = (e) => {
    const card = e.target.closest("[data-id]");
    if (e.target.closest("#nsave")) { const t = $("#nnew", box).value.trim(); if (!t) return; S.put({ id: S.uidGen("note"), type: "note", ref: k, body: t }); draw(); opts.onChange?.(); toast("Note saved"); }
    if (card && e.target.closest("[data-del]")) { S.del(card.dataset.id); draw(); opts.onChange?.(); }
    if (card && e.target.closest("[data-ed]")) { const n = S.get(card.dataset.id); $("#nnew", box).value = n.body; S.del(n.id); draw(); $("#nnew", box).value = n.body; $("#nnew", box).focus(); }
  };
  box.onchange = (e) => {
    if (e.target.id !== "ncol" || !e.target.value) return;
    let id = e.target.value;
    if (id === "+") { const name = `Collection ${S.list("collection").length + 1}`; /* renamed in Library */ id = S.uidGen("col"); S.put({ id, type: "collection", name, refs: [] }); }
    const c = S.get(id); if (!c.refs.includes(k)) c.refs.push(k); S.put(c); toast(`Added to “${c.name}”`); draw();
  };
}

async function askBox(panel, rk) {
  const box = $("#ak", panel);
  const s = await AI.sampler();
  if (!s) { box.innerHTML = `<p class="note">The AI study assistant answers questions with cited passages when this app is opened on claude.ai.</p>`; return; }
  box.innerHTML = `<label class="sr" for="aq">Your question</label><textarea id="aq" placeholder="e.g. Who is speaking here? What did this mean to the first readers? How do traditions interpret it?"></textarea>
    <div class="row" style="margin-top:8px"><button class="btn primary sm" id="ab">Ask</button>
    ${AI.webSearchOK() ? `<label class="small row" style="gap:6px"><input type="checkbox" id="aw" style="accent-color:var(--gold);width:18px;height:18px"> Search the web for sources</label>` : ""}</div>
    <p class="faint small">Answers are AI-generated, grounded in this app's Scripture and data. Citations are checked against the text; anything that fails the check is struck through.</p><div id="aa"></div>`;
  const go = async () => {
    const q = $("#aq", box).value.trim(); if (!q) return;
    const qa = document.createElement("div"); qa.className = "qa";
    qa.innerHTML = `<div class="q"></div><div class="answer"><p class="muted">Thinking…</p></div><div class="srcs small"></div><div class="row"><button class="btn ghost sm" data-save>Save to library</button></div>`;
    qa.querySelector(".q").textContent = q; $("#aa", box).prepend(qa);
    const ans = qa.querySelector(".answer"); $("#aq", box).value = "";
    try {
      const res = await AI.ask(q, { ref: rk }, { web: $("#aw", box)?.checked, onText: ({ text }) => { ans.textContent = text; } });
      await AI.renderAnswer(ans, res.text);
      if (res.sources?.length) qa.querySelector(".srcs").innerHTML = `<span class="lbl">Web sources</span> ` + res.sources.filter((x) => /^https:\/\//.test(x.url)).map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title || x.url)}</a>`).join(" · ");
      qa.querySelector("[data-save]").onclick = () => { S.put({ id: S.uidGen("saved"), type: "saved", ref: rk, title: q, body: res.text, ai: true }); toast("Saved to your library"); };
    } catch (e) { ans.innerHTML = `<p class="muted">${esc(e.code === "rate_limited" ? "Too many requests. Please wait a moment." : e.message || "The request failed.")}</p>`; }
  };
  $("#ab", box).onclick = go;
  $("#aq", box).onkeydown = (e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) go(); };
}
