// Chat: a floating button (the logo) that opens a panel with two tabs.
//  - Ask: questions about anything in the app. Inside Claude, answered by the AI assistant with
//    checked citations. On the public site there is no AI service, so answers come straight
//    from the app's data (passages, people, places, themes, words, timeline) and say so.
//  - Group chat: one open room for everyone signed in (public site, Supabase Realtime).
import * as D from "./data.js";
import * as S from "./store.js";
import * as A from "./account.js";
import * as AI from "./ai.js";
import { $, esc, toast, avatarHTML } from "./util.js";

const LOGO = `<svg viewBox="227 137 787 986" aria-hidden="true"><g fill="currentColor"><path d="M540 258L607 215V535H237L300 470H540Z"/><path d="M643 192L713 147V470H1004L936 535H643Z"/><path d="M312 567H607V1070L540 1113V631H247Z"/><path d="M643 567H996L930 631H713V1015L643 1057Z"/></g></svg>`;
const SUGGEST = ["Who was Melchizedek?", "Where is Bethel?", "What does “covenant” mean?", "John 3:16", "When was Mark written?", "hesed"];

let panel, fab, tab = "ask", open = false, aiOK = null;
const askLog = []; // [{who:"me"|"bot", html|text, ai}]
let groupUnsub = null, groupMsgs = [], groupLoaded = false;

export function initChat() {
  fab = $("#chatFab"); if (!fab) return;
  fab.innerHTML = LOGO;
  fab.onclick = () => toggle(true);
  addEventListener("keydown", (e) => { if (e.key === "Escape" && open && !document.querySelector("#modal:not([hidden])")) toggle(false); });
  S.onChange(() => { if (open && tab === "group") drawGroup(); });
}

function build() {
  panel = document.createElement("section");
  panel.id = "chatPanel"; panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Chat"); panel.hidden = true;
  panel.innerHTML = `
    <header class="chat-head">
      <span class="chat-logo">${LOGO}</span>
      <div class="seg chat-tabs" role="tablist" aria-label="Chat mode">
        <button role="tab" data-tab="ask" aria-selected="true">Ask</button>
        <button role="tab" data-tab="group" aria-selected="false">Group chat</button>
      </div>
      <button class="chat-x" aria-label="Close chat" title="Close (Esc)">×</button>
    </header>
    <div class="chat-body" id="chatBody" aria-live="polite"></div>
    <form class="chat-input" id="chatForm" autocomplete="off">
      <textarea id="chatText" rows="1" placeholder="Ask a question…" aria-label="Message"></textarea>
      <button class="chat-send" aria-label="Send"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12l16-8-6 16-2.5-6.5z" fill="currentColor"/></svg></button>
    </form>`;
  document.body.append(panel);
  panel.querySelector(".chat-x").onclick = () => toggle(false);
  panel.querySelector(".chat-tabs").onclick = (e) => { const b = e.target.closest("[data-tab]"); if (b) setTab(b.dataset.tab); };
  const ta = $("#chatText");
  ta.addEventListener("input", () => { ta.style.height = "auto"; ta.style.height = Math.min(ta.scrollHeight, 140) + "px"; });
  ta.addEventListener("keydown", (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("#chatForm").requestSubmit(); } });
  $("#chatForm").onsubmit = (e) => { e.preventDefault(); const v = ta.value.trim(); if (!v) return; ta.value = ""; ta.style.height = "auto"; tab === "ask" ? ask(v) : post(v); };
}

function toggle(on) {
  if (!panel) build();
  open = on;
  if (on) {
    panel.hidden = false; fab.classList.add("away"); fab.setAttribute("aria-expanded", "true");
    requestAnimationFrame(() => panel.classList.add("open"));
    setTab(tab);
    setTimeout(() => $("#chatText")?.focus(), 160);
  } else {
    panel.classList.remove("open"); fab.classList.remove("away"); fab.setAttribute("aria-expanded", "false");
    setTimeout(() => { if (!open) panel.hidden = true; }, 220);
    stopGroup(); fab.focus();
  }
}

