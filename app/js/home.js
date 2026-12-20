// Landing: "Who's reading?" profile picker (Netflix-style) and the Home dashboard.
import * as D from "./data.js";
import * as S from "./store.js";
import * as A from "./account.js";
import { $, $$, esc, fmtN, toast, modal, closeModal, avatarHTML, photoFromFile } from "./util.js";

// Well-known passages for "Verse for today" (rotates daily; text comes from the Bible data).
const DAILY = ["PSA.23.1-3", "ISA.40.31", "JHN.1.5", "MIC.6.8", "ROM.8.38-39", "PSA.46.10", "LAM.3.22-23", "MAT.5.9", "1CO.13.4-7", "PHP.4.6-7", "PSA.119.105", "PRO.3.5-6", "ISA.41.10", "JOS.1.9", "GAL.5.22-23", "HEB.11.1", "RUT.1.16", "ECC.3.1-2", "PSA.139.14", "1JN.4.18", "AMO.5.24", "MAT.11.28-30", "JHN.14.27", "ROM.12.12", "COL.3.14", "PSA.90.12", "DEU.6.4-5", "ISA.43.1", "MRK.10.45", "JAS.1.5"];

const avatar = (p, size = "") => avatarHTML(p, size);
// "Photo" field: live preview, upload and remove. Returns a getter for the chosen photo.
function photoField(host, p) {
  let photo = p?.photo || null;
  const box = host.querySelector(".photofield");
  const preview = () => {
    const name = host.querySelector("#pfn,#pn")?.value || p?.name || "?";
    const color = host.querySelector("input[name=pc]:checked")?.value || p?.color;
    box.innerHTML = `${avatarHTML({ name, color, photo }, "lg")}
      <div class="row" style="gap:8px"><label class="btn sm"><input type="file" accept="image/*" hidden id="pph">${photo ? "Change photo" : "Upload photo"}</label>${photo ? `<button type="button" class="btn sm ghost" id="prm">Remove</button>` : ""}</div>
      <p class="faint small" style="margin:0;flex-basis:100%">Optional. Cropped to a square and kept on this device only.</p>`;
    box.querySelector("#pph").onchange = async (e) => {
      const f = e.target.files[0]; if (!f) return;
      try { photo = await photoFromFile(f); preview(); } catch (err) { toast(err.message || "Couldn't use that image"); }
    };
    box.querySelector("#prm")?.addEventListener("click", () => { photo = null; preview(); });
  };
  host.addEventListener("input", (e) => { if (e.target.matches("#pfn,#pn") && !photo) preview(); });
  host.addEventListener("change", (e) => { if (e.target.name === "pc" && !photo) preview(); });
  preview();
  return () => photo;
}
function gate(on) { document.body.classList.toggle("gate", on); }
function goTo(h) { if (location.hash === h) window.dispatchEvent(new HashChangeEvent("hashchange")); else location.hash = h; }

