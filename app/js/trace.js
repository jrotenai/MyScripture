import * as D from "./data.js";
import * as S from "./store.js";
import * as AI from "./ai.js";
import { connCard } from "./study.js";
import { $, $$, esc, debounce, fmtN, yr, toast } from "./util.js";

const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
function wordHits(all, words) {
  const re = new RegExp(`\\b(${words.map(reEsc).join("|")})\\b`, "i");
  const hits = [];
  for (const [k, t] of all) if (re.test(t)) hits.push(k);
  return { hits, re };
}
function bookDist(refs, order, chrono) {
  const c = {}; for (const k of refs) { const b = k.slice(0, k.indexOf(".")); c[b] = (c[b] || 0) + 1; }
  let rows = Object.entries(c);
  rows.sort(order === "chrono" ? (a, b) => (chrono[a[0]] ?? 9999) - (chrono[b[0]] ?? 9999) : (a, b) => D.BOOK[a[0]].idx - D.BOOK[b[0]].idx);
  const mx = Math.max(...rows.map((r) => r[1]), 1);
  return rows.map(([b, n]) => `<div class="distrow"><a href="#read-${b}-1">${esc(D.BOOK[b].name)}${order === "chrono" && chrono[b] != null ? ` <span class="faint">c. ${yr(chrono[b])}</span>` : ""}</a><span class="bar"><i style="width:${(n / mx) * 100}%"></i></span><span class="faint">${n}</span></div>`).join("");
}
const orderSeg = (id, cur) => `<div class="seg" role="group" aria-label="Order" id="${id}"><button data-o="canon" aria-pressed="${cur === "canon"}">Canonical order</button><button data-o="chrono" aria-pressed="${cur === "chrono"}">Approx. date written</button></div>`;
const CHRONO_NOTE = `<p class="faint small">“Date written” uses approximate composition dates from scholarly consensus where it exists; many are debated (see each book's header). It shows when ideas were written down, not when the events described took place.</p>`;

export async function themes(main) {
  const T = await D.themes();
  main.innerHTML = `<div class="wrap"><p><a href="#explore">‹ Explore</a></p>
    <div class="hero"><div><h1>Themes</h1><p>Follow an idea through the Bible: where it first appears, how it develops, the original-language words behind it, and how traditions read it.</p></div>
    <form id="tf" class="row" style="align-self:end"><label class="sr" for="tq">Trace any concept</label><input id="tq" type="search" placeholder="Trace any concept: mercy, exile, bread…" style="flex:1;min-height:48px"><button class="btn primary">Trace</button></form></div>
    <div class="tiles">${T.items.map((t) => `<a href="#theme-${t.id}"><b>${esc(t.name)}</b><span>${esc(t.summary)}</span><em>${t.keys.length} key passages</em></a>`).join("")}</div>
    <p class="faint small" style="margin-top:16px">Theme essays are editorial, drafted with AI assistance and awaiting review (${esc(T.review?.status || "")}). Word counts and occurrences are computed directly from the texts.</p></div>`;
  $("#tf").onsubmit = (e) => { e.preventDefault(); const q = $("#tq").value.trim(); if (q) location.hash = "#trace-" + encodeURIComponent(q).replace(/%20/g, "-").replace(/%/g, ""); };
  return { title: "Themes" };
}

