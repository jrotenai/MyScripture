import * as D from "./data.js";
import * as S from "./store.js";
import { $, $$, esc, modal, closeModal, toast } from "./util.js";

const views = {
  read: () => import("./reader.js"),
  search: () => import("./search.js"),
  connections: () => import("./connections.js"),
  explore: () => import("./explore.js"),
  trace: () => import("./trace.js"),
  library: () => import("./library.js"),
};
// hash route -> [module, view name, args]
function route(h) {
  const parts = h.replace(/^#/, "").split("-");
  const head = parts[0] || "read";
  const rest = parts.slice(1);
  switch (head) {
    case "read": return ["read", "reader", rest];
    case "search": return ["search", "search", rest];
    case "connections": return ["connections", "graph", rest];
    case "explore": return ["explore", "hub", rest];
    case "people": return ["explore", "people", rest];
    case "person": return ["explore", "person", [rest.join("_")]];
    case "places": return ["explore", "places", rest];
    case "place": return ["explore", "place", [rest.join("_")]];
    case "timeline": return ["explore", "timeline", rest];
    case "languages": return ["explore", "languages", rest];
    case "word": return ["explore", "word", rest];
    case "manuscripts": return ["explore", "manuscripts", rest];
    case "canon": return ["explore", "canon", rest];
    case "themes": return ["trace", "themes", rest];
    case "theme": return ["trace", "theme", [rest.join("-")]];
    case "trace": return ["trace", "trace", rest];
    case "library": return ["library", "library", rest];
    default: return ["read", "reader", []];
  }
}
const section = { read: "read", search: "search", connections: "connections", explore: "explore", trace: "explore", library: "library" };

let current = null, lastHash = "";
async function go() {
  const h = location.hash || "#read";
  const [mod, view, args] = route(h);
  for (const a of $$("#nav a,#tabbar a")) a.toggleAttribute("aria-current", false);
  for (const a of $$(`[data-sec=${section[mod]}]`)) a.setAttribute("aria-current", "page");
  closeModal();
  const main = $("#main");
  // Reader handles its own in-chapter verse changes without a re-render
  if (current?.mod === "read" && mod === "read" && current.update?.(args)) { lastHash = h; return; }
  try {
    const m = await views[mod]();
    current?.cleanup?.();
    main.innerHTML = "";
    const ctl = (await m[view](main, args)) || {};
    current = { mod, ...ctl };
    if (mod !== "read" || lastHash.split("-").slice(0, 3).join("-") !== h.split("-").slice(0, 3).join("-")) {
      if (!ctl.keepScroll) window.scrollTo(0, 0);
    }
    lastHash = h;
    document.title = ctl.title ? `${ctl.title} · Scripture` : "Scripture";
  } catch (e) {
    console.error(e);
    main.innerHTML = `<div class="wrap"><h2>Something went wrong</h2><p class="muted">${esc(e.message || e)}</p><p><a href="#read">Back to reading</a></p></div>`;
  }
}

// ---------- canon profiles ----------
export function canon() { const id = S.pref("canon", "protestant"); return D.META.canons.find((c) => c.id === id) || D.META.canons[0]; }
export function canonOrder() { return canon().order; }
export function chooseCanon() {
  const cur = canon().id;
  const body = modal("Translation and canon", `
    <p class="lbl">Translation</p>
    <p><strong>${esc(D.META.translation.name)}</strong> <span class="tag data">${esc(D.META.translation.license)}</span></p>
    <p class="note">${esc(D.META.translation.note)}</p>
    <p class="lbl" style="margin-top:18px">Canon profile</p>
    <p class="small muted">Book inclusion and order differ between traditions. Books outside the chosen canon stay available in a separate group — nothing is hidden.</p>
    <div class="list" role="radiogroup">${D.META.canons.map((c) => `
      <label style="display:flex;gap:12px;padding:12px 0;border-bottom:1px solid var(--rule);cursor:pointer">
        <input type="radio" name="canon" value="${c.id}" ${c.id === cur ? "checked" : ""} style="accent-color:var(--gold);width:20px;height:20px;margin-top:3px">
        <span><strong>${esc(c.name)}</strong> <span class="faint small">${c.order.length} books in this source</span><br><span class="small muted">${esc(c.desc)}</span></span>
      </label>`).join("")}</div>
    <p style="margin-top:14px"><a href="#canon">Compare canons in detail →</a></p>`);
  body.addEventListener("change", (e) => {
    if (e.target.name === "canon") { S.setPref("canon", e.target.value); badge(); toast(`Canon: ${canon().name}`); if (current?.mod === "read") go(); }
  });
}
function badge() { $("#trBadge").textContent = `${D.META.translation.id} · ${canon().name}`; }

// ---------- reading preferences ----------
export function applyPrefs() {
  const r = document.documentElement;
  r.style.setProperty("--fs", S.pref("fs", 20) + "px");
  r.style.setProperty("--lh", S.pref("lh", 1.75));
  r.style.setProperty("--measure", S.pref("w", 36) + "em");
  const th = S.pref("theme", "auto");
  if (th === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", th);
}

async function start() {
  try { await D.init(); }
  catch (e) { $("#main").innerHTML = `<div class="wrap"><h2>Could not load the Bible data</h2><p>${esc(e.message)}</p></div>`; return; }
  applyPrefs(); badge();
  $("#trBadge").onclick = chooseCanon;
  $("#jump").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#jumpq").value.trim(); if (!q) return;
    const r = D.parseRef(q);
    if (r) location.hash = D.hashOf(r).slice(1);
    else { sessionStorage.setItem("scripture.q", q); if (location.hash === "#search") go(); else location.hash = "search"; }
    $("#jumpq").blur();
  });
  addEventListener("hashchange", go);
  addEventListener("keydown", (e) => {
    if (e.target.closest("input,textarea,select,[contenteditable]")) return;
    if (e.key === "/") { e.preventDefault(); $("#jumpq").focus(); }
  });
  S.onChange(() => applyPrefs());
  go();
  S.connect();
}
start();
