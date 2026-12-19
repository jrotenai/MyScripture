import * as D from "./data.js";
import * as S from "./store.js";
import * as AI from "./ai.js";
import { canonOrder } from "./main.js";
import { $, $$, esc, fmtN, toast, copyText, modal, closeModal } from "./util.js";

const TABS = [["bookmarks", "Bookmarks"], ["highlights", "Highlights"], ["notes", "Notes"], ["collections", "Collections"], ["saved", "Saved research"], ["plans", "Reading plans"], ["progress", "Progress"], ["history", "History"]];
const when = (t) => t ? new Date(t).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";
const byRef = (a, b) => D.cmpKey(a.ref.split("-")[0], b.ref.split("-")[0]);

const PRESETS = [
  { id: "bible-year", name: "The Bible in a year", desc: "Every chapter of the 66-book core in canonical order.", books: () => D.META.canons.find((c) => c.id === "protestant").order, days: 365 },
  { id: "nt-90", name: "New Testament in 90 days", desc: "Matthew to Revelation, about three chapters a day.", books: () => D.books().filter((b) => b.coll === "NT").map((b) => b.id), days: 90 },
  { id: "gospels-30", name: "The four Gospels in 30 days", desc: "Matthew, Mark, Luke and John.", books: () => ["MAT", "MRK", "LUK", "JHN"], days: 30 },
  { id: "torah-50", name: "Torah in 50 days", desc: "Genesis to Deuteronomy.", books: () => ["GEN", "EXO", "LEV", "NUM", "DEU"], days: 50 },
  { id: "wisdom-60", name: "Psalms and wisdom in 60 days", desc: "Job, Psalms, Proverbs, Ecclesiastes, Song of Songs.", books: () => ["JOB", "PSA", "PRO", "ECC", "SNG"], days: 60 },
  { id: "dc-40", name: "The deuterocanonical books in 40 days", desc: "Tobit to 4 Maccabees, for readers exploring Catholic and Orthodox Bibles.", books: () => D.books().filter((b) => b.coll === "DC").map((b) => b.id), days: 40 },
];
const chaptersOf = (ids) => ids.flatMap((b) => Array.from({ length: D.chapters(b) }, (_, i) => `${b}.${i + 1}`));
export function planDays(p) {
  const per = p.chapters.length / p.days; const days = [];
  for (let d = 0; d < p.days; d++) days.push(p.chapters.slice(Math.round(d * per), Math.round((d + 1) * per)));
  return days.filter((x) => x.length);
}
const chLabel = (k) => { const [b, c] = k.split("."); return `${D.BOOK[b].short || D.BOOK[b].name} ${c}`; };
export function rangeLabel(chs) {
  if (!chs.length) return "";
  const a = chs[0].split("."), z = chs[chs.length - 1].split(".");
  if (chs.length === 1) return chLabel(chs[0]);
  return a[0] === z[0] ? `${D.BOOK[a[0]].short || D.BOOK[a[0]].name} ${a[1]}–${z[1]}` : `${chLabel(chs[0])} – ${chLabel(chs[chs.length - 1])}`;
}

