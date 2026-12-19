import * as D from "./data.js";
import * as S from "./store.js";
import * as AI from "./ai.js";
import { $, $$, esc, modal, toast, getTheme, setTheme } from "./util.js";
import { canon, canonOrder, applyPrefs } from "./main.js";
import { openStudy, closeStudy } from "./study.js";

const COLL = { OT: "Old Testament", NT: "New Testament", DC: "Deuterocanonical books" };

export async function reader(main, args) {
  let [b, c, v, v2] = args;
  if (!b || !D.BOOK[b]) { const last = S.pref("last"); b = last?.b || canonOrder()[0]; c = last?.c || 1; }
  c = Math.min(Math.max(+c || 1, 1), D.chapters(b));
  v = +v || 0; v2 = +v2 || 0;
  const st = { b, c, sel: v ? [v, v2 || v] : null, mode: S.pref("mode", "text") };
  const book = D.BOOK[b];
  main.innerHTML = `<div class="reader" id="rd">
    <div class="rcol">
      <div class="rbar">
        <button class="where" id="pick" aria-haspopup="dialog" title="Choose book and chapter">${esc(D.fmt({ b: book.id, c }))} <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg></button>
        <div class="seg" role="group" aria-label="Reading mode">
          <button data-mode="text" title="The Bible text, unchanged">Text</button>
          <button data-mode="plain" title="AI explanation in plain English">Plain English</button>
          <button data-mode="tldr" title="AI summary">TL;DR</button>
        </div>
        <span class="sp"></span>
        <span class="tools row" style="gap:4px">
          <a class="btn ghost icon" id="prev" aria-label="Previous chapter" title="Previous chapter (←)">‹</a>
          <a class="btn ghost icon" id="next" aria-label="Next chapter" title="Next chapter (→)">›</a>
          <button class="btn ghost icon" id="set" aria-label="Reading settings" title="Reading settings">Aa</button>
        </span>
        <button class="btn ghost icon" id="zen" aria-label="Distraction-free mode" title="Distraction-free mode" aria-pressed="false">⤢</button>
      </div>
      <article class="page" id="page" aria-live="polite"></article>
    </div>
    <aside class="panel" id="panel" hidden aria-label="Study panel"></aside>
  </div>`;
  const page = $("#page");
  const order = canonOrder();
  const nav = (dir) => { const n = D.nextChapter(st.b, st.c, dir, order.includes(st.b) ? order : null); return n ? `#read-${n.b}-${n.c}` : null; };
  const pv = nav(-1), nx = nav(1);
  const P = $("#prev"), N = $("#next");
  if (pv) P.href = pv; else P.setAttribute("aria-disabled", "true");
  if (nx) N.href = nx; else N.setAttribute("aria-disabled", "true");
  $("#pick").onclick = () => bookPicker(st.b, st.c);
  $("#set").onclick = settings;
  $("#zen").onclick = (e) => { const on = document.body.classList.toggle("zen"); e.currentTarget.setAttribute("aria-pressed", on); if (on) toast("Distraction-free mode. Press Esc to exit."); };
  for (const btn of $$("[data-mode]")) btn.onclick = () => { st.mode = btn.dataset.mode; S.setPref("mode", st.mode); paint(); };

  const [txt] = await Promise.all([D.bookText(b)]);
  const blocks = txt.ch[c - 1] || [];
  S.visit(b, c);

  function paint() {
    for (const btn of $$("[data-mode]")) btn.setAttribute("aria-pressed", btn.dataset.mode === st.mode);
    const read = !!S.readMap()[b + "." + c];
    const inCanon = order.includes(b);
    const head = `<header>
      <div class="chn">${esc(COLL[book.coll])}${inCanon ? "" : ` · <span class="tag warn" title="This book is not part of the ${esc(canon().name)} canon">Outside ${esc(canon().name)} canon</span>`}</div>
      <h1>${esc(book.id === "PSA" ? "Psalm" : book.name)} <span class="faint" style="font-weight:400">${c}</span></h1>
      <div class="bookline">${esc(book.genre)} · <span title="Date of composition">Written: ${esc(book.composed.replace(/^Composed /, ""))}</span> <span class="tag ${book.status === "debated" ? "warn" : "data"}">${esc(book.status)}</span> · <span title="Translation">${esc(D.META.translation.name)}</span></div>
    </header>`;
    let body = "";
    if (st.mode === "text") body = `<div class="scripture ${S.pref("nums", true) ? "" : "nonum"}" id="scr">${renderBlocks(blocks)}</div>`;
    else body = `<div id="expl"><p class="muted">Loading explanation…</p></div>`;
    page.innerHTML = head + body + `
      <div class="chapnav">${pv ? `<a href="${pv}">‹ ${esc(label(pv))}</a>` : "<span></span>"}
        <button class="btn sm" id="markread" aria-pressed="${read}">${read ? "✓ Read" : "Mark chapter read"}</button>
        ${nx ? `<a href="${nx}">${esc(label(nx))} ›</a>` : "<span></span>"}</div>
      <p class="faint small">${esc(D.META.translation.name)} (${esc(D.META.translation.license)}). ${esc(D.META.translation.note)}</p>`;
    $("#markread").onclick = () => { const on = !S.readMap()[b + "." + c]; S.markRead(b, c, on); paint(); };
    if (st.mode === "text") { wireVerses(); markSel(); }
    else explanation();
  }
  function label(h) { const [, bb, cc] = h.split("-"); return `${D.BOOK[bb].short} ${cc}`; }

  function renderBlocks(bl) {
    const hl = {}, bm = {}, nt = {};
    for (const x of S.list("highlight")) if (x.ref.startsWith(b + "." + c + ".")) hl[x.ref.split(".")[2]] = x.color;
    for (const x of S.list("bookmark")) if (x.ref.startsWith(b + "." + c + ".")) bm[x.ref.split(".")[2]] = 1;
    for (const x of S.list("note")) if (x.ref?.startsWith(b + "." + c + ".")) nt[x.ref.split(".")[2]] = 1;
    let cur = 0, out = "", fnN = 0;
    for (const blk of bl) {
      const kind = blk[0];
      if (kind === "b") { out += `<div class="gap"></div>`; continue; }
      if (kind === "d" || kind === "ms") { out += `<div class="${kind}">${blk.slice(1).filter((x) => typeof x === "string").map(esc).join("")}</div>`; continue; }
      const tag = kind === "p" ? "p" : "div";
      let inner = "", open = false;
      const openV = (n, first) => `<span class="v${hl[n] ? " hl-" + hl[n] : ""}" data-v="${n}"${first ? ` tabindex="0" role="button" aria-label="Verse ${n}"` : ""}>`;
      for (let i = 1; i < blk.length; i++) {
        const it = blk[i];
        if (typeof it === "number") {
          if (open) inner += "</span>";
          cur = it; inner += openV(cur, true) + `<sup class="vn">${cur}</sup>` + (bm[cur] ? `<span class="mk" title="Bookmarked">◆</span>` : "") + (nt[cur] ? `<span class="mk" title="Has a note">✎</span>` : "");
          open = true;
        } else if (typeof it === "string") {
          if (!open && cur) { inner += openV(cur, false); open = true; }
          inner += esc(it);
        } else if (it && it.f) {
          fnN++; inner += `<button class="fn" data-fn="${esc(it.f)}" aria-label="Translator's note">${fnN}</button>`;
        }
      }
      if (open) inner += "</span>";
      out += `<${tag} class="${kind}">${inner}</${tag}>`;
    }
    return out;
  }
  function wireVerses() {
    const scr = $("#scr");
    scr.addEventListener("click", (e) => {
      const fn = e.target.closest(".fn");
      if (fn) { e.stopPropagation(); modal("Translator's note", `<p>${esc(fn.dataset.fn)}</p><p class="faint small">Footnote from the ${esc(D.META.translation.name)}.</p>`); return; }
      const el = e.target.closest(".v"); if (!el) return;
      select(+el.dataset.v, e.shiftKey);
    });
    scr.addEventListener("keydown", (e) => {
      const el = e.target.closest(".v"); if (!el) return;
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); select(+el.dataset.v, e.shiftKey); }
    });
  }
  function select(n, extend) {
    if (extend && st.sel) st.sel = [Math.min(st.sel[0], n), Math.max(st.sel[1], n)];
    else st.sel = [n, n];
    const h = `#read-${b}-${c}-${st.sel[0]}${st.sel[1] !== st.sel[0] ? "-" + st.sel[1] : ""}`;
    history.replaceState(null, "", h);
    markSel(); study();
  }
  function markSel() {
    for (const el of $$("#scr .v")) {
      const n = +el.dataset.v;
      el.classList.toggle("sel", !!st.sel && n >= st.sel[0] && n <= st.sel[1]);
    }
  }
  function study() {
    if (!st.sel) { closeStudy(); return; }
    const panel = $("#panel"); $("#rd").classList.add("withpanel");
    openStudy(panel, { b, c, v: st.sel[0], v2: st.sel[1] !== st.sel[0] ? st.sel[1] : 0 }, {
      onClose: () => { st.sel = null; markSel(); $("#rd").classList.remove("withpanel"); history.replaceState(null, "", `#read-${b}-${c}`); },
      onChange: () => { if (st.mode === "text") { const y = scrollY; $("#scr").innerHTML = renderBlocks(blocks); markSel(); scrollTo(0, y); } },
    });
  }

  async function explanation() {
    const box = $("#expl");
    let ex = null;
    try { ex = await AI.explainChapter(b, c); } catch (e) { box.innerHTML = `<p class="muted">${esc(e.message)}</p>`; return; }
    const s = await AI.sampler();
    if (!ex) {
      box.innerHTML = `<div class="aibox">
        <p><strong>${st.mode === "tldr" ? "TL;DR" : "Plain English"}</strong> ${AI.aiLabel()}</p>
        <p class="muted">These explanations are written by AI when you ask for them. They explain the passage; they are not a translation and don’t replace the text.</p>
        ${s ? `<button class="btn primary" id="gen">Explain ${esc(D.fmt({ b: book.id, c }))}</button>`
            : `<p class="note">AI explanations work when the app is opened on claude.ai. Sample explanations are included for <a href="#read-GEN-1">Genesis 1</a>, <a href="#read-PSA-23">Psalm 23</a> and <a href="#read-JHN-1">John 1</a>.</p>`}
      </div>`;
      $("#gen")?.addEventListener("click", async (e) => {
        e.target.disabled = true; e.target.textContent = "Writing explanation…";
        try { await AI.explainChapter(b, c, { force: true }); explanation(); }
        catch (err) { e.target.disabled = false; e.target.textContent = "Try again"; toast(err.message || "AI request failed"); }
      });
      return;
    }
    const lab = ex.pre ? AI.aiLabel("Pre-generated sample · awaiting editorial review") : AI.aiLabel("Generated by Claude for this chapter");
    if (st.mode === "tldr") {
      box.innerHTML = `<div class="aibox"><p class="lbl">TL;DR: a summary, not a translation</p><div class="tldr" id="tl"></div><p class="small">${lab}</p>
        <div class="row"><button class="btn sm" data-mode2="plain">Read the Plain English</button><button class="btn sm" data-mode2="text">Back to the text</button></div></div>`;
      $("#tl").textContent = ex.tldr;
    } else {
      box.innerHTML = `<div class="aibox"><p class="lbl">TL;DR</p><div class="tldr" id="tl"></div><p class="small">${lab}</p></div>
        <div class="plain" id="pl"></div>
        <div class="row">${s ? `<button class="btn sm" id="regen">Regenerate</button>` : ""}<button class="btn sm" data-mode2="text">Back to the text</button></div>`;
      $("#tl").textContent = ex.tldr;
      const pl = $("#pl");
      for (const [a, z, t] of ex.sections) {
        const sec = document.createElement("div"); sec.className = "sec";
        sec.innerHTML = `<h4><a href="#read-${b}-${c}-${a}">Verses ${a}${z && z !== a ? "–" + z : ""}</a></h4><p></p>`;
        sec.querySelector("p").textContent = t; pl.append(sec);
      }
      $("#regen")?.addEventListener("click", async (e) => { e.target.disabled = true; e.target.textContent = "Rewriting…"; try { await AI.explainChapter(b, c, { force: true }); explanation(); } catch (err) { toast(err.message); e.target.disabled = false; } });
    }
    for (const btn of $$("[data-mode2]")) btn.onclick = () => { st.mode = btn.dataset.mode2; S.setPref("mode", st.mode); paint(); };
  }

  paint();
  if (st.sel) { st.mode !== "text" && (st.mode = "text", paint()); setTimeout(() => { $(`#scr .v[data-v="${st.sel[0]}"]`)?.scrollIntoView({ block: "center" }); study(); }, 30); }
  // auto mark read when the end of the chapter has been visible a while
  let t = null;
  const io = new IntersectionObserver((ents) => { for (const e of ents) { clearTimeout(t); if (e.isIntersecting && st.mode === "text") t = setTimeout(() => { if (!S.readMap()[b + "." + c]) { S.markRead(b, c, true); const m = $("#markread"); if (m) { m.textContent = "✓ Read"; m.setAttribute("aria-pressed", "true"); } } }, 2500); } });
  const obs = () => { const n = $(".chapnav"); if (n) io.observe(n); };
  obs();
  const key = (e) => {
    if (e.target.closest("input,textarea,select") || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === "Escape") { if (document.body.classList.contains("zen")) { document.body.classList.remove("zen"); $("#zen")?.setAttribute("aria-pressed", "false"); } else if (st.sel) closeStudy(true); }
    if (!$("#modal").hidden) return;
    if (e.key === "ArrowLeft" && pv) location.hash = pv; if (e.key === "ArrowRight" && nx) location.hash = nx;
  };
  addEventListener("keydown", key);
  return {
    title: D.fmt({ b: book.id, c }),
    keepScroll: !!st.sel,
    update(a) { // same chapter, different verse: just select
      if (a[0] !== b || +a[1] !== c) return false;
      if (a[2]) { st.mode = "text"; if (!$("#scr")) paint(); st.sel = [+a[2], +(a[3] || a[2])]; markSel(); $(`#scr .v[data-v="${st.sel[0]}"]`)?.scrollIntoView({ block: "center", behavior: "smooth" }); study(); }
      return true;
    },
    cleanup() { removeEventListener("keydown", key); io.disconnect(); document.body.classList.remove("zen"); closeStudy(); },
  };
}

