import * as D from "./data.js";
import * as S from "./store.js";
import { decode } from "./morph.js";
import { $, $$, esc, debounce, toHash, fmtN, yr } from "./util.js";

const back = `<p><a href="#explore">‹ Explore</a></p>`;
function grouped(p) {
  // passages grouped by book; the first group opens. Very frequent names list only their first 300 verses.
  const by = new Map(); for (const k of p.refs) { const b = k.split(".")[0]; if (!by.has(b)) by.set(b, []); by.get(b).push(k); }
  const counts = p.bc || {};
  const html = [...by.entries()].map(([b, ks], i) => `<details class="pgroup"${i === 0 ? " open" : ""}><summary>${esc(D.BOOK[b].name)} <span>${counts[b] || ks.length} verse${(counts[b] || ks.length) === 1 ? "" : "s"}</span></summary><div class="row" style="gap:6px">${ks.map((k) => `<a class="chip" href="${D.hashOf(k)}" data-ref="${k}">${esc(D.fmt(k, true))}</a>`).join("")}${counts[b] > ks.length ? `<span class="faint small">+${counts[b] - ks.length} more</span>` : ""}</div></details>`).join("");
  const missing = Object.keys(counts).filter((b) => !by.has(b));
  return html + (missing.length ? `<p class="faint small" style="margin-top:10px">Also mentioned in ${missing.map((b) => `<a href="#read-${b}-1">${esc(D.BOOK[b].name)}</a> (${counts[b]})`).join(", ")}. Lists are limited to the first 2,000 verses.</p>` : "");
}
// Passage preview: clicking a passage chip shows the verse (with the verses either side)
// in place, instead of leaving the page. Previous / Next step through the list.
// Wide screens: the preview sits in its own column. Narrow screens: it opens under the tapped
// chip's group (unless `stay` keeps it where it is).
function passagePreview(root, box, refs, name, { stay = false } = {}) {
  if (!box || !refs.length) { box?.remove(); return; }
  const home = box.parentNode, homeNext = box.nextSibling;
  const nameRe = name ? new RegExp(`\\b(${name.split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s+")})\\b`, "gi") : null;
  let i = 0;
  const narrow = () => matchMedia("(max-width:900px)").matches;
  async function show(n, from) {
    i = Math.max(0, Math.min(refs.length - 1, n));
    const k = refs[i], r = D.splitKey(k);
    root.querySelectorAll("[data-ref]").forEach((a) => a.toggleAttribute("aria-current", a.dataset.ref === k));
    if (from && narrow() && !stay) { const row = from.closest(".row"); row.after(box); }
    else if (!narrow() && box.parentNode !== home) home.insertBefore(box, homeNext);
    let vs = {}; try { vs = await D.verses(r.b, r.c); } catch {}
    const lines = [r.v - 1, r.v, r.v + 1].filter((v) => vs[v]).map((v) => {
      const t = esc(vs[v]); const hl = v === r.v && nameRe ? t.replace(nameRe, "<mark>$1</mark>") : t;
      return `<p class="${v === r.v ? "cur" : "ctx"}"><sup>${v}</sup> ${hl}</p>`;
    }).join("");
    box.innerHTML = `<div class="ppv-head"><p class="lbl">Passage ${i + 1} of ${refs.length}</p>${narrow() && !stay ? `<button class="ppv-x" aria-label="Close preview">×</button>` : ""}</div>
      <h3><a href="${D.hashOf(k)}">${esc(D.fmt(k))}</a></h3>
      <div class="ppv-text">${lines || `<p class="muted">Text not available.</p>`}</div>
      <div class="ppv-nav"><button class="btn sm" data-step="-1" ${i === 0 ? "disabled" : ""} aria-label="Previous passage">‹ Previous</button><a class="btn sm" href="${D.hashOf(k)}">Read in context</a><button class="btn sm" data-step="1" ${i === refs.length - 1 ? "disabled" : ""} aria-label="Next passage">Next ›</button></div>
      <p class="faint small" style="margin:8px 0 0">${esc(D.META.translation.name)}</p>`;
    box.hidden = false;
    box.querySelectorAll("[data-step]").forEach((b) => (b.onclick = () => {
      const nk = refs[Math.max(0, Math.min(refs.length - 1, i + +b.dataset.step))];
      const chip = root.querySelector(`[data-ref="${nk}"]`);
      chip?.closest("details")?.setAttribute("open", "");
      show(i + +b.dataset.step, narrow() && chip ? chip : null);
    }));
    box.querySelector(".ppv-x")?.addEventListener("click", () => { box.hidden = true; root.querySelectorAll("[data-ref][aria-current]").forEach((a) => a.removeAttribute("aria-current")); });
    if (from && narrow()) box.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  root.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-ref]"); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); const n = refs.indexOf(a.dataset.ref); if (n >= 0) show(n, a);
  });
  if (narrow() && !stay) box.hidden = true; else show(0);
}
function refList(refs, total, more = 60) {
  const rows = refs.slice(0, more).map((k) => `<a class="chip" href="${D.hashOf(k)}" data-ref="${k}">${esc(D.fmt(k, true))}</a>`).join(" ");
  return `<div class="row" style="gap:6px">${rows}</div>${total > more ? `<p class="faint small" style="margin-top:6px">Showing ${more} of ${fmtN(total)} verses.</p>` : ""}`;
}
function distBars(refs, counts) {
  const c = counts ? { ...counts } : {}; if (!counts) for (const k of refs) { const b = k.split(".")[0]; c[b] = (c[b] || 0) + 1; }
  const rows = Object.entries(c).sort((a, b) => D.BOOK[a[0]].idx - D.BOOK[b[0]].idx);
  const mx = Math.max(...rows.map((r) => r[1]), 1);
  return rows.map(([b, n]) => `<div class="distrow"><a href="#read-${b}-1">${esc(D.BOOK[b].name)}</a><span class="bar"><i style="width:${(n / mx) * 100}%"></i></span><span class="faint">${n}</span></div>`).join("");
}