export async function library(main, args) {
  let tab = args?.[0] && TABS.some((t) => t[0] === args[0]) ? args[0] : "bookmarks";
  main.innerHTML = `<div class="wrap">
    <div class="hero"><div><h1>Library</h1><p>${esc(S.currentProfile()?.name ? S.currentProfile().name + "’s" : "Your")} bookmarks, highlights, notes, collections, saved research and reading plans.</p></div>
    <div class="small muted" id="libStore"></div></div>
    <div class="tabs" role="tablist">${TABS.map(([id, n]) => `<button role="tab" data-t="${id}" aria-selected="${id === tab}">${n} <span class="faint" data-n="${id}"></span></button>`).join("")}</div>
    <div id="lb"></div></div>`;
  const counts = () => {
    const n = { bookmarks: S.list("bookmark").length, highlights: S.list("highlight").length, notes: S.list("note").length, collections: S.list("collection").length, saved: S.list("saved").length, plans: S.list("plan").length, history: S.historyList().length, progress: Object.keys(S.readMap()).length };
    for (const [k, v] of Object.entries(n)) { const el = main.querySelector(`[data-n="${k}"]`); if (el) el.textContent = v ? v : ""; }
    $("#libStore").innerHTML = (S.backend.kind === "cloud" ? "Saved to your private Claude storage and synced across devices." : S.backend.kind === "account" ? `Saved to your account (${esc(S.backend.email || "")}) and synced across devices.` : "Saved in this browser only.") + ` <button class="btn sm" id="exp">Export</button>`;
    $("#exp").onclick = exportDlg;
  };
  const draw = async () => {
    counts();
    const box = $("#lb");
    box.innerHTML = await VIEWS[tab]();
    wire[tab]?.(box);
  };
  main.querySelector(".tabs").onclick = (e) => { const b = e.target.closest("[data-t]"); if (!b) return; tab = b.dataset.t; $$("[data-t]", main).forEach((x) => x.setAttribute("aria-selected", x === b)); history.replaceState(null, "", "#library-" + tab); draw(); };
  const off = S.onChange(() => { if (!document.activeElement?.closest("#lb textarea, #lb input")) draw(); else counts(); });
  await draw();
  return { title: "Library", cleanup: off };
}

async function snippet(k) { try { return (await D.text(D.rangeOf(k))).slice(0, 240); } catch { return ""; } }
async function refRows(items, extra = () => "") {
  const rows = await Promise.all(items.map(async (it) => `<div class="res" data-id="${esc(it.id)}"><div class="row" style="justify-content:space-between"><a class="r" href="${D.hashOf(it.ref)}">${esc(D.fmt(it.ref))}</a><span class="faint small">${when(it.t)}</span></div><div class="t">${esc(await snippet(it.ref))}</div>${extra(it)}</div>`));
  return rows.join("");
}
const empty = (msg) => `<div class="empty"><p>${msg}</p><p><a class="btn" href="#read">Open the reader</a></p></div>`;