export function bookPicker(cb, cc) {
  const cn = canon(); const order = cn.order; const read = S.readMap();
  const prog = (id) => { const n = D.chapters(id); let r = 0; for (let i = 1; i <= n; i++) if (read[id + "." + i]) r++; return n ? r / n : 0; };
  const btn = (id) => { const bk = D.BOOK[id]; return `<button data-b="${id}" ${id === cb ? 'aria-current="true"' : ""}>${esc(bk.name)}<span class="p"><i style="width:${Math.round(prog(id) * 100)}%"></i></span></button>`; };
  let groups;
  if (cn.sections) groups = cn.sections.map(([n, a, z]) => [n, order.slice(a, z)]);
  else {
    const ot = order.filter((id) => D.BOOK[id].coll !== "NT"), nt = order.filter((id) => D.BOOK[id].coll === "NT");
    groups = [["Old Testament" + (cn.id === "protestant" ? "" : " (including deuterocanonical books)"), ot], ["New Testament", nt]];
  }
  const outside = D.books().map((x) => x.id).filter((id) => !order.includes(id));
  const body = modal("Choose a book", `
    <div class="row" style="margin-bottom:8px"><input type="search" id="bf" placeholder="Filter books" style="flex:1"><button class="badge" id="cn">${esc(cn.name)} canon</button></div>
    <div id="bl">${groups.map(([n, ids]) => `<div class="grp">${esc(n)}</div><div class="bookgrid">${ids.map(btn).join("")}</div>`).join("")}
    ${outside.length ? `<details class="outside"><summary>Not in the ${esc(cn.name)} canon (${outside.length})</summary><div class="bookgrid">${outside.map(btn).join("")}</div></details>` : ""}</div>
    <div id="cl" hidden></div>`, { wide: true });
  body.querySelector("#cn").onclick = () => import("./main.js").then((m) => m.chooseCanon());
  body.querySelector("#bf").oninput = (e) => {
    const q = e.target.value.toLowerCase();
    for (const b of body.querySelectorAll("[data-b]")) b.hidden = q && !D.BOOK[b.dataset.b].name.toLowerCase().includes(q) && !D.BOOK[b.dataset.b].abbrs.some((a) => a.startsWith(q));
    if (q) body.querySelectorAll("details").forEach((d) => (d.open = true));
  };
  body.querySelector("#bf").onkeydown = (e) => { if (e.key === "Enter") { const f = [...body.querySelectorAll("[data-b]")].find((b) => !b.hidden); f?.click(); } };
  body.addEventListener("click", (e) => {
    const bb = e.target.closest("[data-b]");
    if (bb) {
      const id = bb.dataset.b, n = D.chapters(id);
      if (n === 1) { location.hash = `read-${id}-1`; return; }
      const cl = body.querySelector("#cl"); body.querySelector("#bl").hidden = true; cl.hidden = false;
      body.closest(".dlg").querySelector("h2").textContent = D.BOOK[id].name;
      cl.innerHTML = `<p class="small muted">${esc(D.BOOK[id].summary)}</p><div class="chgrid">${Array.from({ length: n }, (_, i) => `<button data-c="${i + 1}" class="${read[id + "." + (i + 1)] ? "read" : ""}" ${id === cb && i + 1 === cc ? 'aria-current="true"' : ""} aria-label="Chapter ${i + 1}">${i + 1}</button>`).join("")}</div>
        <p style="margin-top:14px"><button class="btn sm" id="back">‹ All books</button></p>`;
      cl.querySelector("#back").onclick = () => { cl.hidden = true; body.querySelector("#bl").hidden = false; body.closest(".dlg").querySelector("h2").textContent = "Choose a book"; };
      cl.onclick = (ev) => { const c = ev.target.closest("[data-c]"); if (c) location.hash = `read-${id}-${c.dataset.c}`; };
      cl.querySelector("[data-c]").focus();
    }
  });
}

