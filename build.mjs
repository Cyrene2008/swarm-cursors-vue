import { build } from "esbuild";
import { copyFile, mkdir, rm } from "node:fs/promises";

await rm("dist", { recursive: true, force: true });
await mkdir("dist", { recursive: true });

const common = {
  bundle: true,
  external: ["vue"],
  target: ["es2020"],
  legalComments: "inline",
  logLevel: "info",
};

// ESM with a separate lazy chunk for the engine. Apps that never start the
// effect never download the 200 KB engine.
await build({
  ...common,
  entryPoints: ["src/index.js"],
  format: "esm",
  outdir: "dist",
  splitting: true,
  minify: true,
  sourcemap: true,
  chunkNames: "chunks/[name]-[hash]",
});

// CJS for older toolchains. The engine is bundled but only evaluated when the
// dynamic import is first called.
await build({
  ...common,
  entryPoints: ["src/index.js"],
  format: "cjs",
  outfile: "dist/index.cjs",
  minify: true,
  sourcemap: true,
});

await copyFile("types/index.d.ts", "dist/index.d.ts");
console.log("built dist/index.js, dist/index.cjs, dist/index.d.ts");