const VIEWS = {
  async bookmarks() {
    const it = S.list("bookmark").sort(byRef);
    return it.length ? await refRows(it, (x) => `<button class="btn sm" data-del="${esc(x.id)}">Remove</button>`) : empty("No bookmarks yet. Tap a verse and choose ◆ Bookmark.");
  },
  async highlights() {
    const it = S.list("highlight").sort(byRef);
    if (!it.length) return empty("No highlights yet. Tap a verse and choose a colour.");
    const cols = [...new Set(it.map((x) => x.color))];
    return `<div class="row" style="margin-bottom:10px" id="hf"><button class="btn sm" data-c="" aria-pressed="true">All</button>${cols.map((c) => `<button class="btn sm" data-c="${c}" aria-pressed="false"><i class="sw sw-${c}"></i> ${c}</button>`).join("")}</div><div id="hl">`
      + await refRows(it, (x) => `<span class="sw sw-${x.color}" data-col="${x.color}" title="${x.color}"></span> <button class="btn sm" data-del="${esc(x.id)}">Remove</button>`) + `</div>`;
  },
  async notes() {
    const it = S.list("note").sort((a, b) => b.u - a.u);
    if (!it.length) return empty("No notes yet. Tap a verse and write in “My notes”. Notes are private.");
    return `<div class="row" style="margin-bottom:10px"><label class="sr" for="nq">Filter notes</label><input id="nq" type="search" placeholder="Filter notes" style="max-width:360px;flex:1"></div><div id="nl">`
      + await refRows(it, (x) => `<div class="noteview" style="white-space:pre-wrap;margin:6px 0">${esc(x.body)}</div><div class="row"><button class="btn sm" data-edit="${esc(x.id)}">Edit</button><button class="btn sm" data-del="${esc(x.id)}">Delete</button><span class="faint small">Private</span></div>`) + `</div>`;
  },
  async collections() {
    const it = S.list("collection");
    const parts = await Promise.all(it.map(async (c) => `<section class="coll" data-id="${esc(c.id)}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(c.name)}</h2><div class="row"><button class="btn sm" data-ren="${esc(c.id)}">Rename</button><button class="btn sm" data-del="${esc(c.id)}">Delete</button></div></div>
      ${c.desc ? `<p class="muted small">${esc(c.desc)}</p>` : ""}
      ${c.refs.length ? (await Promise.all(c.refs.map(async (k) => `<div class="res"><div class="row" style="justify-content:space-between"><a class="r" href="${D.hashOf(k)}">${esc(D.fmt(k))}</a><button class="btn sm" data-rm="${esc(c.id)}|${esc(k)}" aria-label="Remove from collection">✕</button></div><div class="t">${esc(await snippet(k))}</div></div>`))).join("") : `<p class="muted small">Empty. Add passages from the study panel (“Add to collection”) or below.</p>`}
      <form class="row" data-add="${esc(c.id)}" style="margin-top:8px"><label class="sr">Add a passage</label><input placeholder="Add a reference, e.g. Ruth 1:16" style="max-width:280px"><button class="btn sm">Add</button></form></section>`));
    return `<div class="row" style="margin-bottom:14px"><button class="btn primary" id="newc">New collection</button></div>${parts.join("<hr>") || `<p class="muted">Collections group passages around a question or study — e.g. “Covenant texts” or “Women in Judges”.</p>`}`;
  },
  async saved() {
    const it = S.list("saved").sort((a, b) => b.t - a.t);
    if (!it.length) return empty("Nothing saved yet. AI answers, study notes and concept traces can be saved from where you create them.");
    return it.map((x) => `<article class="res saved" data-id="${esc(x.id)}"><div class="row" style="justify-content:space-between"><strong>${esc(x.title || "Saved")}</strong><span class="faint small">${when(x.t)}</span></div>
      <div class="row small">${x.ai ? AI.aiLabel() : ""}${x.ref ? `<a href="${D.hashOf(x.ref)}">${esc(D.fmt(x.ref))}</a>` : ""}</div>
      <div class="ans" data-body="${esc(x.id)}"></div><div class="row"><button class="btn sm" data-copy="${esc(x.id)}">Copy</button><button class="btn sm" data-del="${esc(x.id)}">Delete</button></div></article>`).join("");
  },
  async plans() {
    const it = S.list("plan");
    const active = it.map((p) => {
      const days = planDays(p); const done = p.done || {};
      const nDone = days.filter((_, i) => done[i]).length;
      const today = Math.min(days.length - 1, Math.floor((Date.now() - p.start) / 864e5));
      const next = days.findIndex((_, i) => !done[i]);
      const show = [...new Set([next, today].filter((x) => x >= 0))].sort((a, b) => a - b);
      return `<section class="plan" data-id="${esc(p.id)}"><div class="row" style="justify-content:space-between"><h2 style="margin:0">${esc(p.name)}</h2><button class="btn sm" data-del="${esc(p.id)}">Stop plan</button></div>
        <p class="small muted">Day ${today + 1} of ${days.length} · ${nDone} readings done${next > today ? " · ahead of schedule" : next >= 0 && next < today ? ` · ${today - next} behind` : ""}</p>
        <div class="prog"><i style="width:${(nDone / days.length) * 100}%"></i></div>
        ${next < 0 ? `<p><strong>Plan complete.</strong></p>` : show.map((d) => `<div class="res"><div class="row" style="justify-content:space-between"><span><span class="lbl">Day ${d + 1}${d === today ? " · today" : ""}</span> <a href="#read-${days[d][0].replace(".", "-")}">${esc(rangeLabel(days[d]))}</a></span><label class="row small"><input type="checkbox" data-day="${esc(p.id)}|${d}" ${done[d] ? "checked" : ""}> Done</label></div></div>`).join("")}
        <details><summary class="small">All days</summary><div class="plandays">${days.map((chs, d) => `<label class="small"><input type="checkbox" data-day="${esc(p.id)}|${d}" ${done[d] ? "checked" : ""}> ${d + 1}. ${esc(rangeLabel(chs))}</label>`).join("")}</div></details></section>`;
    }).join("<hr>");
    return `${active || ""}<h2>${it.length ? "Start another plan" : "Start a reading plan"}</h2><div class="tiles">${PRESETS.map((p) => `<button class="tile" data-start="${p.id}"><b>${esc(p.name)}</b><span>${esc(p.desc)}</span><em>${p.days} days · ${fmtN(chaptersOf(p.books()).length)} chapters</em></button>`).join("")}
      <button class="tile" id="custom"><b>Custom plan</b><span>Pick books and a pace.</span><em>Your choice</em></button></div>`;
  },
  async progress() {
    const rd = S.readMap(); const order = canonOrder();
    const tot = (ids) => ids.reduce((s, b) => s + D.chapters(b), 0);
    const got = (ids) => ids.reduce((s, b) => s + Array.from({ length: D.chapters(b) }, (_, i) => rd[`${b}.${i + 1}`] ? 1 : 0).reduce((x, y) => x + y, 0), 0);
    const grp = (name, ids) => { const t = tot(ids), g = got(ids); return `<div class="distrow"><span>${name}</span><span class="bar"><i style="width:${t ? (g / t) * 100 : 0}%"></i></span><span class="faint">${g}/${t}</span></div>`; };
    const ot = order.filter((b) => D.BOOK[b].coll === "OT"), dc = order.filter((b) => D.BOOK[b].coll === "DC"), nt = order.filter((b) => D.BOOK[b].coll === "NT");
    return `<p class="muted small">Chapters are marked read when you reach the end of a chapter in the reader, or with “Mark as read”. Order follows your canon profile (${esc((await import("./main.js")).canon().name)}).</p>
      <div style="max-width:620px">${grp("Whole canon", order)}${grp("Old Testament", ot)}${dc.length ? grp("Deuterocanon", dc) : ""}${grp("New Testament", nt)}</div>
      <h2 class="libsection">By book</h2><div class="bookprog">${order.map((b) => { const n = D.chapters(b), g = got([b]); return `<a href="#read-${b}-1" class="${g === n ? "full" : g ? "part" : ""}" title="${g} of ${n} chapters"><span>${esc(D.BOOK[b].short || D.BOOK[b].name)}</span><i style="width:${(g / n) * 100}%"></i></a>`; }).join("")}</div>`;
  },
  async history() {
    const h = S.historyList(); const sh = S.searchHistory();
    return `<div class="two"><div><h2>Recently read</h2>${h.length ? `<ul class="list">${h.slice(0, 60).map((x) => `<li><a href="#read-${x.b}-${x.c}">${esc(D.BOOK[x.b]?.name || x.b)} ${x.c}</a> <span class="faint small">${new Date(x.t).toLocaleString()}</span></li>`).join("")}</ul>` : `<p class="muted">Nothing yet.</p>`}</div>
      <div><h2>Recent searches</h2>${sh.length ? `<ul class="list">${sh.map((q) => `<li><a href="#search" data-q="${esc(q)}">${esc(q)}</a></li>`).join("")}</ul>` : `<p class="muted">No searches yet.</p>`}</div></div>`;
  },
};

