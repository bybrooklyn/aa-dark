import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(projectRoot, "src");
const manifest = JSON.parse(await readFile(path.join(srcDir, "manifest.json"), "utf8"));

/*
 * `node scripts/build.mjs` builds the Chromium extension in dist/.
 * `node scripts/build.mjs firefox` builds the Firefox add-on in dist-firefox/: the same
 * files, with src/manifest.firefox.json merged into the manifest. Chromium warns about
 * the gecko keys, so they stay out of the Chromium build.
 */
const target = process.argv[2] ?? "chromium";
if (!["chromium", "firefox"].includes(target)) throw new Error(`Unknown build target: ${target}`);
const distDir = path.join(projectRoot, target === "firefox" ? "dist-firefox" : "dist");

if (manifest.manifest_version !== 3) throw new Error("Only Manifest V3 is supported.");
if (manifest.permissions || manifest.host_permissions || manifest.background || manifest.action) {
  throw new Error("Manifest gained a permission, background worker, or action UI; review the single-purpose privacy model.");
}
if (manifest.content_scripts.some((script) => script.js)) {
  throw new Error("Manifest gained a content script; the extension is CSS-only. Review the privacy policy and store listing.");
}

const output = target === "firefox"
  ? { ...manifest, ...JSON.parse(await readFile(path.join(srcDir, "manifest.firefox.json"), "utf8")) }
  : manifest;

await rm(distDir, { recursive: true, force: true });
await mkdir(path.join(distDir, "icons"), { recursive: true });

await import("./generate-assets.mjs");

await writeFile(path.join(distDir, "manifest.json"), `${JSON.stringify(output, null, 2)}\n`, "utf8");
for (const file of ["preflight.css", "theme.css"]) {
  await cp(path.join(srcDir, file), path.join(distDir, file));
}

await cp(path.join(projectRoot, "generated-assets", "icons"), path.join(distDir, "icons"), { recursive: true });
for (const file of ["LICENSE", "UNLICENSE"]) await cp(path.join(projectRoot, file), path.join(distDir, file));
await writeFile(path.join(distDir, "BUILD_INFO.txt"), `Artificial Analysis Dark ${manifest.version} (${target})\nCC0-1.0 OR Unlicense\n`, "utf8");

console.log(`Built ${target} extension ${manifest.version} in ${distDir}`);
