// Bundles the pinned Autark 5 packages (and the few libraries the pages use) from node_modules into vendor/,
// so the tutorial runs without a CDN. Run: npm install && npm run vendor
import {build} from "esbuild";
import {cpSync, mkdirSync, rmSync, writeFileSync} from "node:fs";

const nm = "node_modules";
rmSync("vendor", {recursive: true, force: true});
mkdirSync("vendor/autk", {recursive: true});

const bundle = (entry, outfile) => build({entryPoints: [entry], outfile, bundle: true, format: "esm", minify: true, logLevel: "warning"});

// Autark 5 ships each package as an ES module that imports its dependencies (autk-core, d3, turf, proj4, ...) by
// name. One bundle holds the five packages, so the pages load a single copy of autk-core. It has the shape of the
// `@urban-toolkit/autk` package: autk.core, autk.map, autk.db, autk.compute, autk.plot.
writeFileSync("vendor/autk/entry.mjs", [
  'export * as core from "@urban-toolkit/autk-core";',
  'export * as map from "@urban-toolkit/autk-map";',
  'export * as db from "@urban-toolkit/autk-db";',
  'export * as compute from "@urban-toolkit/autk-compute";',
  'export * as plot from "@urban-toolkit/autk-plot";',
  "",
].join("\n"));
await build({
  entryPoints: ["vendor/autk/entry.mjs"], outfile: "vendor/autk/index.js", bundle: true, format: "esm", minify: true,
  platform: "browser", conditions: ["browser", "import"], logLevel: "warning",
});
rmSync("vendor/autk/entry.mjs");

// autk-db loads DuckDB's wasm and worker from beside its own module, which is now the bundle. The MVP build is only
// for browsers without exception-handling support; skipped (40 MB).
const dbDist = `${nm}/@urban-toolkit/autk-db/dist`;
for (const f of ["duckdb-eh.wasm", "duckdb-browser-eh.worker.js"]) cpSync(`${dbDist}/${f}`, `vendor/autk/${f}`);

// Libraries bundled to single ES modules (resolved through the import map in each page).
await bundle(`${nm}/@duckdb/duckdb-wasm/dist/duckdb-browser.mjs`, "vendor/duckdb-wasm.js");
await bundle(`${nm}/geotiff/dist-module/geotiff.js`, "vendor/geotiff.js");
await bundle(`${nm}/d3/src/index.js`, "vendor/d3.js");
await bundle("scripts/codemirror-entry.mjs", "vendor/codemirror.js");
console.log("vendor/ ready");