// ---------------- Who's reading? ----------------
export async function picker(main, args) {
  const next = args?.[0] && !/^#?(home|profiles)?$/.test(args[0]) ? args[0] : "#home";
  gate(true);
  let manage = false;
  // Inside Claude, profiles saved to the person's Claude storage load a moment after the page.
  // Wait for them (briefly) so existing profiles are offered instead of the "new profile" form.
  if (!S.profiles().length && S.syncing()) {
    main.innerHTML = `<section class="who"><p class="muted">Loading profiles…</p></section>`;
    await Promise.race([S.whenReady(), new Promise((r) => setTimeout(r, 5000))]);
  }
  let shownWelcome = false;
  const off = S.onChange(() => {
    // profiles arrived after the welcome form was shown: switch to the picker if nothing was typed yet
    if (shownWelcome && S.profiles().length && !main.querySelector("#pn")?.value) draw();
  });
  const draw = () => {
    const ps = S.profiles();
    shownWelcome = !ps.length;
    if (!ps.length) return welcome(main, next);
    main.innerHTML = `<section class="who">
      <h1>${manage ? "Manage profiles" : "Who’s reading?"}</h1>
      <p class="muted">${manage ? "Tap a profile to rename it, change its colour or remove it." : `Each profile keeps its own bookmarks, highlights, notes, plans and settings${S.signedIn() ? " in your account" : " on this device"}.`}</p>
      <ul class="who-grid" role="list">
        ${ps.map((p) => `<li><button class="who-tile${manage ? " editing" : ""}" data-p="${esc(p.id)}" aria-label="${manage ? "Edit" : "Open"} ${esc(p.name)}">${avatar(p, "xl")}${manage ? `<span class="who-edit" aria-hidden="true">✎</span>` : ""}<span class="who-name">${esc(p.name)}</span></button></li>`).join("")}
        ${!manage && ps.length < 8 ? `<li><button class="who-tile add" id="addP" aria-label="Add a profile"><span class="avatar xl plus" aria-hidden="true">+</span><span class="who-name">Add profile</span></button></li>` : ""}
      </ul>
      <button class="btn ${manage ? "primary" : ""}" id="manage">${manage ? "Done" : "Manage profiles"}</button>
      ${accountNote()}
    </section>`;
    main.querySelector(".who-grid").onclick = (e) => {
      const t = e.target.closest("[data-p]");
      if (t) { if (manage) editDlg(t.dataset.p, draw); else { S.switchProfile(t.dataset.p); gate(false); goTo(next); } return; }
      if (e.target.closest("#addP")) editDlg(null, draw);
    };
    $("#manage").onclick = () => { manage = !manage; draw(); };
    wireAccount(main);
  };
  draw();
  return { title: "Who’s reading?", cleanup: () => { off(); gate(false); } };
}

function welcome(main, next) {
  main.innerHTML = `<section class="welcome">
    <div class="welcome-hero">
      <h1>Read the Bible, and understand what you’re reading.</h1>
      <p class="lede">Scripture puts the Bible text first and keeps the background one tap away, including the original Hebrew and Greek, the people and places, and how passages connect. Sources are named, and where scholars disagree, the app says so.</p>

    </div>
    <div class="welcome-card">
    ${A.available() && !S.signedIn() ? `<div class="signin">
      <h2>Welcome</h2>
      <p class="small muted">Sign in to keep your profiles, notes and reading plans safe and use them on any device.</p>
      <div id="authHere"></div>
    </div>
    <div class="or"><span>or use it on this device only</span></div>` : ""}
    ${S.signedIn() && S.deviceProfiles().length ? `<div class="copybox"><p class="small"><b>${S.deviceProfiles().length} profile${S.deviceProfiles().length === 1 ? "" : "s"} on this device</b> (${esc(S.deviceProfiles().map((p) => p.name).join(", "))}). Copy them into your account, with their libraries?</p><button class="btn primary" id="cpy">Copy into my account</button></div><div class="or"><span>or create a new profile</span></div>` : ""}
    <form id="np" autocomplete="off"${A.available() && !S.signedIn() ? ` class="collapsed"` : ""}>
      <h2>${S.signedIn() ? "Create your first profile" : "Who’s reading?"}</h2>
      <p class="small muted">${S.signedIn() ? `Signed in as ${esc(S.backend.email || "")}. Add a profile for each person who reads with this account.` : "Create a profile to keep your bookmarks, notes and reading plans. Others on this device can add their own."}</p>
      <label class="lbl" for="pn">Your name</label>
      <input id="pn" required maxlength="24" placeholder="e.g. Sarah" autocomplete="given-name">
      <p class="lbl" style="margin-top:14px">Photo</p>
      <div class="photofield"></div>
      <p class="lbl" style="margin-top:14px">Colour</p>
      <div class="swatches" role="radiogroup" aria-label="Profile colour">${S.COLORS.map((c, i) => `<label><input type="radio" name="pc" value="${c}" ${i === 0 ? "checked" : ""}><span style="--av:${c}"></span></label>`).join("")}</div>
      <button class="btn primary big" style="margin-top:18px">Start reading</button>
      <p class="faint small" style="margin-top:12px">${S.signedIn() ? "Saved to your account." : "No account or password. Profiles are kept in the browser where they were made, so one created in another browser or on another device won’t appear here."}</p>
    </form>
    ${A.available() && !S.signedIn() ? `<button class="btn big" id="devOnly">Create a profile on this device</button>` : ""}
    ${S.signedIn() ? `<p class="faint small" style="margin-top:14px">Not you? <button class="linkbtn" data-signout>Sign out</button></p>` : ""}
    </div>
    <ul class="welcome-points">
        <li><b>Read</b><span>Any book and chapter across Jewish, Protestant, Catholic and Orthodox canons.</span></li>
        <li><b>Study</b><span>Tap a verse for context, original words, connections and notes.</span></li>
        <li><b>Explore</b><span>People, maps, a timeline, manuscripts and themes.</span></li>
      </ul>
  </section>`;
  const getPhoto = photoField($("#np"), null);
  if ($("#authHere")) authForm($("#authHere")); else $("#pn").focus();
  $("#devOnly")?.addEventListener("click", (e) => { $("#np").classList.remove("collapsed"); e.target.remove(); $("#pn").focus(); });
  $("#cpy")?.addEventListener("click", async (e) => {
    e.target.disabled = true; e.target.textContent = "Copying…";
    try { const n = await S.copyDeviceProfiles(); toast(`Copied ${n} profile${n === 1 ? "" : "s"} into your account`); }
    catch (err) { toast("Couldn’t copy: " + (err.message || err)); e.target.disabled = false; }
  });
  wireAccount(main);
  $("#np").onsubmit = (e) => {
    e.preventDefault();
    const p = S.createProfile($("#pn").value, main.querySelector("input[name=pc]:checked")?.value, getPhoto());
    S.switchProfile(p.id); gate(false); goTo(next);
  };
}

