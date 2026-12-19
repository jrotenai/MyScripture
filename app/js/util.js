// Small helpers shared by every view.
export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const ESC = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ESC[c]);
export const debounce = (fn, ms = 200) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
export const fmtN = (n) => Number(n).toLocaleString();
export function yr(y) { return y < 0 ? `${-y} BCE` : `${y} CE`; }

let toastT;
export function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("on");
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove("on"), 2400);
}

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); toast("Copied"); }
  catch { toast("Copy was blocked by the browser"); }
}

// Modal dialog with title + body html. Returns body element.
export function modal(title, bodyHtml, { wide = false } = {}) {
  const m = $("#modal");
  m.innerHTML = `<div class="dlg" role="dialog" aria-modal="true" aria-labelledby="dlgT" ${wide ? 'style="width:min(1000px,100%)"' : ""}>
    <div class="dh"><h2 id="dlgT">${esc(title)}</h2><button class="btn ghost icon" data-close aria-label="Close">✕</button></div>
    <div class="db">${bodyHtml}</div></div>`;
  m.hidden = false;
  const prev = document.activeElement;
  const close = () => { m.hidden = true; m.innerHTML = ""; prev?.focus?.(); };
  m.onclick = (e) => { if (e.target === m || e.target.closest("[data-close]")) close(); };
  m.onkeydown = (e) => { if (e.key === "Escape") close(); };
  setTimeout(() => (m.querySelector("input,button:not([data-close])") || m.querySelector("[data-close]"))?.focus(), 30);
  m.close = close;
  return m.querySelector(".db");
}
export const closeModal = () => { const m = $("#modal"); if (!m.hidden) m.close?.(); };

// Turn a hash-safe id into a dataset id and back (dataset slugs use underscores).
export const toHash = (s) => String(s).replace(/_/g, "-");
