// Landing: "Who's reading?" profile picker (Netflix-style) and the Home dashboard.
import * as D from "./data.js";
import * as S from "./store.js";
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
    await Promise.race([S.ready, new Promise((r) => setTimeout(r, 4000))]);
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
      <p class="muted">${manage ? "Tap a profile to rename it, change its colour or remove it." : "Each profile keeps its own bookmarks, highlights, notes, plans and settings on this device."}</p>
      <ul class="who-grid" role="list">
        ${ps.map((p) => `<li><button class="who-tile${manage ? " editing" : ""}" data-p="${esc(p.id)}" aria-label="${manage ? "Edit" : "Open"} ${esc(p.name)}">${avatar(p, "xl")}${manage ? `<span class="who-edit" aria-hidden="true">✎</span>` : ""}<span class="who-name">${esc(p.name)}</span></button></li>`).join("")}
        ${!manage && ps.length < 8 ? `<li><button class="who-tile add" id="addP" aria-label="Add a profile"><span class="avatar xl plus" aria-hidden="true">+</span><span class="who-name">Add profile</span></button></li>` : ""}
      </ul>
      <button class="btn ${manage ? "primary" : ""}" id="manage">${manage ? "Done" : "Manage profiles"}</button>
      <p class="faint small who-note">Profiles are for sharing a device, not for privacy: there is no password, and anyone using this browser can open them.</p>
    </section>`;
    main.querySelector(".who-grid").onclick = (e) => {
      const t = e.target.closest("[data-p]");
      if (t) { if (manage) editDlg(t.dataset.p, draw); else { S.switchProfile(t.dataset.p); gate(false); goTo(next); } return; }
      if (e.target.closest("#addP")) editDlg(null, draw);
    };
    $("#manage").onclick = () => { manage = !manage; draw(); };
  };
  draw();
  return { title: "Who’s reading?", cleanup: () => { off(); gate(false); } };
}

function welcome(main, next) {
  main.innerHTML = `<section class="welcome">
    <div class="welcome-hero">
      <h1>Read the Bible closely, with everything around it.</h1>
      <p class="lede">A reading and research companion: the text first, then the original Hebrew and Greek, the people and places, how passages echo one another, and how ideas develop — every source named, every uncertainty shown.</p>

    </div>
    <form class="welcome-card" id="np" autocomplete="off">
      <h2>Who’s reading?</h2>
      <p class="small muted">Create a profile to keep your bookmarks, notes and reading plans. Others on this device can add their own.</p>
      <label class="lbl" for="pn">Your name</label>
      <input id="pn" required maxlength="24" placeholder="e.g. Sarah" autocomplete="given-name">
      <p class="lbl" style="margin-top:14px">Photo</p>
      <div class="photofield"></div>
      <p class="lbl" style="margin-top:14px">Colour</p>
      <div class="swatches" role="radiogroup" aria-label="Profile colour">${S.COLORS.map((c, i) => `<label><input type="radio" name="pc" value="${c}" ${i === 0 ? "checked" : ""}><span style="--av:${c}"></span></label>`).join("")}</div>
      <button class="btn primary big" style="margin-top:18px">Start reading</button>
      <p class="faint small" style="margin-top:12px">Saved only in this browser. No account or password.</p>
    </form>
    <ul class="welcome-points">
        <li><b>Read</b><span>Any book and chapter across Jewish, Protestant, Catholic and Orthodox canons.</span></li>
        <li><b>Study</b><span>Tap a verse for context, original words, connections and notes.</span></li>
        <li><b>Explore</b><span>People, maps, a timeline, manuscripts and themes.</span></li>
      </ul>
  </section>`;
  const getPhoto = photoField($("#np"), null);
  $("#pn").focus();
  $("#np").onsubmit = (e) => {
    e.preventDefault();
    const p = S.createProfile($("#pn").value, main.querySelector("input[name=pc]:checked")?.value, getPhoto());
    S.switchProfile(p.id); gate(false); goTo(next);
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
      <button class="btn sm" id="switchP">${me ? avatar(me, "sm") : ""} Switch profile</button>
    </header>
    <div class="home-top">
      <a class="card cont" href="${contB ? `#read-${contB.b}-${contB.c}` : "#read-GEN-1"}">
        <p class="lbl">${contB ? "Continue reading" : "Start reading"}</p>
        <h2>${esc(contB ? D.fmt({ b: contB.b, c: contB.c }) : "Genesis 1")}</h2>
        <p class="scripture-inline snippet" id="contTx"></p>
        ${contB ? `<div class="prog" title="Chapters read in ${esc(D.BOOK[contB.b].name)}"><i style="width:${bookPct(contB.b, rd)}%"></i></div><p class="small muted">${bookRead(contB.b, rd)} of ${D.chapters(contB.b)} chapters of ${esc(D.BOOK[contB.b].name)} read</p>` : `<p class="small muted">Or begin with <span class="u">John 1</span> or <span class="u">Psalm 23</span> — tap a verse any time to study it.</p>`}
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
      <h2>Go deeper</h2>
      <div class="tiles home-tiles">
        <a href="#search"><b>Search</b><span>Words, phrases, people, places and Hebrew or Greek terms.</span></a>
        <a href="#connections"><b>Connections</b><span>How passages quote, echo and develop one another.</span></a>
        <a href="#people"><b>People</b><span>Family trees and every passage that mentions them.</span></a>
        <a href="#places"><b>Places</b><span>An interactive map of the biblical world.</span></a>
        <a href="#timeline"><b>Timeline</b><span>Events and when each book was written, with certainty shown.</span></a>
        <a href="#themes"><b>Themes</b><span>Trace covenant, resurrection, wisdom and more.</span></a>
        <a href="#languages"><b>Original languages</b><span>Every Hebrew and Greek word, with lexicon and concordance.</span></a>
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
      ${plans.length ? "" : `<p class="small muted" style="margin-top:12px">Tip: <a href="#library-plans">start a reading plan</a> — the Gospels in 30 days, the New Testament in 90, or the whole Bible in a year.</p>`}
    </section>
  </div>`;
  $("#switchP").onclick = () => { location.hash = "profiles"; };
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