export function settings() {
  const b = modal("Reading settings", `<div class="settings">
    <label>Text size <input type="range" id="fs" min="15" max="30" step="1" value="${S.pref("fs", 20)}"></label>
    <label>Line spacing <input type="range" id="lh" min="1.35" max="2.2" step="0.05" value="${S.pref("lh", 1.75)}"></label>
    <label>Reading width <input type="range" id="w" min="24" max="52" step="1" value="${S.pref("w", 36)}"></label>
    <label>Verse numbers <input type="checkbox" id="nums" ${S.pref("nums", true) ? "checked" : ""} style="width:22px;height:22px;accent-color:var(--gold)"></label>
    <label>Theme <span class="seg" id="th"><button data-t="auto">Auto</button><button data-t="light">Light</button><button data-t="dark">Dark</button></span></label>
    <p class="scripture" style="margin-top:16px;max-width:var(--measure)"><sup class="vn">1</sup>In the beginning, God created the heavens and the earth.</p></div>`);
  const upd = () => { for (const x of b.querySelectorAll("[data-t]")) x.setAttribute("aria-pressed", x.dataset.t === getTheme()); };
  upd();
  b.querySelector("#fs").oninput = (e) => S.setPref("fs", +e.target.value);
  b.querySelector("#lh").oninput = (e) => S.setPref("lh", +e.target.value);
  b.querySelector("#w").oninput = (e) => S.setPref("w", +e.target.value);
  b.querySelector("#nums").onchange = (e) => { S.setPref("nums", e.target.checked); $("#scr")?.classList.toggle("nonum", !e.target.checked); };
  b.querySelector("#th").onclick = (e) => { const t = e.target.closest("[data-t]"); if (t) { setTheme(t.dataset.t); upd(); } };
  applyPrefs();
}