export async function hub(main) {
  const [P, L, T, H, C] = await Promise.all([D.people(), D.places(), D.themes(), D.history(), D.connections()]);
  main.innerHTML = `<div class="wrap">
    <div class="hero"><div><h1>Explore</h1><p>The background to the text, covering people and places, the dates of events and of the books themselves, the original languages, the manuscripts, and which books each tradition includes.</p></div>
    <p class="small muted">Each dataset names its source. Editorial material is drafted with AI assistance and marked for review; dates and identifications carry their level of certainty.</p></div>
    <div class="tiles">
      <a href="#people"><b>People &amp; genealogy</b><span>Biblical figures, family relationships and every passage that mentions them.</span><em>${fmtN(P.length)}</em></a>
      <a href="#places"><b>Places &amp; maps</b><span>Biblical locations on a map of the ancient Near East, with identification confidence.</span><em>${fmtN(L.filter((p) => p.lat).length)}</em></a>
      <a href="#timeline"><b>Timeline</b><span>Events, rulers, empires and discoveries, and when each book was written.</span><em>${H.timeline.length}</em></a>
      <a href="#languages"><b>Hebrew, Aramaic &amp; Greek</b><span>Every word of the Hebrew Bible and Greek New Testament, with lexicon and concordance.</span><em>${fmtN(22700)}+</em></a>
      <a href="#manuscripts"><b>Manuscripts &amp; textual history</b><span>Dead Sea Scrolls, Septuagint, the great codices, and notable variants.</span><em>${H.variants.length} variants</em></a>
      <a href="#themes"><b>Themes &amp; Trace a concept</b><span>Follow creation, covenant, resurrection and more through the whole Bible.</span><em>${T.items.length}</em></a>
      <a href="#canon"><b>Canons &amp; traditions</b><span>Jewish, Protestant, Catholic and Orthodox Bibles compared.</span><em>${D.META.canons.length}</em></a>
      <a href="#connections"><b>Connections</b><span>Quotations, allusions, prophecy and developing ideas between passages.</span><em>${C.items.length}</em></a>
    </div></div>`;
  return { title: "Explore" };
}