export async function theme(main, [id]) {
  const T = await D.themes(); const t = T.items.find((x) => x.id === id);
  if (!t) { main.innerHTML = `<div class="wrap"><p><a href="#themes">‹ Themes</a></p><p>Theme not found.</p></div>`; return; }
  const C = await D.connections();
  const chrono = T.chrono;
  let order = S.pref("traceOrder", "canon");
  const keyset = new Set(t.keys.map((k) => k[0].split("-")[0]));
  const conns = C.items.filter((c) => keyset.has(c.a.split("-")[0]) || keyset.has(c.b.split("-")[0]));
  main.innerHTML = `<div class="wrap"><p><a href="#themes">‹ Themes</a></p>
    <div class="hero"><div><p class="lbl">Theme</p><h1>${esc(t.name)}</h1><p>${esc(t.summary)}</p>
      <p class="small">First key appearance: <a href="${D.hashOf(t.keys[0][0])}">${esc(D.fmt(t.keys[0][0]))}</a> — ${esc(t.keys[0][1])}</p></div>
      <div class="note small"><b>Exact words vs. broader concept.</b> “Word matches” count where specific English or original-language words occur. “Key passages” are chosen editorially because they bear on the idea even when the word is absent. Neither is a complete account.</div></div>
    <div class="two"><div>
      <div class="row" style="justify-content:space-between"><h2>Key passages</h2>${orderSeg("ko", order)}</div>
      <div id="keys"></div>${CHRONO_NOTE}
      <h2>How the idea develops</h2>
      <ol class="stages">${t.dev.map(([s, x]) => `<li><b>${esc(s)}</b><p>${esc(x)}</p></li>`).join("")}</ol>
      <h2>Interpretations</h2><p class="small muted">Traditions and scholars read these texts differently. Listed views are summarized, not ranked.</p>
      <dl class="views">${t.views.map(([v, x]) => `<dt>${esc(v)}</dt><dd>${esc(x)}</dd>`).join("")}</dl>
      ${conns.length ? `<h2>Connections between these passages</h2>${conns.map((c) => connCard(c)).join("")}` : ""}
    </div><div>
      <h2>Original-language terms</h2><div id="terms"><p class="muted">Loading…</p></div>
      <h2>English word matches</h2><p class="small muted">Words searched: ${t.words.map((w) => `<code>${esc(w)}</code>`).join(", ")}. Counts depend on the translation (${esc(D.META.translation.name)}); different English versions choose different words.</p>
      <div id="wd"><p class="muted">Loading the text…</p></div>
    </div></div>
    <p class="faint small" style="margin-top:20px">Editorial theme content: ${esc(T.review?.status || "")}, updated ${esc(T.review?.updated || "")}. ${esc(T.review?.note || "")}</p></div>`;
  const drawKeys = () => {
    const ks = [...t.keys];
    if (order === "chrono") ks.sort((a, b) => (chrono[a[0].split(".")[0]] ?? 9999) - (chrono[b[0].split(".")[0]] ?? 9999));
    $("#keys").innerHTML = `<ul class="list">${ks.map(([k, n]) => { const b = k.split(".")[0]; return `<li><a href="${D.hashOf(k)}"><strong>${esc(D.fmt(k))}</strong></a>${order === "chrono" && chrono[b] != null ? ` <span class="faint small">written c. ${yr(chrono[b])}</span>` : ""}<div class="small muted">${esc(n)}</div><div class="t small" data-k="${esc(k)}"></div></li>`; }).join("")}</ul>`;
    $$("#keys [data-k]").forEach(async (el) => { el.textContent = (await D.text(D.rangeOf(el.dataset.k))).slice(0, 220); });
  };
  let wordData = null;
  const drawWords = () => { if (wordData) $("#wd").innerHTML = `<p><strong>${fmtN(wordData.hits.length)}</strong> verses</p>${bookDist(wordData.hits, order, chrono)}`; };
  $("#ko").onclick = (e) => { const b = e.target.closest("[data-o]"); if (!b) return; order = b.dataset.o; S.setPref("traceOrder", order); $$("#ko button").forEach((x) => x.setAttribute("aria-pressed", x === b)); drawKeys(); drawWords(); };
  drawKeys();
  // original-language terms
  (async () => {
    const out = [];
    const seen = new Set();
    for (const s of t.terms) {
      const [e, c] = await Promise.all([D.lexEntry(s), D.conc(s)]);
      if (!e || seen.has(e[0] + e[3])) continue; seen.add(e[0] + e[3]);
      out.push(`<div class="res"><a class="r" href="#word-${esc(s)}"><span lang="${s[0] === "H" ? "he" : "grc"}" style="font-size:19px">${esc(e[0])}</span></a> <em>${esc(e[1])}</em> — ${esc(e[3])} <span class="faint small">${esc(s)} · ${c ? fmtN(c.n) + " occurrences" : "no occurrences"}</span></div>`);
    }
    $("#terms").innerHTML = out.join("") + `<p class="faint small">STEPBible lexicons and tagged texts (CC BY).</p>`;
  })();
  const all = await D.allVerses();
  wordData = wordHits(all, t.words);
  drawWords();
  return { title: t.name };
}