const wire = {
  bookmarks: (b) => delBtns(b),
  highlights(b) {
    delBtns(b);
    $("#hf", b).onclick = (e) => { const x = e.target.closest("[data-c]"); if (!x) return; $$("#hf [data-c]", b).forEach((y) => y.setAttribute("aria-pressed", y === x)); $$("#hl .res", b).forEach((r) => r.hidden = !!x.dataset.c && !r.querySelector(`[data-col="${x.dataset.c}"]`)); };
  },
  notes(b) {
    delBtns(b, "Delete this note?");
    const q = $("#nq", b); if (q) q.oninput = () => { const s = q.value.toLowerCase(); $$("#nl .res", b).forEach((r) => r.hidden = !r.textContent.toLowerCase().includes(s)); };
    b.addEventListener("click", (e) => {
      const id = e.target.closest("[data-edit]")?.dataset.edit; if (!id) return;
      const n = S.get(id); const r = e.target.closest(".res"); const v = r.querySelector(".noteview");
      v.outerHTML = `<textarea class="noteedit" rows="4" style="width:100%">${esc(n.body)}</textarea>`;
      e.target.textContent = "Save"; e.target.removeAttribute("data-edit");
      e.target.onclick = () => { n.body = r.querySelector(".noteedit").value; S.put(n); toast("Note saved"); };
    });
  },
  collections(b) {
    delBtns(b, "Delete this collection? The passages themselves are not affected.");
    $("#newc", b).onclick = () => renameDlg(null);
    b.addEventListener("click", (e) => {
      const rn = e.target.closest("[data-ren]"); if (rn) return renameDlg(rn.dataset.ren);
      const rm = e.target.closest("[data-rm]"); if (rm) { const [id, k] = rm.dataset.rm.split("|"); const c = S.get(id); c.refs = c.refs.filter((x) => x !== k); S.put(c); }
    });
    $$("form[data-add]", b).forEach((f) => f.onsubmit = (e) => {
      e.preventDefault(); const r = D.parseRef(f.querySelector("input").value); if (!r) return toast("Not a reference");
      const k = `${r.b}.${r.c}.${r.v || 1}${r.v2 ? "-" + r.v2 : ""}`; const c = S.get(f.dataset.add); if (!c.refs.includes(k)) c.refs.push(k); S.put(c);
    });
  },
  saved(b) {
    delBtns(b);
    $$("[data-body]", b).forEach((el) => { const x = S.get(el.dataset.body); if (x.ai) AI.renderAnswer(el, x.body); else { el.style.whiteSpace = "pre-wrap"; el.textContent = x.body; } });
    b.addEventListener("click", (e) => { const id = e.target.closest("[data-copy]")?.dataset.copy; if (id) { const x = S.get(id); copyText(`${x.title}\n\n${x.body}${x.ai ? "\n\n(AI-generated; verify against the text.)" : ""}`).then(() => toast("Copied")); } });
  },
  plans(b) {
    delBtns(b, "Stop this plan? Your chapter progress is kept.");
    b.addEventListener("change", (e) => {
      const d = e.target.dataset.day; if (!d) return; const [id, i] = d.split("|"); const p = S.get(id);
      p.done = p.done || {}; if (e.target.checked) p.done[i] = Date.now(); else delete p.done[i];
      if (e.target.checked) for (const k of planDays(p)[i]) { const [bk, c] = k.split("."); S.markRead(bk, +c); }
      S.put(p);
    });
    b.addEventListener("click", (e) => {
      const st = e.target.closest("[data-start]"); if (st) { const pr = PRESETS.find((x) => x.id === st.dataset.start); startPlan(pr.name, chaptersOf(pr.books()), pr.days); }
      if (e.target.closest("#custom")) customDlg();
    });
  },
  history(b) {
    b.addEventListener("click", (e) => { const a = e.target.closest("[data-q]"); if (a) sessionStorage.setItem("scripture.q", a.dataset.q); });
  },
};

