// A themed veil shown between a route change and the start of the rebuild.
// It hides the raw new page so the visitor never sees the finished page get
// erased; the engine captures the page behind it.

const CSS = [
  ":host {",
  "  all: initial;",
  "  position: fixed;",
  "  inset: 0;",
  "  z-index: 2147482500;",
  "  display: block;",
  "  pointer-events: none;",
  "  opacity: 0;",
  "  transition: opacity .45s ease;",
  "  background: var(--bg, #fef7fb);",
  "}",
  ".glow {",
  "  position: absolute;",
  "  inset: 0;",
  "  background: radial-gradient(700px 460px at 50% 38%, rgba(255, 106, 217, .14), transparent 70%);",
  "  background: radial-gradient(700px 460px at 50% 38%, color-mix(in srgb, var(--accent, #ff6ad9) 14%, transparent), transparent 70%);",
  "}",
  ".c {",
  "  position: absolute;",
  "  left: 50%;",
  "  top: 50%;",
  "  width: 34px;",
  "  height: 34px;",
  "  transform: translate(-50%, -50%);",
  "  filter: drop-shadow(0 0 7px var(--accent, #ff6ad9));",
  "  animation: cover-bob 2.2s ease-in-out infinite;",
  "}",
  ".c svg { width: 100%; height: 100%; display: block; overflow: visible; }",
  ".c path { fill: var(--accent, #ff6ad9); stroke: #fff; stroke-width: 1.1; stroke-linejoin: round; }",
  ".line {",
  "  position: absolute;",
  "  left: 50%;",
  "  top: calc(50% + 34px);",
  "  width: 64px;",
  "  height: 2px;",
  "  transform: translateX(-50%);",
  "  border-radius: 2px;",
  "  background: linear-gradient(90deg, transparent, var(--accent, #ff6ad9), transparent);",
  "  opacity: .5;",
  "  animation: cover-line 1.8s ease-in-out infinite;",
  "}",
  "@keyframes cover-bob {",
  "  0%, 100% { transform: translate(-50%, -50%) translateY(0); }",
  "  50% { transform: translate(-50%, -50%) translateY(-5px); }",
  "}",
  "@keyframes cover-line {",
  "  0%, 100% { opacity: .25; transform: translateX(-50%) scaleX(.7); }",
  "  50% { opacity: .7; transform: translateX(-50%) scaleX(1); }",
  "}",
  "@media (prefers-reduced-motion: reduce) {",
  "  .c, .line { animation: none; }",
  "}",
].join("\n");

const SVG = [
  '<svg viewBox="0 0 24 24" aria-hidden="true">',
  '  <path d="M4.3 2.4 18.6 10.6l-6.1 1.1 3.3 6.5-3.1 1.5-3.3-6.5-4.8 3.5z"/>',
  "</svg>",
].join("");

export function createCover(options) {
  const opts = options || {};
  if (typeof document === "undefined") return null;

  const host = document.createElement("swarm-cover");
  const root = host.attachShadow({ mode: "open" });

  let sheet = null;
  try {
    if (typeof CSSStyleSheet === "function" && "adoptedStyleSheets" in root) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [sheet];
    }
  } catch (_) {}
  if (!sheet) {
    const style = document.createElement("style");
    style.textContent = CSS;
    root.appendChild(style);
  }

  const glow = document.createElement("div");
  glow.className = "glow";
  const cursor = document.createElement("div");
  cursor.className = "c";
  cursor.innerHTML = SVG;
  const line = document.createElement("div");
  line.className = "line";
  root.appendChild(glow);
  root.appendChild(cursor);
  root.appendChild(line);

  let hideTimer = null;
  let destroyed = false;

  function colors() {
    const dark =
      document.documentElement.classList.contains("dark") ||
      (document.body && document.body.classList.contains("dark"));
    host.style.setProperty("--bg", dark ? opts.dark || "#1a0f16" : opts.color || "#fef7fb");
    host.style.setProperty("--accent", opts.accent || "#ff6ad9");
  }

  function show() {
    if (destroyed) return;
    colors();
    clearTimeout(hideTimer);
    host.style.display = "block";
    host.style.opacity = "1";
  }

  function hide() {
    if (destroyed) return;
    clearTimeout(hideTimer);
    host.style.opacity = "0";
    hideTimer = setTimeout(() => {
      if (!destroyed) host.style.display = "none";
    }, 480);
  }

  function destroy() {
    if (destroyed) return;
    destroyed = true;
    clearTimeout(hideTimer);
    host.remove();
  }

  host.style.display = "none";
  (document.body || document.documentElement).appendChild(host);

  return { el: host, show, hide, destroy, colors };
}