function setTab(t) {
  tab = t;
  panel.querySelectorAll("[data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === t));
  $("#chatText").placeholder = t === "ask" ? "Ask a question…" : "Message everyone…";
  if (t === "ask") { stopGroup(); drawAsk(); } else drawGroup();
}

// ---------------- Ask ----------------
async function drawAsk() {
  if (aiOK === null) aiOK = !!(await AI.sampler());
  const body = $("#chatBody");
  $("#chatForm").hidden = false;
  if (!askLog.length) {
    body.innerHTML = `<div class="chat-empty">
      <p class="chat-hello">Ask anything about the Bible text and the research in this app.</p>
      <p class="small muted">${aiOK ? "Answers come from Claude using this app’s data, with every Bible citation checked against the text. AI answers can be wrong; follow the links to check." : "On this site, answers come straight from the app’s data: passages, people, places, themes, original-language words and the timeline. Full AI answers are available when the app is opened in Claude."}</p>
      <div class="chat-sugg">${SUGGEST.map((s) => `<button class="chip" data-q="${esc(s)}">${esc(s)}</button>`).join("")}</div></div>`;
    body.querySelector(".chat-sugg").onclick = (e) => { const b = e.target.closest("[data-q]"); if (b) ask(b.dataset.q); };
    return;
  }
  body.innerHTML = "";
  for (const m of askLog) body.append(bubble(m));
  body.scrollTop = body.scrollHeight;
}
function bubble(m) {
  const el = document.createElement("div");
  el.className = "msg " + (m.who === "me" ? "me" : "bot");
  if (m.who === "me") el.textContent = m.text;
  else if (m.el) el.append(m.el);
  else el.innerHTML = m.html;
  return el;
}
async function ask(q) {
  askLog.push({ who: "me", text: q });
  const holder = document.createElement("div"); holder.innerHTML = `<p class="typing"><i></i><i></i><i></i></p>`;
  const m = { who: "bot", el: holder }; askLog.push(m);
  drawAsk();
  try {
    if (aiOK) {
      const ref = /^#read-([A-Z0-9]{3})-(\d+)-(\d+)/.exec(location.hash);
      const ctx = ref ? { ref: `${ref[1]}.${ref[2]}.${ref[3]}` } : {};
      const out = document.createElement("div");
      const res = await AI.ask(q, ctx, { onText: (t) => { holder.innerHTML = ""; holder.append(out); out.textContent = t; scrollEnd(); } });
      holder.innerHTML = `<p class="msg-tag">${AI.aiLabel("Verify against the text")}</p>`; holder.append(out);
      await AI.renderAnswer(out, res.text);
    } else {
      holder.innerHTML = await answerFromData(q);
    }
  } catch (e) { holder.innerHTML = `<p>Sorry — I couldn’t answer that (${esc(e.message || e)}).</p>`; }
  scrollEnd();
}
const scrollEnd = () => { const b = $("#chatBody"); if (b) b.scrollTop = b.scrollHeight; };

// Answers built only from the app's own data. Nothing here is generated or invented.
async function answerFromData(q) {
  const out = [];
  const r = D.parseRef(q.replace(/[?.!]+$/, ""));
  if (r) {
    const t = await D.text(r).catch(() => "");
    if (t) {
      const k = `${r.b}.${r.c}.${r.v || 1}`;
      const [cur, xr] = await Promise.all([D.curatedFor(k), D.xrefs(r.b)]);
      const nx = (xr[`${r.c}.${r.v || 1}`] || []).length;
      out.push(`<p class="msg-h">${esc(D.fmt(r))}</p><blockquote>${esc(t)}</blockquote>
        <p class="small">${cur.length ? `${cur.length} curated connection${cur.length === 1 ? "" : "s"} · ` : ""}${nx} community cross-references</p>
        <p class="links"><a href="${D.hashOf(r)}">Read in context →</a> <a href="#connections-${r.b}-${r.c}-${r.v || 1}">Connections →</a></p>`);
      return wrap(out);
    }
  }
  const term = q.toLowerCase().replace(/[“”"?.!]/g, "").replace(/^(who|what|where|when|why|how)\s+(was|is|were|are|did|does|do)\s+/, "").replace(/^(tell me about|show me|find|search for|what does|meaning of|define)\s+/, "").replace(/\s+(mean|written|born|located|from)$/, "").replace(/^(the|a|an)\s+/, "").trim();
  if (term.length < 2) return wrap([`<p>Try a name, place, topic, word or reference — for example “Melchizedek”, “Bethel” or “Romans 8:28”.</p>`]);
  const [P, L, T, H] = await Promise.all([D.people(), D.places(), D.themes(), D.history()]);
  // spelling-tolerant names: Melchizedek = Melchisedec, Zion = Sion, Phinehas = Finehas…
  const key = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "").replace(/ph/g, "f").replace(/ch|c|q/g, "k").replace(/z/g, "s").replace(/y/g, "i").replace(/(.)\1+/g, "$1");
  const tk = key(term);
  const eq = (s) => key(s) === tk;
  const isBookQ = D.books().some((b) => term.includes(b.name.toLowerCase())) && /written|date|author|when|who wrote/.test(q.toLowerCase());
  const ppl = P.filter((p) => eq(p.name) || (p.aka || []).some(eq)).slice(0, 3);
  for (const p of ppl) out.push(`<p class="msg-h">${esc(p.name)} <span class="faint">· person · ${p.n} verses</span></p>${p.desc ? `<p class="small">${esc(p.desc.slice(0, 320))}${p.desc.length > 320 ? "…" : ""}</p><p class="src">Easton’s Bible Dictionary (1897)</p>` : ""}<p class="links"><a href="#person-${p.id.replace(/_/g, "-")}">Profile and family →</a>${p.refs[0] ? ` <a href="${D.hashOf(p.refs[0])}">First mention: ${esc(D.fmt(p.refs[0]))}</a>` : ""}</p>`);
  const pls = L.filter((p) => eq(p.name) || eq(String(p.name).replace(/\s*\(.*\)\s*$/, ""))).sort((a, b) => b.n - a.n).slice(0, 2);
  for (const p of pls) out.push(`<p class="msg-h">${esc(p.name)} <span class="faint">· place${p.type ? " · " + esc(p.type) : ""} · ${p.n} verses</span></p>${p.note ? `<p class="small">Modern location: ${esc(p.note)}</p>` : ""}${p.desc ? `<p class="small">${esc(p.desc.slice(0, 260))}${p.desc.length > 260 ? "…" : ""}</p><p class="src">Easton’s Bible Dictionary (1897)</p>` : ""}<p class="links"><a href="#place-${p.id.replace(/_/g, "-")}">On the map →</a></p>`);
  const th = T.items.filter((t) => eq(t.name) || t.words.includes(term)).slice(0, 2);
  for (const t of th) out.push(`<p class="msg-h">${esc(t.name)} <span class="faint">· theme</span></p><p class="small">${esc(t.summary)}</p><p class="links"><a href="#theme-${t.id}">Trace the theme →</a> <a href="${D.hashOf(t.keys[0][0])}">First key passage: ${esc(D.fmt(t.keys[0][0]))}</a></p><p class="src">Editorial, awaiting review</p>`);
  const books = isBookQ ? D.books().filter((b) => term.includes(b.name.toLowerCase())).sort((a, b) => b.name.length - a.name.length) : [];
  for (const b of books.slice(0, 1)) out.unshift(`<p class="msg-h">${esc(b.name)} <span class="faint">· when it was written</span></p><p class="small">${esc(b.composed)} <span class="tag ${b.status === "debated" ? "warn" : "data"}">${esc(b.status)}</span></p><p class="small">${esc(b.author)}</p><p class="links"><a href="#read-${b.id}-1">Open ${esc(b.name)} →</a> <a href="#timeline">Timeline →</a></p>`);
  const ev = H.timeline.filter((e) => e.title.toLowerCase().includes(term)).slice(0, 2);
  for (const e of ev) out.push(`<p class="msg-h">${esc(e.title)} <span class="faint">· timeline · ${esc(e.status)}</span></p><p class="small">${esc(e.note)}</p><p class="links"><a href="#timeline">Open the timeline →</a></p>`);
  if (!isBookQ) {
    const [Hx, Gx] = await Promise.all([D.lex("H"), D.lex("G")]);
    const words = [];
    const tl = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f\u0591-\u05c7.'ʼ’-]/g, "").replace(/^ch/, "h").replace(/kh/g, "h");
    const tt = tl(term);
    for (const L2 of [Hx, Gx]) for (const [id, e] of Object.entries(L2)) { if ((tl(e[1]) === tt || e[3].toLowerCase().split(/[ ,;:/]+/).includes(term)) && !words.some(([, w]) => w[0] === e[0] && w[3] === e[3])) words.push([id, e]); if (words.length >= 4) break; }
    if (words.length) out.push(`<p class="msg-h">Original-language words</p><ul>${words.map(([id, e]) => `<li><a href="#word-${esc(id)}"><span lang="${id[0] === "H" ? "he" : "grc"}">${esc(e[0])}</span> <em>${esc(e[1])}</em></a> — ${esc(e[3])}</li>`).join("")}</ul><p class="src">STEPBible lexicons (CC BY)</p>`);
  }
  if (term.length >= 3 && !isBookQ) {
    const all = await D.allVerses();
    const re = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "i");
    const hits = []; for (const [k, t] of all) if (re.test(t)) { hits.push([k, t]); }
    if (hits.length) out.push(`<p class="msg-h">In the text <span class="faint">· ${hits.length.toLocaleString()} verse${hits.length === 1 ? "" : "s"}</span></p><ul>${hits.slice(0, 3).map(([k, t]) => `<li><a href="${D.hashOf(k)}">${esc(D.fmt(k))}</a> ${esc(t.length > 140 ? t.slice(0, 140) + "…" : t)}</li>`).join("")}</ul><p class="links"><a href="#search" data-search="${esc(term)}">See all in Search →</a></p>`);
  }
  if (!out.length) return wrap([`<p>I couldn’t find “${esc(term)}” in the app’s data. Try a name, place, topic, Hebrew or Greek word, or a reference like “Romans 8:28”.</p>`]);
  return wrap(out);
}
function wrap(parts) {
  return parts.join(`<hr>`) + `<p class="msg-foot">From the app’s data${aiOK ? "" : " · no AI on this site"}</p>`;
}
// "See all in Search" carries the term
document.addEventListener("click", (e) => { const a = e.target.closest?.("[data-search]"); if (a) sessionStorage.setItem("scripture.q", a.dataset.search); });

// ---------------- Group chat ----------------
function stopGroup() { groupUnsub?.(); groupUnsub = null; groupLoaded = false; }
async function drawGroup() {
  const body = $("#chatBody"), form = $("#chatForm");
  if (!A.available()) {
    form.hidden = true;
    body.innerHTML = `<div class="chat-empty"><p class="chat-hello">Group chat</p><p class="small muted">The group chat lives on the public site, where people sign in with their email. <a href="https://jrotenai.github.io/MyScripture/" target="_blank" rel="noopener">Open the public site →</a></p></div>`;
    return;
  }
  if (!S.signedIn()) {
    form.hidden = true;
    body.innerHTML = `<div class="chat-empty"><p class="chat-hello">Join the conversation</p><p class="small muted">The group chat is one open room for everyone who uses Scripture. Sign in to read and post — we’ll email you a link, no password needed.</p><button class="btn primary" id="chatSignin">Sign in</button></div>`;
    $("#chatSignin").onclick = async () => (await import("./home.js")).signInDialog();
    return;
  }
  form.hidden = false;
  if (!groupLoaded) {
    groupLoaded = true;
    body.innerHTML = `<p class="muted small" style="padding:16px">Loading messages…</p>`;
    try {
      groupMsgs = await A.chatHistory(100);
      groupUnsub?.();
      groupUnsub = A.chatSubscribe((row) => { if (!groupMsgs.some((m) => m.id === row.id)) { groupMsgs.push(row); renderGroup(true); } }, (id) => { groupMsgs = groupMsgs.filter((m) => m.id !== id); renderGroup(); });
    } catch (e) { body.innerHTML = `<p class="small" style="padding:16px">Couldn’t load the group chat (${esc(e.message || e)}).</p>`; groupLoaded = false; return; }
  }
  renderGroup(true);
}
function renderGroup(toEnd) {
  const body = $("#chatBody"); if (!body || tab !== "group") return;
  const me = A.user()?.id;
  const atEnd = body.scrollHeight - body.scrollTop - body.clientHeight < 60;
  let lastDay = "";
  body.innerHTML = `<p class="chat-rules">One open room for everyone signed in. Be kind and stay on topic; anyone can read what you post.</p>` + (groupMsgs.length ? "" : `<p class="small muted" style="text-align:center;padding:24px 0">No messages yet. Say hello!</p>`) + groupMsgs.map((m) => {
    const d = new Date(m.created_at); const day = d.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
    const sep = day !== lastDay ? `<p class="chat-day">${esc(day)}</p>` : ""; lastDay = day;
    const mine = m.user_id === me;
    return `${sep}<div class="gmsg${mine ? " mine" : ""}" data-id="${m.id}">${mine ? "" : avatarHTML({ name: m.author_name, color: m.author_color || "#4f5b5e" }, "sm")}<div><p class="gmeta">${mine ? "You" : esc(m.author_name)} · ${esc(d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }))}${mine ? ` <button class="gdel" data-del="${m.id}" aria-label="Delete message">Delete</button>` : ""}</p><p class="gbody"></p></div></div>`;
  }).join("");
  // message text goes in as text, never as HTML
  body.querySelectorAll(".gmsg").forEach((el) => { const m = groupMsgs.find((x) => String(x.id) === el.dataset.id); el.querySelector(".gbody").textContent = m.body; });
  body.onclick = async (e) => {
    const b = e.target.closest("[data-del]"); if (!b) return;
    if (b.dataset.armed !== "1") { b.dataset.armed = "1"; b.textContent = "Tap again to delete"; return; }
    try { await A.chatDelete(+b.dataset.del); groupMsgs = groupMsgs.filter((m) => m.id !== +b.dataset.del); renderGroup(); } catch (err) { toast("Couldn’t delete: " + (err.message || err)); }
  };
  if (toEnd || atEnd) body.scrollTop = body.scrollHeight;
}
async function post(text) {
  const p = S.currentProfile();
  try { const row = await A.chatPost(p?.name || "Reader", p?.color, text.slice(0, 1000)); if (!groupMsgs.some((m) => m.id === row.id)) groupMsgs.push(row); renderGroup(true); }
  catch (e) { toast(e.message || "Couldn’t send"); $("#chatText").value = text; }
}