// ---------------- people ----------------
export async function people(main) {
  const P = await D.people();
  main.innerHTML = `<div class="wrap">${back}<h1>People</h1>
    <p class="muted">${fmtN(P.length)} individuals from the Theographic Bible Metadata (CC BY-SA). People sharing a name are listed separately; some identifications are uncertain.</p>
    <div class="row" style="margin:14px 0"><label class="sr" for="pq">Find a person</label><input id="pq" type="search" placeholder="Name, e.g. Miriam" style="flex:1;max-width:420px"><select id="pg" aria-label="Gender"><option value="">Everyone</option><option value="M">Men</option><option value="F">Women</option></select></div>
    <div id="pl" class="cols"></div></div>`;
  const draw = () => {
    const q = $("#pq").value.trim().toLowerCase(), g = $("#pg").value;
    const rows = P.filter((p) => (!q || p.name.toLowerCase().includes(q)) && (!g || p.g === g)).slice(0, 240);
    $("#pl").innerHTML = rows.map((p) => `<div class="res"><a class="r" href="#person-${toHash(p.id)}">${esc(p.name)}</a> <span class="faint small">${p.n} verse${p.n === 1 ? "" : "s"}${p.amb ? " · identity uncertain" : ""}</span>${p.refs[0] ? `<div class="small muted">First mentioned in ${esc(D.fmt(p.refs[0]))}</div>` : ""}</div>`).join("") || `<p class="muted">No match.</p>`;
  };
  $("#pq").oninput = debounce(draw, 120); $("#pg").onchange = draw; draw();
  return { title: "People" };
}
export async function person(main, [id]) {
  const p = await D.personById(id);
  if (!p) { main.innerHTML = `<div class="wrap">${back}<p>Person not found.</p></div>`; return; }
  const nm = async (ids) => (await Promise.all(ids.map(D.personById))).filter(Boolean);
  const [fa, mo, ch, sib, sp] = await Promise.all([nm(p.fa), nm(p.mo), nm(p.ch), nm(p.sib), nm(p.sp)]);
  const gp = await nm([...new Set([...fa, ...mo].flatMap((x) => [...x.fa, ...x.mo]))]);
  const chip = (x) => `<a class="chip" href="#person-${toHash(x.id)}">${esc(x.name)}</a>`;
  const lvl = (label, xs) => xs.length ? `<div class="lvl"><span>${label}</span>${xs.map(chip).join("")}</div>` : "";
  main.innerHTML = `<div class="wrap"><p><a href="#people">‹ People</a></p>
    <div class="hero top"><div><h1>${esc(p.name)}</h1>
      <p>${p.n} verse${p.n === 1 ? "" : "s"} mention ${p.g === "F" ? "her" : p.g === "M" ? "him" : "this person"}${p.refs[0] ? `, first at <a href="${D.hashOf(p.refs[0])}">${esc(D.fmt(p.refs[0]))}</a>` : ""}.${p.amb ? ` <span class="tag warn">Identity uncertain</span>` : ""}</p>
      ${p.aka.length ? `<p class="small"><span class="lbl">Also called / linked names</span> ${esc(p.aka.join(", "))}${p.id === "god_1324" || p.id === "jesus_905" ? ` <span class="faint">(includes titles from traditional interpretation)</span>` : ""}</p>` : ""}</div>
      <div class="famtree" aria-label="Family">${lvl("Grandparents", gp)}${lvl("Parents", [...fa, ...mo])}<div class="lvl"><span>${sib.length ? "Siblings" : ""}</span><span class="person-main">${esc(p.name)}</span>${sib.map(chip).join("")}</div>${lvl("Spouses", sp)}${lvl("Children", ch)}</div></div>
    <div class="two"><div>
      ${p.desc ? `<h2>Dictionary entry</h2><p>${esc(p.desc)}</p><p class="faint small">Easton's Bible Dictionary (1897, public domain). Reflects 19th-century scholarship; some views are dated.</p>` : ""}
      <h2>Passages</h2>${grouped(p)}
    </div><div class="stickycol"><aside class="ppv" id="ppv" aria-live="polite"></aside>
      <h2>Where ${esc(p.name)} appears</h2><div>${distBars(p.refs, p.bc)}</div>
      <p class="faint small">Verse mentions by book (Theographic Bible Metadata, CC BY-SA). Family links come from the same dataset; genealogies in different books do not always agree.</p></div></div></div>`;
  passagePreview(main, $("#ppv"), p.refs, p.name);
  return { title: p.name };
}

// ---------------- places & map ----------------
export async function places(main, args) { return mapView(main, null); }
export async function place(main, [id]) { return mapView(main, id); }
async function mapView(main, focus) {
  const [L, M] = await Promise.all([D.places(), D.basemap()]);
  const pts = L.filter((p) => p.lat != null);
  main.innerHTML = `<div class="wrap">${focus ? `<p><a href="#places">‹ All places</a></p>` : back}
    <div class="side mapfirst"><div><h1 id="pt">${focus ? "" : "Places"}</h1><div id="pd"><p class="muted">${fmtN(pts.length)} places with coordinates. Larger dots are mentioned more often. Tap a dot or search.</p></div>
      <div class="row" style="margin:12px 0"><label class="sr" for="lq">Find a place</label><input id="lq" type="search" placeholder="e.g. Bethlehem" style="flex:1"></div><div id="ll"></div></div>
      <div class="map"><svg id="map" role="img" aria-label="Map of biblical places"><g id="mv"></g></svg>
      <div class="row" style="margin-top:8px"><button class="btn sm" id="mzi">Zoom in</button><button class="btn sm" id="mzo">Zoom out</button><button class="btn sm" id="mzr">Reset</button><label class="small row" style="gap:6px"><input type="checkbox" id="mall"> Show all places</label></div>
      <p class="faint small">Coordinates come from OpenBible.info’s geocoding, via Theographic (CC BY-SA). Many ancient sites are identified with modern locations only tentatively. The basemap is Natural Earth (modern coastlines and rivers).</p></div></div></div>`;
  const svg = $("#map"), g = $("#mv");
  const [x0, y0, x1, y1] = M.bbox; const k0 = Math.cos((32 * Math.PI) / 180);
  const proj = ([lon, lat]) => [(lon - x0) * k0 * 20, (y1 - lat) * 20];
  const path = (ring) => "M" + ring.map((p) => proj(p).map((v) => v.toFixed(1)).join(",")).join("L");
  const base = `<g>${M.land.map((r) => `<path class="land" d="${path(r)}Z"/>`).join("")}${M.lakes.map((r) => `<path class="lake" d="${path(r)}Z"/>`).join("")}${M.rivers.map((r) => `<path class="river" d="${path(r)}"/>`).join("")}</g>`;
  let view = { x: 0, y: 0, k: 1 }, sel = focus;
  const fit = (lon, lat, z) => { const [px, py] = proj([lon, lat]); const W = svg.clientWidth, H = svg.clientHeight; view.k = z; view.x = W / 2 - px * z; view.y = H / 2 - py * z; };
  const home = () => fit(35.3, 31.9, Math.min(svg.clientWidth, svg.clientHeight) / 130);
  function draw() {
    const all = $("#mall").checked; const k = view.k;
    const show = pts.filter((p) => all || p.n >= 8 || p.id === sel);
    g.setAttribute("transform", `translate(${view.x},${view.y}) scale(${k})`);
    g.innerHTML = base + show.map((p) => { const [x, y] = proj([p.lon, p.lat]); const r = (2 + Math.min(7, Math.sqrt(p.n) / 2.2)) / k; return `<circle class="pt${p.id === sel ? " on" : ""}" cx="${x}" cy="${y}" r="${r}" data-id="${esc(p.id)}" stroke-width="${1 / k}"><title>${esc(p.name)}</title></circle>`; }).join("")
      + labels(show.filter((p) => p.n >= (k > 12 ? 8 : k > 6 ? 40 : 120) || p.id === sel), k);
  }
  function labels(ps, k) {
    // greedy collision avoidance in screen space, most-mentioned first (selected always wins)
    const placed = []; const out = [];
    for (const p of ps.slice().sort((a, b) => (b.id === sel) - (a.id === sel) || b.n - a.n)) {
      const [x, y] = proj([p.lon, p.lat]); const sx = x * k, sy = y * k, w = p.name.length * 6.4 + 8;
      const box = [sx + 5, sy - 8, sx + 5 + w, sy + 6];
      if (placed.some((q) => box[0] < q[2] && box[2] > q[0] && box[1] < q[3] && box[3] > q[1])) continue;
      placed.push(box); out.push(`<text x="${x + 6 / k}" y="${y + 4 / k}" style="font-size:${11 / k}px;stroke-width:${3 / k}px">${esc(p.name)}</text>`);
    }
    return out.join("");
  }
  async function detail(id) {
    const p = await D.placeById(id); if (!p) return; sel = id;
    $("#pt").textContent = p.name;
    $("#pd").innerHTML = `<p>${esc(p.type || "Place")}${p.lat != null ? ` · ${p.lat.toFixed(3)}°N, ${p.lon.toFixed(3)}°E` : " · location unknown"} ${p.prec ? `<span class="tag ${/uncertain|unknown|approx/i.test(p.prec) ? "warn" : "data"}">${esc(p.prec)}</span>` : ""}${p.amb ? ` <span class="tag warn">identification uncertain</span>` : ""}</p>
      ${p.note ? `<p class="small"><span class="lbl">Modern</span> ${esc(p.note)}</p>` : ""}
      ${p.desc ? `<p class="small">${esc(p.desc)}</p><p class="faint small">Easton's Bible Dictionary (1897).</p>` : ""}
      <aside class="ppv" id="ppv" aria-live="polite"></aside>
      <p class="lbl">${p.n} verse${p.n === 1 ? "" : "s"}</p>${refList(p.refs, p.n, 40)}`;
    passagePreview($("#pd"), $("#ppv"), p.refs, String(p.name).replace(/\s*\(.*\)\s*$/, ""), { stay: true });
    if (p.lat != null) fit(p.lon, p.lat, Math.max(view.k, 9));
    draw();
    if (location.hash !== `#place-${toHash(id)}`) history.replaceState(null, "", `#place-${toHash(id)}`);
  }
  let pan = null, moved = false;
  svg.addEventListener("pointerdown", (e) => { pan = { x: e.clientX - view.x, y: e.clientY - view.y }; moved = false; svg.setPointerCapture(e.pointerId); });
  svg.addEventListener("pointermove", (e) => { if (!pan) return; view.x = e.clientX - pan.x; view.y = e.clientY - pan.y; moved = true; draw(); });
  svg.addEventListener("pointerup", (e) => { pan = null; if (!moved) { const c = document.elementFromPoint(e.clientX, e.clientY)?.closest(".pt"); if (c) detail(c.dataset.id); } });
  const zoom = (f, cx = svg.clientWidth / 2, cy = svg.clientHeight / 2) => { view.x = cx - (cx - view.x) * f; view.y = cy - (cy - view.y) * f; view.k *= f; draw(); };
  svg.addEventListener("wheel", (e) => { e.preventDefault(); const r = svg.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.2 : 1 / 1.2, e.clientX - r.left, e.clientY - r.top); }, { passive: false });
  $("#mzi").onclick = () => zoom(1.4); $("#mzo").onclick = () => zoom(1 / 1.4); $("#mzr").onclick = () => { home(); draw(); };
  $("#mall").onchange = draw;
  $("#lq").oninput = debounce(() => {
    const q = $("#lq").value.trim().toLowerCase();
    $("#ll").innerHTML = q ? L.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 30).map((p) => `<div class="res"><a class="r" href="#place-${toHash(p.id)}">${esc(p.name)}</a> <span class="faint small">${p.n} verses${p.lat == null ? " · no coordinates" : ""}</span></div>`).join("") : L.slice(0, 20).map((p) => `<div class="res"><a class="r" href="#place-${toHash(p.id)}">${esc(p.name)}</a> <span class="faint small">${p.n} verses</span></div>`).join("");
  }, 120);
  $("#lq").dispatchEvent(new Event("input"));
  requestAnimationFrame(() => { home(); draw(); if (focus) detail(focus); });
  const ro = new ResizeObserver(() => draw()); ro.observe(svg);
  return { title: focus ? "Place" : "Places", cleanup: () => ro.disconnect() };
}