// ---------------- accounts (public site) ----------------
function accountNote() {
  if (S.signedIn()) return `<p class="faint small who-note">Signed in as ${esc(S.backend.email || "")} · <button class="linkbtn" data-signout>Sign out</button></p>`;
  if (A.available()) return `<p class="small who-note">These profiles are saved in this browser only. <button class="linkbtn" data-signin>Sign in</button> to keep them safe and use them on any device.</p>`;
  return `<p class="faint small who-note">Profiles are for sharing a device, not for privacy. There is no password, and anyone using this browser can open them.</p>`;
}
function wireAccount(root) {
  root.querySelectorAll("[data-signin]").forEach((b) => (b.onclick = () => signInDialog()));
  root.querySelectorAll("[data-signout]").forEach((b) => (b.onclick = async () => { await S.flushNow(); await A.signOut(); toast("Signed out"); }));
}
// One form for signing in and creating an account (email and password).
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
function authForm(host, { mode = "in", email = "" } = {}) {
  const draw = () => {
    const up = mode === "up", fp = mode === "forgot";
    host.innerHTML = `
      ${fp ? "" : `<div class="seg wide authtabs" role="tablist" aria-label="Account"><button type="button" role="tab" data-m="in" aria-selected="${!up}">Sign in</button><button type="button" role="tab" data-m="up" aria-selected="${up}">Create account</button></div>`}
      <form class="authform" novalidate>
        ${fp ? `<p class="small">Enter your account’s email address and we’ll send you a link to set a new password.</p>` : ""}
        <label class="lbl" for="au-e">Email</label>
        <input id="au-e" type="email" required autocomplete="email" inputmode="email" value="${esc(email)}" placeholder="you@example.com">
        ${fp ? "" : `<label class="lbl" for="au-p">Password</label>
        <div class="pwrow"><input id="au-p" type="password" required minlength="8" autocomplete="${up ? "new-password" : "current-password"}" placeholder="${up ? "At least 8 characters" : "Your password"}"><button type="button" class="pwshow" aria-label="Show password">Show</button></div>`}
        ${up ? `<label class="lbl" for="au-p2">Confirm password</label><input id="au-p2" type="password" required minlength="8" autocomplete="new-password" placeholder="Type it again">` : ""}
        <button class="btn primary big">${fp ? "Send reset link" : up ? "Create account" : "Sign in"}</button>
        <p class="small authmsg" role="status" aria-live="polite"></p>
        ${mode === "in" ? `<p class="small authalt"><button type="button" class="linkbtn" data-m="forgot">Forgot password?</button></p>` : ""}
        ${fp ? `<p class="small authalt"><button type="button" class="linkbtn" data-m="in">Back to sign in</button></p>` : ""}
      </form>`;
    host.querySelectorAll("[data-m]").forEach((b) => (b.onclick = () => { email = $("#au-e", host).value; mode = b.dataset.m; draw(); $(mode === "forgot" || !email ? "#au-e" : "#au-p", host)?.focus(); }));
    host.querySelector(".pwshow")?.addEventListener("click", (e) => {
      const show = e.target.textContent === "Show";
      host.querySelectorAll("input[type=password],input[data-pw]").forEach((i) => { i.type = show ? "text" : "password"; i.dataset.pw = "1"; });
      e.target.textContent = show ? "Hide" : "Show"; e.target.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
    host.querySelector("form").onsubmit = async (e) => {
      e.preventDefault();
      const msg = $(".authmsg", host), btn = host.querySelector(".btn.primary");
      const say = (t, kind = "err") => { msg.textContent = t; msg.className = "small authmsg " + kind; };
      const em = $("#au-e", host).value.trim(), pw = $("#au-p", host)?.value || "", pw2 = $("#au-p2", host)?.value || "";
      if (!EMAIL_RE.test(em)) { say("Please enter a valid email address."); return; }
      if (mode !== "forgot" && pw.length < 8) { say(mode === "up" ? "Please choose a password of at least 8 characters." : "Please enter your password."); return; }
      if (mode === "up" && pw !== pw2) { say("The two passwords don’t match."); return; }
      btn.disabled = true; say(mode === "forgot" ? "Sending…" : mode === "up" ? "Creating your account…" : "Signing in…", "");
      try {
        if (mode === "in") { await A.signIn(em, pw); say("Signed in.", "ok"); }
        else if (mode === "up") {
          const r = await A.signUp(em, pw);
          if (r.confirm) { email = em; host.innerHTML = `<p class="small"><b>Check your email.</b> We sent a confirmation link to ${esc(em)}. Open it, then come back and sign in.</p><p class="small"><button type="button" class="linkbtn" id="toIn">Go to sign in</button></p>`; $("#toIn", host).onclick = () => { mode = "in"; draw(); }; return; }
          say("Account created.", "ok");
        } else {
          await A.sendReset(em);
          host.innerHTML = `<p class="small"><b>Check your email.</b> If there’s an account for ${esc(em)}, we’ve sent a link to set a new password. It expires after an hour.</p><p class="small"><button type="button" class="linkbtn" id="toIn">Back to sign in</button></p>`;
          $("#toIn", host).onclick = () => { email = em; mode = "in"; draw(); }; return;
        }
      } catch (err) { say(err.message); btn.disabled = false; }
    };
  };
  draw();
}
export function signInDialog(prefill = "", mode = "in") {
  const body = modal("Sign in", `<div id="authDlg"></div>
    <p class="faint small" style="margin-top:14px">Your profiles, notes and reading plans are saved to your account and available on any device.${S.profiles().length && !S.signedIn() ? " After signing in you can copy this device’s profiles into your account." : ""}</p>`);
  authForm($("#authDlg", body), { mode, email: prefill });
  $("#au-e", body).focus();
}
// After opening a "reset your password" email
export function setPasswordDialog() {
  const body = modal("Set a new password", `<form id="spf" novalidate>
    <label class="lbl" for="sp1">New password</label><input id="sp1" type="password" minlength="8" autocomplete="new-password" placeholder="At least 8 characters" style="width:100%">
    <label class="lbl" for="sp2" style="margin-top:10px;display:block">Confirm new password</label><input id="sp2" type="password" minlength="8" autocomplete="new-password" style="width:100%">
    <button class="btn primary big" style="margin-top:14px">Save new password</button>
    <p class="small authmsg" role="status" aria-live="polite"></p></form>`);
  $("#sp1", body).focus();
  $("#spf", body).onsubmit = async (e) => {
    e.preventDefault(); const m = $(".authmsg", body), a = $("#sp1", body).value, b = $("#sp2", body).value;
    if (a.length < 8) { m.textContent = "Please choose a password of at least 8 characters."; m.className = "small authmsg err"; return; }
    if (a !== b) { m.textContent = "The two passwords don’t match."; m.className = "small authmsg err"; return; }
    try { await A.setPassword(a); closeModal(); toast("Password updated"); } catch (err) { m.textContent = err.message; m.className = "small authmsg err"; }
  };
}

function editDlg(id, done) {
  const p = id ? S.profiles().find((x) => x.id === id) : null;
  const body = modal(p ? "Edit profile" : "Add profile", `<form id="pf" autocomplete="off">
    <label class="lbl" for="pfn">Name</label><input id="pfn" required maxlength="24" value="${esc(p?.name || "")}" style="width:100%">
    <p class="lbl" style="margin-top:14px">Photo</p>
    <div class="photofield"></div>
    <p class="lbl" style="margin-top:14px">Colour</p>
    <div class="swatches" role="radiogroup" aria-label="Profile colour">${S.COLORS.map((c, i) => `<label><input type="radio" name="pc" value="${c}" ${(p ? p.color === c : i === S.profiles().length % S.COLORS.length) ? "checked" : ""}><span style="--av:${c}"></span></label>`).join("")}</div>
    <div class="row" style="margin-top:18px;justify-content:space-between"><button class="btn primary">${p ? "Save" : "Add profile"}</button>${p ? `<button type="button" class="btn danger" id="pdel">Delete profile</button>` : ""}</div>
    ${p ? `<p class="faint small" id="pdw" hidden style="margin-top:10px">This permanently deletes ${esc(p.name)}’s bookmarks, highlights, notes, collections and plans on this device. Tap “Delete” again to confirm.</p>` : ""}
  </form>`);
  const getPhoto = photoField($("#pf", body), p);
  $("#pfn", body).focus();
  $("#pf", body).onsubmit = (e) => {
    e.preventDefault();
    const name = $("#pfn", body).value.trim(); const color = body.querySelector("input[name=pc]:checked")?.value;
    if (!name) return;
    if (p) S.updateProfile(p.id, { name, color, photo: getPhoto() }); else S.createProfile(name, color, getPhoto());
    closeModal(); done();
  };
  $("#pdel", body)?.addEventListener("click", (e) => {
    if (e.target.dataset.armed !== "1") { e.target.dataset.armed = "1"; e.target.textContent = "Delete"; $("#pdw", body).hidden = false; return; }
    S.deleteProfile(p.id); closeModal(); toast(`Deleted ${p.name}`); done();
  });
}

// ---------------- Home dashboard ----------------
export async function home(main) {
  const me = S.currentProfile();
  const hr = new Date().getHours();
  const hello = hr < 5 ? "Good evening" : hr < 12 ? "Good morning" : hr < 18 ? "Good afternoon" : "Good evening";
  const last = S.pref("last", null);
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  const vref = DAILY[day % DAILY.length];
  const plans = S.list("plan");
  const rd = S.readMap();
  const counts = { bookmarks: S.list("bookmark").length, highlights: S.list("highlight").length, notes: S.list("note").length, chapters: Object.keys(rd).length };
  const contB = last && D.BOOK[last.b] ? last : null;
  main.innerHTML = `<div class="wrap home">
    <header class="home-head">
      <div><p class="lbl">${esc(new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" }))}</p>
      <h1>${hello}, ${esc(me?.name || "reader")}.</h1></div>
    </header>
    <div class="home-top">
      <a class="card cont" href="${contB ? `#read-${contB.b}-${contB.c}` : "#read-GEN-1"}">
        <p class="lbl">${contB ? "Continue reading" : "Start reading"}</p>
        <h2>${esc(contB ? D.fmt({ b: contB.b, c: contB.c }) : "Genesis 1")}</h2>
        <p class="scripture-inline snippet" id="contTx"></p>
        ${contB ? `<div class="prog" title="Chapters read in ${esc(D.BOOK[contB.b].name)}"><i style="width:${bookPct(contB.b, rd)}%"></i></div><p class="small muted">${bookRead(contB.b, rd)} of ${D.chapters(contB.b)} chapters of ${esc(D.BOOK[contB.b].name)} read</p>` : `<p class="small muted">Or begin with <span class="u">John 1</span> or <span class="u">Psalm 23</span>. Tap any verse to study it.</p>`}
        <span class="go" aria-hidden="true">→</span>
      </a>
      <article class="card votd">
        <p class="lbl">Verse for today</p>
        <blockquote class="scripture-inline" id="votd">…</blockquote>
        <div class="row" style="justify-content:space-between"><a href="${D.hashOf(vref)}"><strong>${esc(D.fmt(vref))}</strong></a><a class="small" href="#connections-${vref.split("-")[0].replace(/\./g, "-")}">Connections →</a></div>
        <p class="faint small">${esc(D.META.translation.name)}</p>
      </article>
    </div>
    ${plans.length ? `<section class="home-sec"><div class="row" style="justify-content:space-between"><h2>Today’s reading</h2><a href="#library-plans">All plans →</a></div><div class="plancards" id="plans"></div></section>` : ""}
    <section class="home-sec">
      <h2>Study tools</h2>
      <div class="tiles home-tiles">
        <a href="#search"><b>Search</b><span>Words, phrases, people, places and Hebrew or Greek terms.</span></a>
        <a href="#connections"><b>Connections</b><span>How passages quote, echo and develop one another.</span></a>
        <a href="#people"><b>People</b><span>Family trees and every passage that mentions them.</span></a>
        <a href="#places"><b>Places</b><span>An interactive map of the biblical world.</span></a>
        <a href="#timeline"><b>Timeline</b><span>Events and when each book was written, with certainty shown.</span></a>
        <a href="#themes"><b>Themes</b><span>Trace covenant, resurrection, wisdom and more.</span></a>
        <a href="#languages"><b>Languages</b><span>Every Hebrew and Greek word, with lexicon and concordance.</span></a>
        <a href="#manuscripts"><b>Manuscripts</b><span>Dead Sea Scrolls, Septuagint, codices and variants.</span></a>
      </div>
    </section>
    <section class="home-sec">
      <div class="row" style="justify-content:space-between"><h2>${esc(me?.name ? me.name + "’s library" : "Your library")}</h2><a href="#library">Open library →</a></div>
      <div class="stats">
        <a href="#library-bookmarks"><b>${fmtN(counts.bookmarks)}</b><span>Bookmarks</span></a>
        <a href="#library-highlights"><b>${fmtN(counts.highlights)}</b><span>Highlights</span></a>
        <a href="#library-notes"><b>${fmtN(counts.notes)}</b><span>Notes</span></a>
        <a href="#library-progress"><b>${fmtN(counts.chapters)}</b><span>Chapters read</span></a>
      </div>
      ${plans.length ? "" : `<p class="small muted" style="margin-top:12px">Tip: <a href="#library-plans">start a reading plan</a>, such as the Gospels in 30 days, the New Testament in 90 or the whole Bible in a year.</p>`}
    </section>
  </div>`;
  // fill text
  D.text(D.rangeOf(vref)).then((t) => { $("#votd").textContent = t; }).catch(() => { $("#votd").textContent = ""; });
  const cb = contB || { b: "GEN", c: 1 };
  D.verses(cb.b, cb.c).then((vs) => { const el = $("#contTx"); if (el) el.textContent = (vs[1] || "").slice(0, 170) + ((vs[1] || "").length > 170 ? "…" : ""); }).catch(() => {});
  if (plans.length) {
    const L = await import("./library.js");
    $("#plans").innerHTML = plans.map((p) => {
      const days = L.planDays(p); const done = p.done || {};
      const next = days.findIndex((_, i) => !done[i]);
      const nDone = days.filter((_, i) => done[i]).length;
      if (next < 0) return `<div class="card"><p class="lbl">${esc(p.name)}</p><p><strong>Plan complete.</strong></p></div>`;
      return `<a class="card" href="#read-${days[next][0].replace(".", "-")}"><p class="lbl">${esc(p.name)} · day ${next + 1} of ${days.length}</p><h3>${esc(L.rangeLabel(days[next]))}</h3><div class="prog"><i style="width:${(nDone / days.length) * 100}%"></i></div></a>`;
    }).join("");
  }
  return { title: "Home" };
}
function bookRead(b, rd) { let n = 0; for (let c = 1; c <= D.chapters(b); c++) if (rd[`${b}.${c}`]) n++; return n; }
function bookPct(b, rd) { return (bookRead(b, rd) / Math.max(1, D.chapters(b))) * 100; }
