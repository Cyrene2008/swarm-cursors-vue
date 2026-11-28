import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [pack] = JSON.parse((await readFile(process.argv[2], "utf8")).replace(/^\uFEFF/, ""));
const pkg = JSON.parse(await readFile(new URL("../package.json", import.meta.url), "utf8"));
assert.equal(pack.name, "swarm-cursors-vue");
assert.equal(pack.version, pkg.version);
const paths = new Set(pack.files.map(f => f.path));
for (const path of ["package.json", "dist/index.js", "dist/index.cjs", "dist/index.d.ts",
  "LICENSE", "NOTICE.md", "README.md", "CHANGELOG.md", "PUBLISHING.md", "AGENT-INTEGRATION.zh-CN.md"])
  assert.ok(paths.has(path), `Missing from tarball: ${path}`);
assert.ok([...paths].some(path => /^dist\/chunks\/engine-entry-[^/]+\.js$/.test(path)), "Missing lazy drawing engine");
assert.ok(![...paths].some(path => /(^|\/)(\.npmrc|\.env|\.git|node_modules|\.github)(\/|$)/.test(path)), "Unexpected private/build files in package");
console.log(`${pack.filename}: ${paths.size} files; ${pack.integrity}`);
