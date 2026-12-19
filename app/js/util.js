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

// ---- profile avatars: a photo when there is one, otherwise initials on the profile colour
const okPhoto = (u) => typeof u === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
const initialsOf = (name) => (String(name || "?").trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2) || "?").toUpperCase();
export function avatarHTML(p, size = "") {
  if (!p) return "";
  const img = okPhoto(p.photo) ? `<img src="${p.photo}" alt="">` : esc(initialsOf(p.name));
  return `<span class="avatar ${size}${okPhoto(p.photo) ? " photo" : ""}" style="--av:${esc(p.color)}" aria-hidden="true">${img}</span>`;
}
// Read an image file, crop it to a centred square and shrink it so it fits in browser storage.
export async function photoFromFile(file, px = 192) {
  if (!file || !/^image\//.test(file.type)) throw new Error("Choose an image file (JPEG, PNG, HEIC or WebP).");
  if (file.size > 25 * 1024 * 1024) throw new Error("That image is too large (over 25 MB).");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, bad) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => bad(new Error("This image format can't be read by your browser.")); i.src = url; });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const c = document.createElement("canvas"); c.width = c.height = px;
    const g = c.getContext("2d"); g.imageSmoothingQuality = "high";
    g.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, px, px);
    return c.toDataURL("image/jpeg", 0.85);
  } finally { URL.revokeObjectURL(url); }
}

// ---- theme: a device-wide setting ("auto" follows the system), shared by every profile
const THEME = "scripture.theme";
export function getTheme() { try { return localStorage.getItem(THEME) || "auto"; } catch { return "auto"; } }
export function setTheme(t) {
  try { localStorage.setItem(THEME, t); } catch {}
  const r = document.documentElement;
  if (t === "auto") r.removeAttribute("data-theme"); else r.setAttribute("data-theme", t);
  dispatchEvent(new CustomEvent("themechange", { detail: t }));
}
export const effectiveTheme = () => { const t = getTheme(); return t !== "auto" ? t : matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"; };
