import assert from "node:assert/strict";
import { overlayClip } from "../src/persist.js";

const rect = (left, top, right, bottom) => ({ left, top, right, bottom });
const size = 24;
const mask = (...holes) => overlayClip(size, size, holes);
assert.equal(mask(rect(30, 1, 40, 8)), "none", "offscreen regions must not reveal page content");
assert.equal(mask(rect(-4, -4, 6, 30)), "inset(0px 0px 0px 6px)", "a desktop sidebar leaves one content rectangle");
assert.equal(mask(rect(-2, -2, 26, 26)), "inset(50%)", "a full-screen persistent region covers the viewport");

// A scrolling header overlaps the side rail; a floating widget also sits
// partly beyond the right edge. Compare the emitted mask with the intended
// visibility at each pixel, including all overlaps and untouched gaps.
const holes = [rect(-2, -2, 6, 24), rect(0, 0, 20, 4), rect(13, 9, 26, 18), rect(18, 7, 19, 14)];
const path = mask(...holes);
assert.ok(path.startsWith('path("'));
const paint = [...path.matchAll(/M([\d.]+) ([\d.]+)H([\d.]+)V([\d.]+)H[\d.]+Z/g)]
  .map(([, l, t, r, b]) => rect(+l, +t, +r, +b));
const inside = (r, x, y) => x >= r.left && x < r.right && y >= r.top && y < r.bottom;
for (let y = 0.5; y < size; y++)
  for (let x = 0.5; x < size; x++)
    assert.equal(paint.some((r) => inside(r, x, y)), !holes.some((r) => inside(r, x, y)), `paint at ${x}, ${y}`);
