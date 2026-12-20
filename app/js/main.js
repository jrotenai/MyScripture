import * as D from "./data.js";
import * as S from "./store.js";
import * as A from "./account.js";
import { $, $$, esc, modal, closeModal, toast, avatarHTML, getTheme, setTheme, effectiveTheme } from "./util.js";

const views = {
  home: () => import("./home.js"),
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
  const head = parts[0] || "home";
  const rest = parts.slice(1);
  switch (head) {
    case "home": return ["home", "home", rest];
    case "profiles": return ["home", "picker", ["#home"]];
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
    default: return ["home", "home", []];
  }
}
const section = { home: "home", read: "read", search: "search", connections: "connections", explore: "explore", trace: "explore", library: "library" };

let current = null, lastHash = "";
async function go() {
  const h = location.hash || "#home";
  let [mod, view, args] = route(h);
  // Netflix-style: choose who is reading once per visit, then continue to where they were going
  if (!S.chosenThisVisit() && view !== "picker") { [mod, view, args] = ["home", "picker", [h]]; }
  avatarBtn();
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
    <p class="small muted">Book inclusion and order differ between traditions. Books outside the chosen canon stay available in a separate group, so nothing is hidden.</p>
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
// ---------- header avatar ----------
function avatarBtn() {
  const b = $("#menuBtn"), p = S.currentProfile();
  if (!b) return;
  if (p && S.chosenThisVisit()) { b.classList.add("signed"); b.style.setProperty("--av", p.color); b.innerHTML = avatarHTML(p); b.setAttribute("aria-label", `${p.name}: profile and settings`); }
  else if (b.classList.contains("signed")) { b.classList.remove("signed"); b.innerHTML = AV_ICON; b.setAttribute("aria-label", "Settings and profiles"); }
}
let AV_ICON = "";

// ---------- app menu (profile, theme, translation, reading settings) ----------
export function appMenu() {
  const th = getTheme();
  const me = S.currentProfile();
  const others = S.profiles().filter((p) => p.id !== me?.id);
  const body = modal("Profile & settings", `
    <div class="menu">
      ${me ? `<section class="menu-me">${avatarHTML(me)}<span><b>${esc(me.name)}</b><small>${S.signedIn() ? "Profile in your account" : "Profile on this device"}</small></span></section>` : ""}
      ${others.length ? `<section><p class="lbl">Switch to</p><div class="menu-others">${others.map((p) => `<button class="menu-p" data-sw="${esc(p.id)}">${avatarHTML(p, "sm")}${esc(p.name)}</button>`).join("")}</div></section>` : ""}
      <a class="menurow" href="#profiles"><span><b>Manage profiles</b><small>${S.signedIn() ? "Add, rename or remove profiles in your account" : "Add, rename or remove people on this device"}</small></span><i aria-hidden="true">›</i></a>
      ${A.available() ? (S.signedIn()
        ? `<div class="menurow static"><span><b>Signed in</b><small>${esc(S.backend.email || "")} · profiles and libraries are saved to your account</small></span><button class="btn sm" data-act="signout">Sign out</button></div>`
        : `<button class="menurow" data-act="signin"><span><b>Sign in</b><small>Keep your profiles safe and use them on any device</small></span><i aria-hidden="true">›</i></button>`) : ""}
      <section><p class="lbl">Theme</p><div class="seg wide" role="group" aria-label="Theme">${[["auto", "Auto"], ["light", "Light"], ["dark", "Dark"]].map(([k, n]) => `<button data-th="${k}" aria-pressed="${th === k}">${n}</button>`).join("")}</div></section>
      <button class="menurow" data-act="canon"><span><b>Translation &amp; canon</b><small>${esc(D.META.translation.name)} · ${esc(canon().name)}</small></span><i aria-hidden="true">›</i></button>
      <button class="menurow" data-act="reading"><span><b>Reading settings</b><small>Text size, spacing, width</small></span><i aria-hidden="true">›</i></button>
      <a class="menurow" href="#library"><span><b>My library</b><small>${S.backend.kind === "cloud" ? "Synced to your private Claude storage" : S.backend.kind === "account" ? "Saved to your account" : "Saved in this browser only"}</small></span><i aria-hidden="true">›</i></a>
      <a class="menurow" href="#canon"><span><b>About the canons</b><small>Compare Jewish, Protestant, Catholic and Orthodox Bibles</small></span><i aria-hidden="true">›</i></a>
    </div>`);
  body.addEventListener("click", async (e) => {
    const sw = e.target.closest("[data-sw]");
    if (sw) { S.switchProfile(sw.dataset.sw); closeModal(); applyPrefs(); badge(); toast(`Switched to ${S.currentProfile().name}`); go(); return; }
    const t = e.target.closest("[data-th]");
    if (t) { setTheme(t.dataset.th); body.querySelectorAll("[data-th]").forEach((x) => x.setAttribute("aria-pressed", x === t)); return; }
    const a = e.target.closest("[data-act]");
    if (!a) { if (e.target.closest("a.menurow")) closeModal(); return; }
    closeModal();
    if (a.dataset.act === "canon") chooseCanon();
    if (a.dataset.act === "reading") (await import("./reader.js")).settings();
    if (a.dataset.act === "signin") (await import("./home.js")).signInDialog();
    if (a.dataset.act === "signout") { await S.flushNow(); await A.signOut(); toast("Signed out"); location.hash = "profiles"; }
  });
}
function badge() { $("#trBadge").textContent = `${D.META.translation.id} · ${canon().name}`; }

// Page heroes: the title spans the page, so the tool on the right lines up with the description, not the title
function splitHeroes(root) {
  for (const h of root.querySelectorAll(".hero:not([data-split])")) {
    h.dataset.split = "";
    const L = h.firstElementChild, h1 = L?.querySelector(":scope>h1");
    if (!h1 || h.children.length < 2 || h1 === L.lastElementChild) continue;
    const head = document.createElement("div"); head.className = "hero-head";
    while (L.firstChild) { const n = L.firstChild; head.appendChild(n); if (n === h1) break; }
    h.prepend(head); h.classList.add("split");
  }
}

// ---------- reading preferences ----------
export function applyPrefs() {
  const r = document.documentElement;
  r.style.setProperty("--fs", S.pref("fs", 20) + "px");
  r.style.setProperty("--lh", S.pref("lh", 1.75));
  const w = S.pref("w2", 57); // 57 = the same width as every other page
  r.style.setProperty("--measure", w >= 57 ? "100%" : w + "em");
  const th = getTheme();
  if (th === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", th);
}

async function start() {
  try { await D.init(); }
  catch (e) { $("#main").innerHTML = `<div class="wrap"><h2>Could not load the Bible data</h2><p>${esc(e.message)}</p></div>`; return; }
  // Accounts (public site only). Runs before the first route so an emailed confirmation or reset link is finished first.
  if (A.available()) {
    try {
      const u = await Promise.race([A.init(), new Promise((r) => setTimeout(() => r(null), 6000))]);
      if (u) await S.useAccount(A.adapter(), u.email);
      if (A.init.linkError) setTimeout(() => toast("That link has expired or was already used. Please request a new one."), 600);
      if (u && A.init.recovery) setTimeout(async () => (await import("./home.js")).setPasswordDialog(), 400);
    } catch (e) { console.warn("accounts unavailable", e); }
    A.onAuth(async (u) => { await S.useAccount(u ? A.adapter() : null, u?.email); go(); });
  }
  applyPrefs(); badge();
  $("#trBadge").onclick = chooseCanon;
  AV_ICON = $("#menuBtn").innerHTML;
  // one-tap light/dark toggle in the header (Auto is in Settings)
  const tb = $("#themeBtn");
  const tlabel = () => tb.setAttribute("aria-label", effectiveTheme() === "dark" ? "Switch to light mode" : "Switch to dark mode");
  tb.onclick = () => { setTheme(effectiveTheme() === "dark" ? "light" : "dark"); tlabel(); };
  addEventListener("themechange", tlabel); tlabel();
  $("#menuBtn").onclick = () => (S.chosenThisVisit() ? appMenu() : (location.hash = "profiles"));
  S.onChange(() => { avatarBtn(); badge(); });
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
  import("./chat.js").then((m) => m.initChat());
  import("./select.js").then((m) => m.watchSelects());
  splitHeroes(document.getElementById("main"));
  new MutationObserver(() => splitHeroes(document.getElementById("main"))).observe(document.getElementById("main"), { childList: true, subtree: true });
}
start();
