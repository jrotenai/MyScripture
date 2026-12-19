import * as D from "./data.js";
import * as S from "./store.js";
import { $, $$, esc } from "./util.js";
import { TYPES, CONFS, connCard } from "./study.js";

const ALLT = [...Object.keys(TYPES), "xref"];
const TLABEL = { ...TYPES, xref: "Community cross-reference" };

export async function graph(main, args) {
  let root = args.length >= 3 ? `${args[0]}.${args[1]}.${args[2]}` : S.pref("graphRoot", "GEN.1.1");
  if (!D.parseRef(root)) root = "GEN.1.1";
  const st = { types: new Set(S.pref("gtypes", ALLT)), xref: S.pref("gx", true), minv: S.pref("gminv", 40), view: "graph", sel: root };
  const C = (await D.connections()).items;
  main.innerHTML = `<div class="wrap">
    <div class="hero"><div><h1>Connections</h1><p>Follow how passages quote, echo, interpret and develop one another. Each link written up for this app has a type, a confidence level and a source. Links suggested by readers (community cross-references) are listed separately and aren’t treated as established.</p></div>
      <form id="gf" class="gpick" autocomplete="off" aria-label="Start from a passage">
        <label><span class="lbl">Book</span><select id="gb" required></select></label>
        <label><span class="lbl">Chapter</span><select id="gc" required></select></label>
        <label><span class="lbl">Verse</span><select id="gv" required></select></label>
        <button class="btn primary" id="gs">Show</button></form></div>
    <details class="gfilters" id="gfd" open><summary>Filters</summary>
    <div class="glegend" id="lg">${ALLT.map((t) => `<label><input type="checkbox" value="${t}" ${st.types.has(t) ? "checked" : ""}><span class="ttype ty-${t}">${esc(TLABEL[t])}</span></label>`).join("")}</div>
    <div class="row" style="margin-bottom:12px">
      <label class="small row" style="gap:6px">Community links with at least <input id="mv" type="range" min="4" max="300" step="1" value="${st.minv}" style="accent-color:var(--gold)"> <b id="mvv">${st.minv}</b> votes</label>
      <span class="sp" style="flex:1"></span>
      <div class="seg" role="group" aria-label="View"><button data-v="graph" aria-pressed="true">Graph</button><button data-v="list">List</button></div>
      <button class="btn sm" id="reset">Reset</button>
    </div></details>
    <div class="gsplit">
      <div><div class="gwrap" id="gw"><svg id="svg" role="img" aria-label="Connection graph. Use the list view for an accessible alternative."><g id="vp"><g id="edges"></g><g id="nodes"></g></g></svg></div>
        <div id="lv" hidden></div>
        <p class="faint small" style="margin-top:8px">Tap a passage to see its connections; tap “Expand” (or double-tap) to follow them further. The graph resizes to fit as it grows. Where passages sit on the graph is only layout; being close together doesn’t mean they are related.</p></div>
      <aside id="det" aria-live="polite"></aside>
    </div>
    <hr>
    <h2>All curated connections</h2>
    <p class="muted small">${C.length} editorial connections, drafted with AI assistance and awaiting scholarly review. Filter by type above.</p>
    <div class="row" style="margin-bottom:8px"><label class="sr" for="cf">Confidence</label><select id="cf"><option value="">Any confidence</option>${Object.entries(CONFS).map(([k, v]) => `<option value="${k}">${esc(v)}</option>`).join("")}</select></div>
    <div id="all" class="cols"></div><div id="allMore" style="margin-top:14px;text-align:center"></div>
  </div>`;
  const svg = $("#svg"), gE = $("#edges"), gN = $("#nodes"), vp = $("#vp");
  const nodes = new Map(); let edges = [];
  let view = { x: 0, y: 0, k: 1 };
  const W = () => svg.clientWidth, H = () => svg.clientHeight;
  const sid = (k) => k.split("-")[0];
  function addNode(k, near) {
    k = sid(k); if (nodes.has(k)) return nodes.get(k);
    const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 40;
    const n = { k, x: (near?.x ?? W() / 2) + Math.cos(a) * r, y: (near?.y ?? H() / 2) + Math.sin(a) * r, vx: 0, vy: 0, exp: false };
    nodes.set(k, n); return n;
  }
  function addEdge(a, b, type, extra) {
    a = sid(a); b = sid(b);
    if (edges.some((e) => e.type === type && ((e.s === a && e.t === b) || (e.s === b && e.t === a)))) return;
    edges.push({ s: a, t: b, type, ...extra });
  }
  async function expand(k) {
    const n = nodes.get(k) || addNode(k); n.exp = true;
    for (const c of C) if (c.a === k || c.b === k) { addNode(c.a === k ? c.b : c.a, n); addEdge(c.a, c.b, c.type, { conf: c.conf, c }); }
    if (st.xref) {
      const r = D.splitKey(k); const X = ((await D.xrefs(r.b))[r.c + "." + r.v] || []).filter(([, v]) => v >= st.minv).slice(0, 8);
      for (const [t, v] of X) { addNode(t, n); addEdge(k, t, "xref", { votes: v }); }
    }
    kick(); draw(); detail(st.sel);
  }
  // -------- simulation
  let raf = null, ticks = 0;
  function kick() { ticks = 0; if (!raf) raf = requestAnimationFrame(step); }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tick() {
    const N = [...nodes.values()]; const cx = W() / 2, cy = H() / 2;
    for (let i = 0; i < N.length; i++) for (let j = i + 1; j < N.length; j++) {
      const a = N[i], b = N[j]; let dx = a.x - b.x, dy = a.y - b.y; let d2 = dx * dx + dy * dy || 1; if (d2 > 160000) continue;
      const f = 1800 / d2; const d = Math.sqrt(d2); dx /= d; dy /= d; a.vx += dx * f; a.vy += dy * f; b.vx -= dx * f; b.vy -= dy * f;
    }
    for (const e of edges) { if (!visible(e)) continue; const a = nodes.get(e.s), b = nodes.get(e.t); const dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy) || 1; const f = (d - (e.type === "xref" ? 90 : 120)) * 0.02; a.vx += dx / d * f; a.vy += dy / d * f; b.vx -= dx / d * f; b.vy -= dy / d * f; }
    for (const n of N) { if (n.fix) { n.vx = n.vy = 0; continue; } n.vx += (cx - n.x) * 0.004; n.vy += (cy - n.y) * 0.004; n.vx *= 0.82; n.vy *= 0.82; n.x += n.vx; n.y += n.vy; }
  }
  function step() { const reps = reduce ? 300 : 3; for (let i = 0; i < reps; i++) tick(); ticks += reps; draw(); raf = ticks < 300 ? requestAnimationFrame(step) : null; }
  const visible = (e) => st.types.has(e.type);
  const color = (b) => D.BOOK[b].coll === "NT" ? "var(--ink)" : D.BOOK[b].coll === "DC" ? "var(--t-development)" : "var(--gold)";
  function fit(shown) {
    // keep every visible node and its label inside the frame; never larger than natural size
    if (drag) return;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const k of shown) { const n = nodes.get(k); if (!n) continue; const lw = 14 + D.fmt(k, true).length * 7.2; x0 = Math.min(x0, n.x - 14); x1 = Math.max(x1, n.x + lw); y0 = Math.min(y0, n.y - 14); y1 = Math.max(y1, n.y + 14); }
    if (!isFinite(x0) || !W() || !H()) return;
    const pad = 24, w = Math.max(x1 - x0, 1), h = Math.max(y1 - y0, 1);
    const k = Math.min(1.4, (W() - pad * 2) / w, (H() - pad * 2) / h);
    view = { k, x: (W() - w * k) / 2 - x0 * k, y: (H() - h * k) / 2 - y0 * k };
  }
  function draw() {
    const vis = edges.filter(visible); const shown = new Set([root]); vis.forEach((e) => { shown.add(e.s); shown.add(e.t); });
    fit(shown);
    vp.setAttribute("transform", `translate(${view.x},${view.y}) scale(${view.k})`);
    gE.innerHTML = vis.map((e) => { const a = nodes.get(e.s), b = nodes.get(e.t); const dash = e.type === "xref" ? "2 4" : e.conf === "debated" || e.conf === "plausible" ? "6 4" : ""; return `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" style="stroke:var(--t-${e.type})" stroke-width="${e.type === "xref" ? 1.2 : 2.4}" ${dash ? `stroke-dasharray="${dash}"` : ""} opacity="${e.type === "xref" ? 0.7 : 0.9}"/>`; }).join("");
    gN.innerHTML = [...nodes.values()].filter((n) => shown.has(n.k)).map((n) => { const b = n.k.split(".")[0]; return `<g class="gnode${n.k === root ? " root" : ""}${n.k === st.sel ? " sel" : ""}" data-k="${n.k}" transform="translate(${n.x},${n.y})" tabindex="0" role="button" aria-label="${esc(D.fmt(n.k))}"><circle r="${n.k === root ? 11 : n.exp ? 9 : 7}" style="fill:${color(b)}"/><text x="12" y="4">${esc(D.fmt(n.k, true))}</text></g>`; }).join("");
  }
  // -------- interaction
  let drag = null, lastTap = 0;
  const pt = (e) => { const r = svg.getBoundingClientRect(); return { x: (e.clientX - r.left - view.x) / view.k, y: (e.clientY - r.top - view.y) / view.k }; };
  svg.addEventListener("pointerdown", (e) => {
    const g = e.target.closest(".gnode");
    if (g) { const n = nodes.get(g.dataset.k); drag = { n, moved: false }; n.fix = true; svg.setPointerCapture(e.pointerId); }
  });
  svg.addEventListener("pointermove", (e) => {
    if (drag) { const p = pt(e); drag.n.x = p.x; drag.n.y = p.y; drag.moved = true; draw(); }
  });
  svg.addEventListener("pointerup", () => {
    if (drag) { const n = drag.n; n.fix = false; if (!drag.moved) { const now = Date.now(); if (now - lastTap < 350 && st.sel === n.k) expand(n.k); else { st.sel = n.k; draw(); detail(n.k); } lastTap = now; } else kick(); }
    drag = null; draw();
  });
  svg.addEventListener("keydown", (e) => { const g = e.target.closest(".gnode"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); st.sel = g.dataset.k; draw(); detail(g.dataset.k); } });

  // -------- passage picker: book, chapter and verse are all required
  const gb = $("#gb"), gc = $("#gc"), gv = $("#gv"), gs = $("#gs");
  const opt = (v, t, sel) => `<option value="${v}"${sel ? " selected" : ""}>${esc(t)}</option>`;
  const R0 = D.splitKey(root);
  const groups = [["OT", "Old Testament"], ["DC", "Deuterocanon"], ["NT", "New Testament"]];
  gb.innerHTML = opt("", "Choose a book", false) + groups.map(([g, n]) => `<optgroup label="${n}">${D.books().filter((b) => b.coll === g).map((b) => opt(b.id, b.name, b.id === R0.b)).join("")}</optgroup>`).join("");
  function fillCh(sel) { const b = gb.value; gc.disabled = !b; gc.innerHTML = opt("", b ? "Chapter" : "—", false) + (b ? Array.from({ length: D.chapters(b) }, (_, i) => opt(i + 1, i + 1, sel === i + 1)).join("") : ""); }
  function fillV(sel) { const b = gb.value, c = +gc.value; gv.disabled = !c; gv.innerHTML = opt("", c ? "Verse" : "—", false) + (c ? Array.from({ length: D.verseCount(b, c) }, (_, i) => opt(i + 1, i + 1, sel === i + 1)).join("") : ""); }
  const ready = () => { gs.disabled = !(gb.value && gc.value && gv.value); };
  fillCh(R0.c); fillV(R0.v); ready();
  gb.onchange = () => { fillCh(); fillV(); ready(); };
  gc.onchange = () => { fillV(); ready(); };
  gv.onchange = ready;

  async function detail(k) {
    const box = $("#det"); const n = nodes.get(k);
    const mine = edges.filter((e) => visible(e) && (e.s === k || e.t === k));
    const t = await D.text(k).catch(() => "");
    box.innerHTML = `<h2>${esc(D.fmt(k))}</h2><p class="scripture" style="font-size:17px;line-height:1.6">${esc(t)}</p>
      <div class="row" style="margin-bottom:10px"><a class="btn sm" href="${D.hashOf(k)}">Read in context</a>${n && !n.exp ? `<button class="btn primary sm" id="ex">Expand connections</button>` : ""}${k !== root ? `<button class="btn sm" id="ce">Make centre</button>` : ""}</div>
      ${mine.filter((e) => e.c).map((e) => connCard(e.c, k)).join("")}
      ${mine.filter((e) => e.type === "xref").length ? `<p class="lbl" style="margin-top:10px">Community cross-references <span class="tag data">OpenBible.info · unclassified</span></p>${mine.filter((e) => e.type === "xref").map((e) => { const o = e.s === k ? e.t : e.s; return `<div class="xr"><a href="#" data-sel="${o}">${esc(D.fmt(o))}</a><span class="votes">${e.votes} votes</span></div>`; }).join("")}` : ""}
      ${!mine.length ? `<p class="muted small">No connections shown for this passage with the current filters.${n && !n.exp ? " Try expanding it." : ""}</p>` : ""}`;
    $("#ex")?.addEventListener("click", () => expand(k));
    $("#ce")?.addEventListener("click", () => { location.hash = `connections-${k.replace(/\./g, "-")}`; });
    box.onclick = (e) => { const a = e.target.closest("[data-sel]"); if (a) { e.preventDefault(); st.sel = a.dataset.sel; draw(); detail(a.dataset.sel); } };
    if (st.view === "list") listView();
  }
  function listView() {
    const box = $("#lv"); const vis = edges.filter(visible);
    const by = new Map(); for (const e of vis) { for (const [x, y] of [[e.s, e.t], [e.t, e.s]]) { if (!by.has(x)) by.set(x, []); by.get(x).push([y, e]); } }
    box.innerHTML = `<ul class="list">${[...by.keys()].sort(D.cmpKey).map((k) => `<li><button class="btn ghost sm" data-sel="${k}"><strong>${esc(D.fmt(k))}</strong></button> ${nodes.get(k)?.exp ? "" : `<button class="btn sm" data-exp="${k}">Expand</button>`}
      <ul class="small" style="margin:6px 0 0 18px">${by.get(k).map(([o, e]) => `<li><span class="ttype ty-${e.type}">${esc(TLABEL[e.type])}</span>${e.conf ? ` <span class="conf conf-${e.conf}">${esc(CONFS[e.conf])}</span>` : e.votes ? ` <span class="faint">${e.votes} votes</span>` : ""} → <a href="${D.hashOf(o)}">${esc(D.fmt(o))}</a></li>`).join("")}</ul></li>`).join("")}</ul>`;
    box.onclick = (e) => { const s = e.target.closest("[data-sel]"), x = e.target.closest("[data-exp]"); if (s) { st.sel = s.dataset.sel; detail(st.sel); } if (x) expand(x.dataset.exp); };
  }
  $("#lg").onchange = (e) => { const v = e.target.value; e.target.checked ? st.types.add(v) : st.types.delete(v); S.setPref("gtypes", [...st.types]); if (v === "xref") { st.xref = e.target.checked; S.setPref("gx", st.xref); if (st.xref) for (const n of nodes.values()) if (n.exp) expand(n.k); } draw(); detail(st.sel); allList(); kick(); };
  $("#mv").oninput = (e) => { $("#mvv").textContent = e.target.value; };
  $("#mv").onchange = (e) => { st.minv = +e.target.value; S.setPref("gminv", st.minv); reset(); };
  $$("[data-v]").forEach((b) => b.onclick = () => { st.view = b.dataset.v; $$("[data-v]").forEach((x) => x.setAttribute("aria-pressed", x === b)); $("#gw").hidden = st.view !== "graph"; $("#lv").hidden = st.view !== "list"; if (st.view === "list") listView(); });
  $("#reset").onclick = () => reset();
  $("#gf").onsubmit = (e) => { e.preventDefault(); if (gs.disabled) return; location.hash = `connections-${gb.value}-${gc.value}-${gv.value}`; };
  function reset() { nodes.clear(); edges = []; view = { x: 0, y: 0, k: 1 }; st.sel = root; addNode(root).fix = false; expand(root); }
  function allList() {
    const cf = $("#cf").value;
    const list = C.filter((c) => st.types.has(c.type) && (!cf || c.conf === cf));
    const shown = st.allOpen ? list : list.slice(0, 12);
    $("#all").innerHTML = shown.map((c) => connCard(c)).join("") || `<p class="muted">No connections match the filters.</p>`;
    $("#allMore").innerHTML = list.length > 12 ? `<button class="btn" id="allBtn">${st.allOpen ? "Show fewer" : `Show all ${list.length}`}</button>` : "";
    $("#allBtn")?.addEventListener("click", () => { st.allOpen = !st.allOpen; allList(); });
  }
  $("#cf").onchange = allList;
  S.setPref("graphRoot", root);
  if (matchMedia("(max-width:600px)").matches) $("#gfd").open = false;
  requestAnimationFrame(() => { reset(); allList(); });
  const ro = new ResizeObserver(() => draw()); ro.observe(svg);
  return { title: "Connections", cleanup() { ro.disconnect(); cancelAnimationFrame(raf); } };
}
