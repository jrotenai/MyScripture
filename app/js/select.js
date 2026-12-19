// Styled dropdowns. Every <select> in the app is shown as a button with a list that opens
// below it (or above, when there isn't room), animated open and closed. The real <select>
// stays in the page, hidden, and keeps its value and change events, so the rest of the app
// works with it exactly as before. Keyboard: arrows, Home/End, Enter/Space, Esc, Tab, and
// typing letters to jump.
const CHEV = `<svg class="xsel-chev" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 6l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
let uid = 0, openState = null;

export function enhanceSelects(root = document) {
  root.querySelectorAll("select:not([data-native]):not([data-xsel])").forEach(enhance);
}
export function watchSelects() {
  enhanceSelects();
  new MutationObserver((muts) => {
    for (const m of muts) for (const n of m.addedNodes) {
      if (n.nodeType !== 1) continue;
      if (n.matches?.("select")) enhance(n); else if (n.querySelector?.("select")) enhanceSelects(n);
    }
  }).observe(document.body, { childList: true, subtree: true });
}

function labelFor(sel) {
  if (sel.getAttribute("aria-label")) return { label: sel.getAttribute("aria-label") };
  const l = sel.id && document.querySelector(`label[for="${CSS.escape(sel.id)}"]`) || sel.closest("label");
  return l ? { el: l } : { label: "" };
}

function enhance(sel) {
  if (sel.dataset.xsel) return;
  sel.dataset.xsel = "1";
  const id = "xsel" + ++uid;
  const natural = sel.offsetWidth; // the browser's own width for this dropdown (widest option)
  const wrap = document.createElement("span");
  wrap.className = "xsel";
  if (sel.getAttribute("style")) { wrap.setAttribute("style", sel.getAttribute("style")); sel.removeAttribute("style"); }
  if (natural) wrap.style.setProperty("--w", natural + 24 + "px");
  sel.parentNode.insertBefore(wrap, sel);
  wrap.append(sel);
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "xsel-btn"; btn.id = id;
  btn.setAttribute("aria-haspopup", "listbox"); btn.setAttribute("aria-expanded", "false");
  btn.innerHTML = `<span class="xsel-val"></span>${CHEV}`;
  wrap.append(btn);
  sel.tabIndex = -1; sel.setAttribute("aria-hidden", "true");
  const lab = labelFor(sel);
  if (lab.el) { if (!lab.el.id) lab.el.id = id + "-l"; btn.setAttribute("aria-labelledby", lab.el.id + " " + id); lab.el.addEventListener("click", (e) => { if (e.target === lab.el) { e.preventDefault(); btn.focus(); } }); }
  else if (lab.label) btn.setAttribute("aria-label", lab.label);

  const sync = () => {
    const o = sel.options[sel.selectedIndex];
    btn.querySelector(".xsel-val").textContent = o ? o.textContent : "";
    btn.classList.toggle("placeholder", !o || o.value === "");
    btn.disabled = sel.disabled; wrap.classList.toggle("disabled", sel.disabled);
  };
  // keep the button in step when code changes the select (value, options, disabled)
  for (const prop of ["value", "selectedIndex"]) {
    const d = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, prop);
    Object.defineProperty(sel, prop, { configurable: true, get() { return d.get.call(this); }, set(v) { d.set.call(this, v); sync(); } });
  }
  new MutationObserver(sync).observe(sel, { childList: true, subtree: true, attributes: true, attributeFilter: ["disabled"] });
  sel.addEventListener("change", sync);
  sync();

  btn.addEventListener("click", () => (openState?.sel === sel ? close() : open(sel, btn)));
  btn.addEventListener("keydown", (e) => {
    if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) { e.preventDefault(); open(sel, btn); }
  });
}

function open(sel, btn) {
  close(true);
  const list = document.createElement("div");
  list.className = "xsel-list"; list.setAttribute("role", "listbox"); list.id = btn.id + "-list"; list.tabIndex = -1;
  if (btn.getAttribute("aria-labelledby")) list.setAttribute("aria-labelledby", btn.getAttribute("aria-labelledby"));
  let html = "", i = 0;
  const optHTML = (o) => { const idx = i++; return `<div class="xsel-opt${o.disabled ? " dis" : ""}" role="option" id="${list.id}-${idx}" data-i="${o.index}" aria-selected="${o.selected}"${o.disabled ? ' aria-disabled="true"' : ""}><span></span></div>`; };
  for (const ch of sel.children) {
    if (ch.tagName === "OPTGROUP") { html += `<div class="xsel-grp" role="presentation"></div>`; for (const o of ch.children) html += optHTML(o); }
    else html += optHTML(ch);
  }
  list.innerHTML = html;
  // labels as text, never as HTML
  let gi = 0; const groups = [...sel.querySelectorAll("optgroup")];
  list.querySelectorAll(".xsel-grp").forEach((g) => (g.textContent = groups[gi++].label));
  list.querySelectorAll(".xsel-opt").forEach((el) => (el.querySelector("span").textContent = sel.options[+el.dataset.i].textContent));
  document.body.append(list);

  // place below the box, or above when there isn't room; never wider than the screen
  const r = btn.getBoundingClientRect(), vw = innerWidth, vh = innerHeight, gap = 6;
  list.style.minWidth = r.width + "px";
  list.style.maxWidth = Math.min(Math.max(r.width, 320), vw - 16) + "px";
  const below = vh - r.bottom - gap - 12, above = r.top - gap - 12;
  const want = Math.min(list.scrollHeight, 340);
  const up = want > below && above > below;
  list.style.maxHeight = Math.max(140, Math.min(340, up ? above : below)) + "px";
  const left = Math.min(r.left, vw - list.offsetWidth - 8);
  list.style.left = Math.max(8, left) + "px";
  if (up) { list.classList.add("up"); list.style.bottom = (vh - r.top + gap) + "px"; } else list.style.top = (r.bottom + gap) + "px";

  const opts = [...list.querySelectorAll(".xsel-opt:not(.dis)")];
  let active = Math.max(0, opts.findIndex((o) => o.getAttribute("aria-selected") === "true"));
  const setActive = (n, scroll = true) => {
    active = Math.max(0, Math.min(opts.length - 1, n));
    opts.forEach((o, k) => o.classList.toggle("active", k === active));
    if (opts[active]) { list.setAttribute("aria-activedescendant", opts[active].id); if (scroll) opts[active].scrollIntoView({ block: "nearest" }); }
  };
  setActive(active);
  const choose = (el) => {
    const idx = +el.dataset.i;
    if (sel.selectedIndex !== idx) { sel.selectedIndex = idx; sel.dispatchEvent(new Event("input", { bubbles: true })); sel.dispatchEvent(new Event("change", { bubbles: true })); }
    close(); btn.focus();
  };
  list.addEventListener("click", (e) => { const el = e.target.closest(".xsel-opt:not(.dis)"); if (el) choose(el); });
  list.addEventListener("mousemove", (e) => { const el = e.target.closest(".xsel-opt:not(.dis)"); if (el) setActive(opts.indexOf(el), false); });
  let typed = "", typedT = 0;
  list.addEventListener("keydown", (e) => {
    const k = e.key;
    if (k === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
    else if (k === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
    else if (k === "Home") { e.preventDefault(); setActive(0); }
    else if (k === "End") { e.preventDefault(); setActive(opts.length - 1); }
    else if (k === "PageDown") { e.preventDefault(); setActive(active + 8); }
    else if (k === "PageUp") { e.preventDefault(); setActive(active - 8); }
    else if (k === "Enter" || k === " ") { e.preventDefault(); if (opts[active]) choose(opts[active]); }
    else if (k === "Escape") { e.preventDefault(); e.stopPropagation(); close(); btn.focus(); }
    else if (k === "Tab") { close(); }
    else if (k.length === 1 && /\S/.test(k)) {
      clearTimeout(typedT); typed += k.toLowerCase(); typedT = setTimeout(() => (typed = ""), 700);
      const hit = opts.findIndex((o) => o.textContent.trim().toLowerCase().startsWith(typed));
      if (hit >= 0) setActive(hit);
    }
  });
  btn.setAttribute("aria-expanded", "true"); btn.setAttribute("aria-controls", list.id); btn.classList.add("open");
  requestAnimationFrame(() => list.classList.add("show"));
  list.focus({ preventScroll: true });
  const outside = (e) => { if (!list.contains(e.target) && !btn.contains(e.target)) close(); };
  const onScroll = (e) => { if (!list.contains(e.target)) close(); };
  setTimeout(() => document.addEventListener("pointerdown", outside, true));
  addEventListener("scroll", onScroll, true); addEventListener("resize", close);
  openState = { sel, btn, list, off() { document.removeEventListener("pointerdown", outside, true); removeEventListener("scroll", onScroll, true); removeEventListener("resize", close); } };
}

function close(instant = false) {
  const s = openState; if (!s) return; openState = null;
  s.off();
  s.btn.setAttribute("aria-expanded", "false"); s.btn.removeAttribute("aria-controls"); s.btn.classList.remove("open");
  if (instant) { s.list.remove(); return; }
  s.list.classList.remove("show");
  setTimeout(() => s.list.remove(), 160);
}