function delBtns(box, confirmMsg) {
  box.addEventListener("click", (e) => {
    const id = e.target.closest("[data-del]")?.dataset.del; if (!id) return;
    if (confirmMsg && e.target.dataset.armed !== "1") { e.target.dataset.armed = "1"; e.target.textContent = "Confirm"; e.target.title = confirmMsg; toast(confirmMsg + " Tap Confirm."); return; }
    const old = S.get(id); S.del(id);
    toastUndo("Removed", () => S.put(old));
  });
}
function toastUndo(msg, undo) {
  const t = $("#toast"); t.innerHTML = `${esc(msg)} <button class="btn sm" id="undo">Undo</button>`; t.classList.add("on");
  $("#undo").onclick = () => { undo(); t.classList.remove("on"); };
  clearTimeout(toastUndo.t); toastUndo.t = setTimeout(() => t.classList.remove("on"), 5000);
}
function startPlan(name, chapters, days) {
  S.put({ id: S.uidGen("plan"), type: "plan", name, chapters, days, start: new Date().setHours(0, 0, 0, 0), done: {} });
  toast(`Started “${name}”`);
}
function renameDlg(id) {
  const c = id ? S.get(id) : null;
  const body = modal(c ? "Rename collection" : "New collection", `<form id="rf"><label class="lbl" for="rn">Name</label><input id="rn" value="${esc(c?.name || "")}" required style="width:100%"><label class="lbl" for="rd" style="margin-top:10px;display:block">Description (optional)</label><textarea id="rd" rows="2" style="width:100%">${esc(c?.desc || "")}</textarea><div class="row" style="margin-top:12px"><button class="btn primary">Save</button></div></form>`);
  $("#rn", body).focus();
  $("#rf", body).onsubmit = (e) => { e.preventDefault(); const name = $("#rn", body).value.trim(); if (!name) return; const it = c || { id: S.uidGen("col"), type: "collection", refs: [] }; it.name = name; it.desc = $("#rd", body).value.trim(); S.put(it); closeModal(); };
}
function customDlg() {
  const groups = [["OT", "Old Testament"], ["DC", "Deuterocanon"], ["NT", "New Testament"]];
  const body = modal("Custom reading plan", `<form id="cf"><label class="lbl" for="cn">Name</label><input id="cn" value="My plan" style="width:100%">
    ${groups.map(([g, n]) => `<fieldset style="border:0;padding:0;margin:12px 0 0"><legend class="lbl">${n} <button type="button" class="btn sm" data-all="${g}">All</button></legend><div class="plandays">${D.books().filter((b) => b.coll === g).map((b) => `<label class="small"><input type="checkbox" name="b" value="${b.id}"> ${esc(b.name)}</label>`).join("")}</div></fieldset>`).join("")}
    <div class="row" style="margin-top:12px"><label for="cp" class="lbl">Chapters per day</label><input id="cp" type="number" min="1" max="20" value="3" style="width:80px"><span class="faint small" id="cinfo"></span></div>
    <div class="row" style="margin-top:12px"><button class="btn primary">Start plan</button></div></form>`, { wide: true });
  const info = () => { const n = chaptersOf($$("input[name=b]:checked", body).map((x) => x.value)).length; const per = Math.max(1, +$("#cp", body).value || 1); $("#cinfo", body).textContent = n ? `${n} chapters · ${Math.ceil(n / per)} days` : ""; };
  body.addEventListener("change", info); $("#cp", body).oninput = info;
  body.addEventListener("click", (e) => { const g = e.target.dataset.all; if (g) { $$("input[name=b]", body).forEach((x) => { if (D.BOOK[x.value].coll === g) x.checked = true; }); info(); } });
  $("#cf", body).onsubmit = (e) => {
    e.preventDefault(); const ids = $$("input[name=b]:checked", body).map((x) => x.value); if (!ids.length) return toast("Choose at least one book");
    const order = D.books().map((b) => b.id); ids.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    const chs = chaptersOf(ids); const per = Math.max(1, +$("#cp", body).value || 1);
    startPlan($("#cn", body).value.trim() || "My plan", chs, Math.ceil(chs.length / per)); closeModal();
  };
}
function exportDlg() {
  const data = S.exportAll();
  const body = modal("Export your library", `<p class="small muted">A copy of all your bookmarks, highlights, notes, collections, plans and saved research as JSON. Keep it as a backup or move it elsewhere.</p>
    <textarea readonly rows="10" style="width:100%;font:12px ui-monospace,monospace">${esc(data)}</textarea>
    <div class="row" style="margin-top:10px"><button class="btn primary" id="cpy">Copy</button><a class="btn" download="scripture-library.json" href="data:application/json;charset=utf-8,${encodeURIComponent(data)}">Download</a></div>`, { wide: true });
  $("#cpy", body).onclick = () => copyText(data).then(() => toast("Copied"));
}
