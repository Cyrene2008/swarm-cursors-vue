export const PERSIST_ATTRIBUTE = "data-swarm-persist";
const selector = "[" + PERSIST_ATTRIBUTE + "]";

// Subtract the union of the marked rectangles. Simply cutting an even/odd
// hole for each element would paint their intersection back in.
export function overlayClip(width, height, rectangles) {
  const holes = rectangles.map((r) => ({
    l: Math.max(0, r.left), r: Math.min(width, r.right),
    t: Math.max(0, r.top), b: Math.min(height, r.bottom),
  })).filter((h) => h.l < h.r && h.t < h.b);
  if (!holes.length) return "none";
  const edges = [...new Set([0, width, ...holes.flatMap((h) => [h.l, h.r])])].sort((a, b) => a - b);
  const visible = [];
  for (let i = 1; i < edges.length; i++) {
    const l = edges[i - 1], r = edges[i];
    const column = holes.filter((h) => h.l < r && h.r > l).sort((a, b) => a.t - b.t);
    let t = 0;
    for (const h of column) {
      if (t < h.t) visible.push({ l, r, t, b: h.t });
      t = Math.max(t, h.b);
    }
    if (t < height) visible.push({ l, r, t, b: height });
  }
  if (!visible.length) return "inset(50%)";
  if (visible.length === 1) {
    const { l, r, t, b } = visible[0];
    return `inset(${t}px ${width - r}px ${height - b}px ${l}px)`;
  }
  return 'path("' + visible.map(({ l, r, t, b }) => `M${l} ${t}H${r}V${b}H${l}Z`).join(" ") + '")';
}

function visibleRects(el, win) {
  if (win.getComputedStyle(el).visibility !== "visible") return [];
  const bounds = { left: -Infinity, top: -Infinity, right: Infinity, bottom: Infinity };
  for (let p = el; p; p = p.parentElement) {
    const s = win.getComputedStyle(p);
    if (s.display === "none" || Number(s.opacity) === 0 || s.contentVisibility === "hidden") return [];
    if (p === el || (s.overflowX === "visible" && s.overflowY === "visible")) continue;
    const r = p.getBoundingClientRect();
    const sx = p.offsetWidth ? r.width / p.offsetWidth : 1;
    const sy = p.offsetHeight ? r.height / p.offsetHeight : 1;
    if (s.overflowX !== "visible") {
      const x = r.left + p.clientLeft * sx;
      bounds.left = Math.max(bounds.left, x);
      bounds.right = Math.min(bounds.right, x + p.clientWidth * sx);
    }
    if (s.overflowY !== "visible") {
      const y = r.top + p.clientTop * sy;
      bounds.top = Math.max(bounds.top, y);
      bounds.bottom = Math.min(bounds.bottom, y + p.clientHeight * sy);
    }
  }
  return Array.from(el.getClientRects(), (r) => ({
    left: Math.max(r.left, bounds.left), top: Math.max(r.top, bounds.top),
    right: Math.min(r.right, bounds.right), bottom: Math.min(r.bottom, bounds.bottom),
  }));
}

// Both hosts cover the viewport. Read geometry before the first paint, then
// track layout, scrolling and animated transforms for the life of this veil.
export function bindPersistentClip(host) {
  const doc = host.ownerDocument, win = doc.defaultView;
  let elements = [...doc.querySelectorAll(selector)];
  let frame, previous;
  function update() {
    const w = doc.documentElement.clientWidth, h = win.innerHeight;
    const value = overlayClip(w, h, elements.flatMap((el) => visibleRects(el, win)));
    if (value !== previous) {
      host.style.setProperty("clip-path", value, "important");
      previous = value;
    }
    frame = elements.length ? win.requestAnimationFrame(update) : null;
  }
  const observer = new win.MutationObserver((records) => {
    // Edits inside the engine shadow tree are never observed here.
    if (!records.some((m) => m.type === "attributes" || [...m.addedNodes, ...m.removedNodes].some(
      (n) => n.nodeType === 1 && (n.matches(selector) || n.querySelector(selector))
    ))) return;
    elements = [...doc.querySelectorAll(selector)];
    win.cancelAnimationFrame(frame);
    update();
  });
  observer.observe(doc.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: [PERSIST_ATTRIBUTE] });
  update();
  return () => {
    win.cancelAnimationFrame(frame);
    observer.disconnect();
    host.style.removeProperty("clip-path");
  };
}
