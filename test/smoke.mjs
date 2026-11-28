import assert from "node:assert/strict";
import "./persist.mjs";
import { createRequire } from "node:module";
import SwarmCursors, {
  createSwarmCursors,
  useSwarmCursors,
  SwarmCursorsTrigger,
  SwarmCursorsButton,
} from "../dist/index.js";

const require = createRequire(import.meta.url);
const { version } = require("../package.json");
assert.equal(typeof SwarmCursors.install, "function", "default export has install()");
assert.equal(SwarmCursors.version, version, "version matches package.json");
assert.equal(typeof createSwarmCursors, "function", "createSwarmCursors is exported");
assert.equal(typeof useSwarmCursors, "function", "useSwarmCursors is exported");
assert.ok(SwarmCursorsTrigger, "SwarmCursorsTrigger is exported");
assert.ok(SwarmCursorsButton, "SwarmCursorsButton is exported");

// On Node (no window/document) the core must be a safe no-op.
const core = createSwarmCursors({ auto: true });
assert.equal(core.getState().pageEnabled, true);
core.setWorkerPointersHidden(true);
await core.start();
assert.equal(core.getState().running, false);
core.destroy();

const cjs = require("../dist/index.cjs");
assert.equal(typeof cjs.default.install, "function", "CJS default export has install()");
assert.equal(cjs.default.version, version, "CJS version matches");

console.log("smoke test passed");