// ---------------- timeline ----------------
export async function timeline(main) {
  const H = await D.history(); const T = await D.themes();
  const kinds = { event: "Events", ruler: "Rulers & empires", archaeology: "Archaeology", manuscript: "Manuscripts", text: "Texts", culture: "Culture", comp: "Composition of books" };
  const comp = D.books().map((b) => ({ s: T.chrono[b.id], e: T.chrono[b.id], title: `${b.name} written`, kind: "comp", status: b.status === "debated" ? "debated" : "approximate", note: `${b.composed}. ${b.author}`, refs: [`${b.id}.1.1`] }));
  const all = [...H.timeline, ...comp];
  const st = { kinds: new Set(["event", "ruler", "archaeology", "manuscript", "text", "culture"]), status: "" };
  main.innerHTML = `<div class="wrap">${back}
    <div class="hero"><div><h1>Timeline</h1><p>When things happened and when texts were written are different questions. Event dates and composition dates are shown separately, each with its level of certainty.</p></div>
    <div class="small"><p><span class="st-established">● established</span>: dated by several independent sources<br><span class="st-approximate">● approximate</span>: a range most scholars accept<br><span class="st-traditional">● traditional</span>: from the Bible’s own chronology or from tradition, with no independent confirmation<br><span class="st-debated">● debated</span>: scholars disagree widely</p></div></div>
    <div class="row" id="tk" style="margin-bottom:10px">${Object.entries(kinds).map(([k, v]) => `<button class="btn sm" data-k="${k}" aria-pressed="${st.kinds.has(k)}">${v}</button>`).join("")}
      <label class="sr" for="ts">Certainty</label><select id="ts"><option value="">Any certainty</option><option>established</option><option>approximate</option><option>traditional</option><option>debated</option></select></div>
    <div id="ov" class="scroll"></div>
    <div id="tl" class="tl"></div>
    <p class="faint small">Editorial timeline drafted with AI assistance (awaiting review); key sources are named on each entry. Composition dates come from the book metadata and are approximate midpoints of debated ranges.</p></div>`;
  const draw = () => {
    const rows = all.filter((e) => st.kinds.has(e.kind) && (!st.status || e.status === st.status)).sort((a, b) => a.s - b.s);
    const lo = -2100, hi = 1100; const X = (y) => ((Math.max(lo, Math.min(hi, y)) - lo) / (hi - lo)) * 100;
    const lanes = Object.keys(kinds).filter((k) => st.kinds.has(k));
    $("#ov").innerHTML = `<div style="min-width:640px">${lanes.map((k) => `<div class="tlband"><span>${kinds[k]}</span><div class="lane">${rows.filter((e) => e.kind === k).map((e) => `<i class="${e.status}" style="left:${X(e.s)}%;width:max(4px,${X(e.e) - X(e.s)}%)" title="${esc(e.title)} (${esc(rng(e))})"></i>`).join("")}</div></div>`).join("")}
      <div class="tlband"><span></span><div style="position:relative;height:16px;font-size:11.5px;color:var(--faint)">${[-2000, -1500, -1000, -500, 1, 500, 1000].map((y) => `<span style="position:absolute;left:${X(y)}%;transform:translateX(-50%)">${y === 1 ? "1 CE" : yr(y)}</span>`).join("")}</div></div></div>`;
    $("#tl").innerHTML = rows.map((e) => `<div class="tlrow"><div class="yr">${esc(rng(e))}</div><div><div class="ti">${esc(e.title)}</div><div class="meta"><span class="st-${e.status}">● ${esc(e.status)}</span><span>${esc(kinds[e.kind] || e.kind)}</span></div>
      <div class="small muted">${esc(e.note)}</div>${e.refs.length ? `<div class="row" style="margin-top:4px">${e.refs.map((k) => `<a class="chip" href="${D.hashOf(k)}">${esc(e.kind === "comp" ? "Open book" : D.fmt(k, true))}</a>`).join("")}</div>` : ""}${e.src ? `<div class="faint small">Source: ${esc(e.src)}</div>` : ""}</div></div>`).join("");
  };
  const rng = (e) => (e.kind === "comp" ? "c. " : e.status === "established" ? "" : "c. ") + (e.s === e.e ? yr(e.s) : `${yr(e.s).replace(/ (BCE|CE)$/, (m) => (e.s < 0) === (e.e < 0) ? "" : m)}–${yr(e.e)}`);
  $("#tk").onclick = (e) => { const b = e.target.closest("[data-k]"); if (!b) return; st.kinds.has(b.dataset.k) ? st.kinds.delete(b.dataset.k) : st.kinds.add(b.dataset.k); b.setAttribute("aria-pressed", st.kinds.has(b.dataset.k)); draw(); };
  $("#ts").onchange = (e) => { st.status = e.target.value; draw(); };
  draw();
  return { title: "Timeline" };
}

