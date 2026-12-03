// Runs every example of every page in headless Chrome (with WebGPU) and reports the cells that fail.
// Run: npm run check [-- page ...]   (serves the folder itself; OpenStreetMap comes from data/osm, see README)
import {spawn} from "node:child_process";
import {chromium} from "playwright-core";

const PORT = Number(process.env.PORT ?? 8123);
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ["formats", "db", "map", "plot", "compute", "selections"];
const server = spawn("python3", ["-m", "http.server", String(PORT)], {stdio: "ignore"});
await new Promise(resolve => setTimeout(resolve, 800));

const browser = await chromium.launch({channel: "chrome", headless: true, args: ["--enable-unsafe-webgpu"]});
let failed = 0;
try {
  for (const name of pages) {
    const page = await browser.newPage({viewport: {width: 1300, height: 900}});
    const errors = [];
    const warnings = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => { if (m.type() === "warning" || m.type() === "error") warnings.push(m.text().slice(0, 200)); });
    const response = await page.goto(`http://127.0.0.1:${PORT}/${name}.html?overpass=offline`);
    if (!response?.ok()) { console.log(`${name}: page not found`); failed++; await page.close(); continue; }
    await page.waitForSelector("figure.example .run");
    const count = await page.locator("figure.example").count();
    // "Run all above" of the last cell runs every cell in order; a page with one cell has only Run.
    await page.locator("figure.example").last().locator(count > 1 ? ".all" : ".run").click();
    await page.waitForFunction(() => [...document.querySelectorAll("figure.example .state")]
      .every(s => s.classList.contains("ok") || s.textContent === "error"), null, {timeout: 600_000});
    const cells = await page.evaluate(() => [...document.querySelectorAll("figure.example")].map(f => ({
      title: f.querySelector("figcaption span").textContent,
      state: f.querySelector(".state").textContent,
      error: f.querySelector(".out .err")?.textContent.slice(0, 400) ?? null,
    })));
    const bad = cells.filter(c => c.error);
    failed += bad.length + errors.length;
    console.log(`${name}: ${cells.length - bad.length}/${cells.length} cells ran${errors.length ? `, ${errors.length} page error(s)` : ""}`);
    for (const c of bad) console.log(`  ✗ ${c.title}\n      ${c.error.replace(/\n/g, "\n      ")}`);
    for (const e of errors) console.log(`  page error: ${e.slice(0, 300)}`);
    if (process.env.WARNINGS) for (const w of new Set(warnings)) console.log(`  console: ${w}`);
    if (process.env.SHOTS) await page.screenshot({path: `${process.env.SHOTS}/${name}.png`, fullPage: true});
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