export async function trace(main, args) {
  const q0 = decodeURIComponent((args || []).join(" ").replace(/-/g, " ")).trim();
  let order = S.pref("traceOrder", "canon");
  main.innerHTML = `<div class="wrap"><p><a href="#themes">‹ Themes</a></p>
    <div class="hero"><div><h1>Trace a concept</h1><p>See where a word or idea appears across the Bible, in canonical order or by approximate date of writing, with the Hebrew and Greek words behind it.</p></div>
    <form id="tf" class="row" style="align-self:end"><label class="sr" for="tq">Concept</label><input id="tq" type="search" value="${esc(q0)}" placeholder="e.g. mercy, shepherd, exile" style="flex:1;min-height:48px"><button class="btn primary">Trace</button></form></div>
    <div id="out"></div></div>`;
  $("#tf").onsubmit = (e) => { e.preventDefault(); const q = $("#tq").value.trim(); if (!q) return; history.replaceState(null, "", "#trace-" + q.toLowerCase().replace(/[^a-z0-9]+/g, "-")); run(q); };
  async function run(q) {
    const out = $("#out");
    const T = await D.themes();
    const th = T.items.find((t) => t.name.toLowerCase() === q.toLowerCase() || t.words.includes(q.toLowerCase()));
    out.innerHTML = `<p class="muted">Searching ${fmtN(37000)} verses…</p>`;
    const all = await D.allVerses();
    const words = q.toLowerCase().split(/\s*,\s*|\s+or\s+/).filter(Boolean);
    const stems = words.flatMap((w) => [w, w + "s", w + "es", w + "ed", w + "ing", w.endsWith("y") ? w.slice(0, -1) + "ies" : null].filter(Boolean));
    const exact = wordHits(all, words), broad = wordHits(all, stems);
    const [H, G] = await Promise.all([D.lex("H"), D.lex("G")]);
    const lexHits = [];
    for (const [L, src] of [["H", H], ["G", G]]) for (const [id, e] of Object.entries(src)) {
      if (words.some((w) => e[3].toLowerCase().split(/[ ,;:/]+/).includes(w))) lexHits.push([id, e]);
      if (lexHits.length > 24) break;
    }
    const concs = await Promise.all(lexHits.map(([id]) => D.conc(id)));
    const T2 = T.chrono;
    const first = (refs) => refs.slice().sort(D.cmpKey)[0];
    const firstChrono = (refs) => refs.slice().sort((a, b) => (T2[a.split(".")[0]] ?? 9999) - (T2[b.split(".")[0]] ?? 9999) || D.cmpKey(a, b))[0];
    const draw = () => {
      const fr = broad.hits.length ? (order === "chrono" ? firstChrono(broad.hits) : first(broad.hits)) : null;
      out.innerHTML = `${th ? `<p class="note">There is a curated theme for this: <a href="#theme-${th.id}">${esc(th.name)} →</a></p>` : ""}
      <div class="row" style="justify-content:space-between;margin:10px 0"><p style="margin:0"><strong>${fmtN(exact.hits.length)}</strong> verses with the exact word${words.length > 1 ? "s" : ""} · <strong>${fmtN(broad.hits.length)}</strong> including simple word forms</p>${orderSeg("ko", order)}</div>
      ${fr ? `<p>Earliest ${order === "chrono" ? "by approximate date of writing" : "in canonical order"}: <a href="${D.hashOf(fr)}">${esc(D.fmt(fr))}</a> — <span class="scripture-inline">${esc(all.map.get(fr) || "")}</span></p>` : `<p class="muted">The word does not occur in this translation. Try a related word or the original-language matches below.</p>`}
      <div class="two"><div><h2>Where the words occur</h2><p class="small muted">English word matches in the ${esc(D.META.translation.name)}. These depend on the translation’s wording.</p>${bookDist(broad.hits, order, T2)}${CHRONO_NOTE}</div>
      <div><h2>Hebrew &amp; Greek words glossed “${esc(words.join(", "))}”</h2>
      ${lexHits.length ? lexHits.map(([id, e], i) => `<div class="res"><a class="r" href="#word-${esc(id)}"><span lang="${id[0] === "H" ? "he" : "grc"}" style="font-size:19px">${esc(e[0])}</span></a> <em>${esc(e[1])}</em> — ${esc(e[3])} <span class="faint small">${esc(id)}${concs[i] ? " · " + fmtN(concs[i].n) + "×" : ""}</span></div>`).join("") : `<p class="muted">No lexicon entries with this gloss.</p>`}
      <p class="faint small">Matched on brief lexicon glosses; a concept may also be expressed by words glossed differently.</p>
      <h2>AI overview</h2><div id="aiT"><button class="btn" id="aiGo">Trace with AI</button><p class="faint small">Generates a short overview that cites passages; each citation is checked against the text.</p></div></div></div>
      <h2>Passages</h2><div id="pl"></div>`;
      const list = (order === "chrono" ? broad.hits.slice().sort((a, b) => (T2[a.split(".")[0]] ?? 9999) - (T2[b.split(".")[0]] ?? 9999) || D.cmpKey(a, b)) : broad.hits).slice(0, 120);
      $("#pl").innerHTML = list.map((k) => `<div class="res"><a class="r" href="${D.hashOf(k)}">${esc(D.fmt(k))}</a><div class="t">${hl(all.map.get(k) || "", broad.re)}</div></div>`).join("") + (broad.hits.length > 120 ? `<p class="muted">Showing 120 of ${fmtN(broad.hits.length)}. <a href="#search">Open in Search</a> to filter.</p>` : "");
      $("#ko").onclick = (e) => { const b = e.target.closest("[data-o]"); if (!b) return; order = b.dataset.o; S.setPref("traceOrder", order); draw(); };
      $("#aiGo").onclick = () => aiTrace(q);
    };
    draw();
  }
  async function aiTrace(q) {
    const box = $("#aiT");
    if (!(await AI.sampler())) { box.innerHTML = `<p class="muted">AI is not available here.</p>`; return; }
    box.innerHTML = `<p class="muted">Tracing… this checks passages with the app's own tools.</p>`;
    try {
      const r = await AI.traceConcept(q);
      if (!r) throw new Error("no result");
      box.innerHTML = `${AI.aiLabel("Not a translation; verify against the text")}<div id="aiS"></div>`;
      const md = `${r.summary || ""}\n\nFirst appearance: [${r.first || ""}]\n\n${(r.stages || []).map((s) => `- **${s.label}**: ${s.text} ${(s.refs || []).map((x) => `[${x}]`).join(" ")}`).join("\n")}\n\n${(r.views || []).map((v) => `- ${v.view} (${v.held_by})`).join("\n")}`;
      await AI.renderAnswer($("#aiS"), md);
      const sv = document.createElement("button"); sv.className = "btn sm"; sv.textContent = "Save to library";
      sv.onclick = () => { S.put({ id: S.uidGen("ai"), type: "saved", title: `Trace: ${q}`, body: md, ai: true }); toast("Saved to Library"); };
      box.append(sv);
    } catch (e) { box.innerHTML = `<p class="muted">Could not complete the trace (${esc(e.message || e)}).</p>`; }
  }
  if (q0) run(q0);
  return { title: "Trace a concept" };
}
function hl(t, re) {
  const g = new RegExp(re.source, "gi");
  return esc(t).replace(g, (m) => `<mark>${m}</mark>`);
}