// ---------------- languages ----------------
export async function languages(main) {
  main.innerHTML = `<div class="wrap">${back}
    <div class="hero"><div><h1>Hebrew, Aramaic &amp; Greek</h1><p>The Old Testament was written mostly in Hebrew, with parts of Daniel and Ezra in Aramaic; the New Testament in Koine Greek. Search the lexicon by English meaning, transliteration, original spelling or Strong's number.</p></div>
    <div class="note">An English gloss is a starting point. Words have a range of meanings that depends on context, and translators make choices. Lexicon entries here are brief; consult full lexicons (BDB, HALOT, BDAG) for serious study.</div></div>
    <div class="row" style="margin-bottom:12px"><label class="sr" for="wq">Search the lexicon</label><input id="wq" type="search" placeholder="love, shalom, logos, H7965, ἀγάπη" style="min-height:48px"><div class="seg" role="group" aria-label="Language"><button data-l="" aria-pressed="true">Both</button><button data-l="H">Hebrew/Aramaic</button><button data-l="G">Greek</button></div></div>
    <div id="wl"><p class="muted">Loading lexicons…</p></div>
    <p class="faint small">STEPBible Translators Brief Lexicons TBESH and TBESG (CC BY, Tyndale House), drawing on Brown-Driver-Briggs, Abbott-Smith and Strong.</p></div>`;
  const [Hx, Gx] = await Promise.all([D.lex("H"), D.lex("G")]);
  let lang = "";
  const strip = (s) => (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7]/g, "").replace(/[.'ʼ’]/g, "");
  const draw = () => {
    const q = strip($("#wq").value.trim());
    const srcs = lang === "H" ? [Hx] : lang === "G" ? [Gx] : [Hx, Gx];
    const out = [];
    if (!q) {
      for (const id of ["H0430G", "H3068G", "H1285", "H2617", "H7965", "H7307G", "H6666", "G0026", "G3056", "G4102", "G5485", "G1515", "G4151G", "G1343"]) { const e = (id[0] === "H" ? Hx : Gx)[id]; if (e) out.push([id, e]); }
    } else for (const L of srcs) for (const [id, e] of Object.entries(L)) {
      if (id.toLowerCase() === q || id.toLowerCase().replace(/^([hg])0+/, "$1") === q || strip(e[3]).split(/[ ,:/;]+/).includes(q) || strip(e[1]) === q || strip(e[0]) === q) out.push([id, e]);
      if (out.length > 60) break;
    }
    $("#wl").innerHTML = out.length ? `<div class="cols">${out.map(([id, e]) => `<div class="res"><a class="r" href="#word-${esc(id)}"><span lang="${id[0] === "H" ? "he" : "grc"}" style="font-size:20px">${esc(e[0])}</span></a> <em>${esc(e[1])}</em> — ${esc(e[3])} <span class="faint small">${esc(id)} · ${esc(e[2])}</span></div>`).join("")}</div>` : `<p class="muted">No entries found.</p>`;
  };
  $("#wq").oninput = debounce(draw, 200);
  $$("[data-l]").forEach((b) => b.onclick = () => { lang = b.dataset.l; $$("[data-l]").forEach((x) => x.setAttribute("aria-pressed", x === b)); draw(); });
  draw();
  return { title: "Original languages" };
}
export async function word(main, [id]) {
  const e = await D.lexEntry(id); const c = await D.conc(id);
  if (!e) { main.innerHTML = `<div class="wrap"><p><a href="#languages">‹ Languages</a></p><p>No lexicon entry for ${esc(id)}.</p></div>`; return; }
  const heb = id[0] === "H";
  const gl = c ? Object.entries(c.t).filter(([x]) => !/^(my|his|her|your|their|our|its|the|a|of|and|to|in)$/.test(x)) : [];
  const mx = Math.max(...gl.map((g) => g[1]), 1);
  main.innerHTML = `<div class="wrap"><p><a href="#languages">‹ Languages</a></p>
    <div class="hero"><div><p class="lbl">${heb ? "Hebrew / Aramaic" : "Koine Greek"} · ${esc(id)}</p><h1 lang="${heb ? "he" : "grc"}" style="font-size:56px">${esc(e[0])}</h1>
      <p><em>${esc(e[1])}</em> — <strong>${esc(e[3])}</strong> <span class="faint">${esc(decode(e[2].replace(/^[HG]:/, heb ? "H" : ""), id) || e[2])}</span></p></div>
      <div>${c ? `<p style="font:500 36px var(--serif);margin:0;color:var(--goldtx)">${fmtN(c.n)}</p><p class="muted">occurrences in ${fmtN(c.r.length)} verses</p>` : `<p class="muted">No occurrences recorded.</p>`}
      <a class="btn sm" href="#trace">Trace a concept →</a></div></div>
    <div class="two"><div><h2>Meaning</h2><p>${esc(e[4] || "—")}</p><p class="faint small">STEPBible ${heb ? "TBESH" : "TBESG"} (CC BY). For pronunciation, follow the transliteration; ${heb ? "capitals in the interlinear mark stress" : "Koine pronunciation differs from both classical and modern Greek"}.</p>
      ${gl.length ? `<h2>How it is translated</h2><p class="small muted">English glosses from STEPBible’s tagged text. They show the range of meaning; they are not any one Bible’s translation.</p>${gl.map(([g, n]) => `<div class="distrow"><span>${esc(g)}</span><span class="bar"><i style="width:${(n / mx) * 100}%"></i></span><span class="faint">${n}</span></div>`).join("")}` : ""}</div>
      <div><h2>Where it occurs</h2>${c ? distBars(c.r) : ""}</div></div>
    ${c ? `<h2 style="margin-top:24px">Occurrences</h2><div id="occ"><p class="muted">Loading verses…</p></div>` : ""}</div>`;
  if (c) {
    const all = await D.allVerses();
    const shown = c.r.slice(0, 150);
    $("#occ").innerHTML = shown.map((k) => `<div class="res"><a class="r" href="${D.hashOf(k)}">${esc(D.fmt(k))}</a><div class="t">${esc(all.map.get(k) || "")}</div></div>`).join("") + (c.r.length > 150 ? `<p class="muted">Showing 150 of ${fmtN(c.r.length)} verses.</p>` : "");
  }
  return { title: e[1] };
}

// ---------------- manuscripts ----------------
export async function manuscripts(main) {
  const H = await D.history();
  main.innerHTML = `<div class="wrap">${back}
    <div class="hero"><div><h1>Manuscripts &amp; textual history</h1><p>No original manuscript of any biblical book survives. Our Bibles rest on copies, translations and quotations, compared by textual critics. This section separates the physical evidence from later theological interpretation.</p></div>
    <p class="small muted">Editorial summaries drafted with AI assistance and awaiting scholarly review. For depth, see E. Tov, <em>Textual Criticism of the Hebrew Bible</em>, and B. M. Metzger &amp; B. D. Ehrman, <em>The Text of the New Testament</em>.</p></div>
    <div class="cols">${H.manuscripts.map((m) => `<article style="margin-bottom:26px"><h2>${esc(m.name)}</h2>${m.date ? `<p class="lbl">${esc(m.date)}</p>` : ""}
      <p>${esc(m.what)}</p><p><strong>Why it matters.</strong> ${esc(m.why)}</p>${m.evidence ? `<p class="small"><span class="lbl">Evidence</span> ${esc(m.evidence)}</p>` : ""}${m.interp ? `<p class="small"><span class="lbl">Interpretation</span> ${esc(m.interp)}</p>` : ""}
      <div class="row">${m.refs.map((k) => `<a class="chip" href="${D.hashOf(k)}">${esc(D.fmt(k, true))}</a>`).join("")}</div></article>`).join("")}</div>
    <hr><h2>Notable textual variants</h2><p class="muted small">Each appears in the study panel for its passage.</p>
    <ul class="list">${H.variants.map((v) => `<li><a href="${D.hashOf(v.ref)}"><strong>${esc(D.fmt(v.ref))}${v.end !== v.ref ? "–" + esc(D.fmt(v.end).split(" ").pop()) : ""}</strong></a> — ${esc(v.title)}<p class="small muted" style="margin:4px 0 0">${esc(v.note)}</p><p class="faint small">${esc(v.src)}</p></li>`).join("")}</ul></div>`;
  return { title: "Manuscripts" };
}

// ---------------- canon ----------------
export async function canon(main) {
  const cs = D.META.canons; const cur = S.pref("canon", "protestant");
  const ids = D.books().map((b) => b.id);
  const ABBR = { protestant: "Prot.", catholic: "Cath.", orthodox: "Orth.", tanakh: "Tanakh" };
  const pos = (c, id) => c.order.indexOf(id);
  main.innerHTML = `<div class="wrap">${back}
    <div class="hero"><div><h1>Canons &amp; traditions</h1><p>Jewish, Protestant, Catholic and Orthodox communities do not use the same collection of books, or the same order. Choose a profile to change the reader's book list; books outside it remain available.</p></div>
    <div class="row">${cs.map((c) => `<button class="btn ${c.id === cur ? "primary" : ""}" data-c="${c.id}">${esc(c.name)}</button>`).join("")}</div></div>
    <div class="two">${cs.map((c) => `<div><h2>${esc(c.name)}</h2><p class="lbl">${esc(c.tradition)}</p><p class="small">${esc(c.desc)}</p></div>`).join("")}</div>
    <h2 style="margin-top:24px">Book by book</h2><p class="small muted">Numbers show each book's position in that tradition's order (as represented in this app). “—” means not included.</p>
    <div class="scroll"><table class="cmat"><thead><tr><th>Book</th>${cs.map((c) => `<th title="${esc(c.name)}"><span class="full">${esc(c.name)}</span><span class="abbr">${esc(ABBR[c.id] || c.name.slice(0, 4))}</span></th>`).join("")}</tr></thead><tbody>
    ${[["OT", "Old Testament / Hebrew Bible"], ["DC", "Deuterocanonical books"], ["NT", "New Testament"]].map(([g, gn]) => `<tr class="cgrp"><td colspan="${cs.length + 1}">${gn}</td></tr>` + ids.filter((id) => D.BOOK[id].coll === g).map((id) => { const b = D.BOOK[id]; const notes = cs.map((c) => c.notes?.[id]).filter(Boolean); return `<tr><td><a href="#read-${id}-1">${esc(b.name)}</a>${notes.length ? `<span class="nt">${esc(notes.join(" "))}</span>` : ""}</td>${cs.map((c) => { const p = pos(c, id); return p >= 0 ? `<td class="in" title="Position ${p + 1} in the ${esc(c.name)} order">${p + 1}</td>` : `<td class="out" title="Not in the ${esc(c.name)} canon">—</td>`; }).join("")}</tr>`; }).join("")).join("")}
    </tbody></table></div>
    <p class="faint small" style="margin-top:10px">Simplified overview. Ethiopian Orthodox, Syriac and other traditions have further books (e.g. 1 Enoch and Jubilees in the Ethiopian canon) not included in this app’s text.</p></div>`;
  main.querySelector(".hero .row").onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; S.setPref("canon", b.dataset.c); import("./main.js").then((m) => { document.getElementById("trBadge").textContent = `${D.META.translation.id} · ${m.canon().name}`; }); canon(main); };
  return { title: "Canons" };
}
