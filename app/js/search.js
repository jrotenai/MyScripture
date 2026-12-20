import * as D from "./data.js";
import * as S from "./store.js";
import * as AI from "./ai.js";
import { $, $$, esc, debounce, toHash, fmtN } from "./util.js";

export async function search(main) {
  const q0 = sessionStorage.getItem("scripture.q") || ""; sessionStorage.removeItem("scripture.q");
  main.innerHTML = `<div class="wrap">
    <div class="hero"><div><h1>Search</h1><p>Words, phrases and references across the whole Bible, plus people, places, themes, events and Hebrew or Greek words. Put a phrase in quotes for an exact match.</p></div>
    <form id="sf" role="search" style="position:relative" autocomplete="off">
      <label class="sr" for="sq">Search</label>
      <div class="row"><input id="sq" type="search" style="flex:1;font-size:18px;min-height:50px" placeholder='Words, a name or a verse' value="${esc(q0)}"><button class="btn primary" style="min-height:50px">Search</button></div>
      <div class="sugg" id="sg" hidden role="listbox"></div>
    </form></div>
    <div class="sfilters" id="filters" style="margin-bottom:16px">
      <div class="seg fill" role="group" aria-label="Collection"><button data-t="all" aria-pressed="true">All</button><button data-t="OT" title="Old Testament">Old Test.</button><button data-t="NT" title="New Testament">New Test.</button><button data-t="DC" title="Deuterocanon">Deutero.</button></div>
      <label class="sr" for="fb">Book</label><select id="fb"><option value="">All books</option>${D.books().map((b) => `<option value="${b.id}">${esc(b.name)}</option>`).join("")}</select>
      <label class="sr" for="ft">Topic</label><select id="ft"><option value="">Any topic</option></select>
      <div class="seg fill" role="group" aria-label="Match"><button data-m="words" aria-pressed="true" title="All words, any order">All words</button><button data-m="any" title="Any of the words">Any word</button><button data-m="fuzzy" title="Matches word beginnings, so love also finds loved and loving">Word forms</button></div>
    </div>
    <div class="side"><aside id="research" aria-label="Research results"></aside><section id="results" aria-label="Scripture results"><div id="hist"></div></section></div>
  </div>`;
  const T = (await D.themes()).items;
  $("#ft").insertAdjacentHTML("beforeend", T.map((t) => `<option value="${t.id}">${esc(t.name)}</option>`).join(""));
  const st = { coll: "all", book: "", topic: "", mode: "words" };
  const hist = () => {
    const h = S.searchHistory();
    $("#hist").innerHTML = h.length ? `<p class="lbl">Recent searches</p><div class="row">${h.map((x) => `<button class="chip" data-h="${esc(x)}">${esc(x)}</button>`).join("")}</div>` : `<div class="empty">Try <button class="chip" data-h="&quot;living water&quot;">"living water"</button> <button class="chip" data-h="Melchizedek">Melchizedek</button> <button class="chip" data-h="covenant">covenant</button> <button class="chip" data-h="shepherd">shepherd</button></div>`;
  };
  hist();
  $("#results").addEventListener("click", (e) => { const h = e.target.closest("[data-h]"); if (h) { $("#sq").value = h.dataset.h; run(); } });
  $("#filters").addEventListener("click", (e) => {
    const t = e.target.closest("[data-t]"), m = e.target.closest("[data-m]");
    if (t) { st.coll = t.dataset.t; $$("[data-t]").forEach((x) => x.setAttribute("aria-pressed", x === t)); run(); }
    if (m) { st.mode = m.dataset.m; $$("[data-m]").forEach((x) => x.setAttribute("aria-pressed", x === m)); run(); }
  });
  $("#fb").onchange = (e) => { st.book = e.target.value; run(); };
  $("#ft").onchange = (e) => { st.topic = e.target.value; run(); };
  $("#sf").onsubmit = (e) => { e.preventDefault(); $("#sg").hidden = true; run(true); };

  // suggestions
  const P = await D.people(), L = await D.places();
  let sel = -1;
  const suggest = debounce(() => {
    const q = $("#sq").value.trim().toLowerCase(); const box = $("#sg");
    if (q.length < 2) { box.hidden = true; return; }
    const items = [];
    const r = D.parseRef(q); if (r) items.push(["Go to " + D.fmt(r), D.hashOf(r), "reference"]);
    for (const b of D.books()) if (b.name.toLowerCase().startsWith(q)) items.push([b.name, `#read-${b.id}-1`, "book"]);
    for (const t of T) if (t.name.toLowerCase().includes(q)) items.push([t.name, `#theme-${t.id}`, "theme"]);
    for (const p of P) { if (p.name.toLowerCase().startsWith(q)) items.push([p.name, `#person-${toHash(p.id)}`, `person · ${p.n} verses`]); if (items.length > 12) break; }
    for (const p of L) { if (p.name.toLowerCase().startsWith(q)) items.push([p.name, `#place-${toHash(p.id)}`, "place"]); if (items.length > 16) break; }
    for (const h of S.searchHistory()) if (h.toLowerCase().startsWith(q) && h.toLowerCase() !== q) items.push([h, null, "recent"]);
    sel = -1;
    box.innerHTML = items.slice(0, 10).map(([l, h, k], i) => `<button type="button" role="option" data-i="${i}" ${h ? `data-go="${esc(h)}"` : `data-q="${esc(l)}"`}><span>${esc(l)}</span><small>${esc(k)}</small></button>`).join("");
    box.hidden = !items.length;
  }, 120);
  $("#sq").addEventListener("input", suggest);
  $("#sq").addEventListener("keydown", (e) => {
    const bs = $$("#sg button"); if ($("#sg").hidden || !bs.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); sel = (sel + (e.key === "ArrowDown" ? 1 : -1) + bs.length) % bs.length; bs.forEach((b, i) => b.classList.toggle("on", i === sel)); }
    if (e.key === "Enter" && sel >= 0) { e.preventDefault(); bs[sel].click(); }
    if (e.key === "Escape") $("#sg").hidden = true;
  });
  $("#sg").onclick = (e) => { const b = e.target.closest("button"); if (!b) return; if (b.dataset.go) location.hash = b.dataset.go.slice(1); else { $("#sq").value = b.dataset.q; $("#sg").hidden = true; run(true); } };
  document.addEventListener("click", (e) => { if (!e.target.closest("#sf")) $("#sg") && ($("#sg").hidden = true); });

  async function run(record) {
    const q = $("#sq").value.trim();
    if (!q) { $("#research").innerHTML = ""; $("#results").innerHTML = `<div id="hist"></div>`; hist(); return; }
    if (record) S.addSearch(q);
    research(q);
    const res = $("#results");
    if (!D.allVersesReady()) res.innerHTML = `<p class="muted" id="prog">Loading the full text for search…</p>`;
    const all = await D.allVerses((n) => { const p = $("#prog"); if (p) p.textContent = `Loading the full text for search… ${(n / 1048576).toFixed(1)} MB`; });
    const ref = D.parseRef(q);
    const phrase = /^".+"$/.test(q) ? q.slice(1, -1).toLowerCase() : null;
    const words = (phrase ? [] : q.toLowerCase().replace(/[^\p{L}\p{N}' ]/gu, " ").split(/\s+/).filter((w) => w.length > 1 || /\d/.test(w)));
    const topic = st.topic ? T.find((t) => t.id === st.topic) : null;
    const reW = words.map((w) => st.mode === "fuzzy" ? new RegExp(`\\b${escRe(w)}\\w*`, "i") : new RegExp(`\\b${escRe(w)}\\b`, "i"));
    const topicRe = topic ? new RegExp(`\\b(${topic.words.map(escRe).join("|")})\\b`, "i") : null;
    const hits = [];
    for (const [k, t] of all) {
      const b = k.slice(0, k.indexOf("."));
      if (st.book && b !== st.book) continue;
      if (st.coll !== "all" && D.BOOK[b].coll !== st.coll) continue;
      let ok;
      if (phrase) ok = t.toLowerCase().includes(phrase);
      else if (!words.length) ok = false;
      else ok = st.mode === "any" ? reW.some((r) => r.test(t)) : reW.every((r) => r.test(t));
      if (ok && topicRe && !topicRe.test(t)) ok = false;
      if (ok) hits.push([k, t]);
    }
    const counts = {}; for (const [k] of hits) { const b = k.split(".")[0]; counts[b] = (counts[b] || 0) + 1; }
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 8);
    const why = phrase ? `exact phrase “${phrase}”` : st.mode === "any" ? "contains any of the words" : st.mode === "fuzzy" ? "contains word forms beginning with each search word" : "contains every word";
    const LIMIT = 200;
    const hl = (t) => {
      let h = esc(t);
      const pats = phrase ? [escRe(esc(phrase))] : words.map((w) => (st.mode === "fuzzy" ? `\\b${escRe(w)}\\w*` : `\\b${escRe(w)}\\b`));
      if (pats.length) h = h.replace(new RegExp(`(${pats.join("|")})`, "gi"), "<mark>$1</mark>");
      return h;
    };
    res.innerHTML = `${ref ? `<div class="aibox"><p class="lbl">Reference</p><p><a href="${D.hashOf(ref)}"><strong>${esc(D.fmt(ref))}</strong></a> — <span class="scripture" style="font-size:17px">${esc((await D.text(ref)).slice(0, 300))}</span></p></div>` : ""}
      <div class="row" style="justify-content:space-between"><h2 style="margin:0">${fmtN(hits.length)} verse${hits.length === 1 ? "" : "s"}</h2><span class="tag data">Scripture · ${esc(D.META.translation.id)}</span></div>
      <p class="small muted">Matched in the ${esc(D.META.translation.name)} text: ${esc(why)}${topic ? ` and a word from the theme “${esc(topic.name)}”` : ""}. Word matches depend on the translation's wording.</p>
      ${top.length > 1 ? `<div style="margin:10px 0 6px">${top.map(([b, n]) => `<div class="distrow"><span>${esc(D.BOOK[b].name)}</span><span class="bar"><i style="width:${(n / top[0][1]) * 100}%"></i></span><span class="faint">${n}</span></div>`).join("")}</div>` : ""}
      <div id="sem"></div>
      <div>${hits.slice(0, LIMIT).map(([k, t]) => `<div class="res"><div class="r"><a href="${D.hashOf(k)}">${esc(D.fmt(k))}</a></div><div class="t">${hl(t)}</div></div>`).join("")}</div>
      ${hits.length > LIMIT ? `<p class="muted">Showing the first ${LIMIT}. Narrow with a book or collection filter.</p>` : ""}
      ${!hits.length && !ref ? `<div class="empty">No verses match. Try “Word forms”, “Any word”, or check spelling.</div>` : ""}`;
    semantic(q);
  }
  async function semantic(q) {
    const s = await AI.sampler(); const box = $("#sem"); if (!box) return;
    if (!s) return;
    box.innerHTML = `<div class="aibox"><p class="row" style="justify-content:space-between"><span><strong>Search by meaning</strong> ${AI.aiLabel()}</span><button class="btn sm" id="sm">Find passages about “${esc(q)}”</button></p><p class="small muted">Optionally, Claude looks for passages related in meaning, checking each one against the text. Exact results below are unaffected.</p><div id="smr"></div></div>`;
    $("#sm").onclick = async (e) => {
      e.target.disabled = true; e.target.textContent = "Searching…";
      try {
        const rs = await AI.semanticSearch(q);
        const rows = [];
        for (const x of rs) { const r = D.parseRef(x.ref); if (!r) continue; rows.push(`<div class="res"><div class="r"><a href="${D.hashOf(r)}">${esc(D.fmt(r))}</a> <span class="why">${esc(x.why || "")}</span></div><div class="t">${esc((await D.text(r)).slice(0, 260))}</div></div>`); }
        $("#smr").innerHTML = rows.join("") || `<p class="muted">No verified passages returned.</p>`;
        e.target.textContent = "Done";
      } catch (err) { $("#smr").innerHTML = `<p class="muted">${esc(err.message || "Request failed")}</p>`; e.target.disabled = false; e.target.textContent = "Try again"; }
    };
  }
  async function research(q) {
    const box = $("#research"); const l = q.toLowerCase().replace(/"/g, "");
    const ps = P.filter((p) => p.name.toLowerCase() === l || p.name.toLowerCase().startsWith(l) || p.aka.some((a) => a.toLowerCase() === l)).slice(0, 8);
    const ls = L.filter((p) => p.name.toLowerCase().startsWith(l)).slice(0, 6);
    const ts = T.filter((t) => t.name.toLowerCase().includes(l) || t.words.some((w) => w === l));
    const H = await D.history();
    const ev = H.timeline.filter((e) => e.title.toLowerCase().includes(l)).slice(0, 5);
    const ms = H.manuscripts.filter((m) => m.name.toLowerCase().includes(l)).slice(0, 3);
    const C = (await D.connections()).items.filter((c) => c.expl.toLowerCase().includes(l)).slice(0, 5);
    let lexHits = [];
    if (l.length > 2) {
      const [Hx, Gx] = await Promise.all([D.lex("H"), D.lex("G")]);
      const nl = l.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      for (const [id, e] of [...Object.entries(Hx), ...Object.entries(Gx)]) {
        const tr = (e[1] || "").toLowerCase().replace(/[.'ʼ]/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        if (id.toLowerCase() === l || (e[3] || "").toLowerCase() === l || tr === nl || e[0] === q) lexHits.push([id, e]);
        if (lexHits.length >= 8) break;
      }
    }
    const sec = (t, tag, inner) => inner ? `<div style="margin-bottom:18px"><p class="lbl">${t} ${tag}</p>${inner}</div>` : "";
    box.innerHTML = `<h3>Research results</h3><p class="small muted">Kept separate from Scripture results.</p>`
      + sec("People", `<span class="tag data">Theographic</span>`, ps.map((p) => `<div class="res"><a class="r" href="#person-${toHash(p.id)}">${esc(p.name)}</a> <span class="faint small">${p.n} verses${p.amb ? " · identity uncertain" : ""}</span></div>`).join(""))
      + sec("Places", `<span class="tag data">OpenBible</span>`, ls.map((p) => `<div class="res"><a class="r" href="#place-${toHash(p.id)}">${esc(p.name)}</a> <span class="faint small">${esc(p.type || "")} · ${p.n} verses</span></div>`).join(""))
      + sec("Themes", `<span class="tag ed">Editorial</span>`, ts.map((t) => `<div class="res"><a class="r" href="#theme-${t.id}">${esc(t.name)}</a><div class="small muted">${esc(t.summary.slice(0, 120))}…</div></div>`).join(""))
      + sec("Hebrew & Greek words", `<span class="tag data">STEPBible</span>`, lexHits.map(([id, e]) => `<div class="res"><a class="r" href="#word-${esc(id)}">${esc(e[0])}</a> <em class="small">${esc(e[1])}</em> <span class="small">— ${esc(e[3])}</span> <span class="faint small">${esc(id)}</span></div>`).join(""))
      + sec("Events & history", `<span class="tag ed">Editorial</span>`, ev.map((e) => `<div class="res"><a class="r" href="#timeline">${esc(e.title)}</a> <span class="small st-${e.status}">${esc(e.status)}</span></div>`).join(""))
      + sec("Manuscripts", "", ms.map((m) => `<div class="res"><a class="r" href="#manuscripts">${esc(m.name)}</a></div>`).join(""))
      + sec("Connections", `<span class="tag ed">Editorial</span>`, C.map((c) => `<div class="res"><a class="r" href="#connections-${c.a.replace(/\./g, "-")}">${esc(D.fmt(c.a))} → ${esc(D.fmt(c.b))}</a><div class="small muted">${esc(c.expl.slice(0, 110))}…</div></div>`).join(""))
      || `<h3>Research results</h3><p class="small muted">No people, places, themes or words matched “${esc(q)}”.</p>`;
  }
  if (q0) run(true);
  return { title: "Search" };
}
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
