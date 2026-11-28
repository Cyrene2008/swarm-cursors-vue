import assert from "node:assert/strict";
import { createRequire } from "node:module";
import SwarmCursors, {
  createSwarmCursors,
  useSwarmCursors,
  SwarmCursorsTrigger,
  SwarmCursorsButton,
} from "../dist/index.js";

assert.equal(typeof SwarmCursors.install, "function", "default export has install()");
assert.equal(SwarmCursors.version, "1.2.0", "version matches package.json");
assert.equal(typeof createSwarmCursors, "function", "createSwarmCursors is exported");
assert.equal(typeof useSwarmCursors, "function", "useSwarmCursors is exported");
assert.ok(SwarmCursorsTrigger, "SwarmCursorsTrigger is exported");
assert.ok(SwarmCursorsButton, "SwarmCursorsButton is exported");

// On Node (no window/document) the core must be a safe no-op.
const core = createSwarmCursors({ auto: true });
assert.equal(core.getState().pageEnabled, true);
await core.start();
assert.equal(core.getState().running, false);
core.destroy();

const require = createRequire(import.meta.url);
const cjs = require("../dist/index.cjs");
assert.equal(typeof cjs.default.install, "function", "CJS default export has install()");
assert.equal(cjs.default.version, "1.2.0", "CJS version matches");

console.log("smoke test passed");
