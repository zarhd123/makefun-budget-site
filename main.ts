// Hearth & Ledger — entrypoint (Node 22, standard library only).
//
// What it does, in order:
//   1. Reads the site from app/ and the screenshots from screenshots/, both
//      sitting beside this file in the repository.
//   2. Copies them into the output directory (/output in the grader, or
//      MAKEFUN_OUTPUT_DIR anywhere else) exactly as they are.
//   3. Writes output/dossier.json with buildDossier from the vendored
//      make.fun library, so the judge reads the same summary the scorer does.
//
// The program is deterministic: the same repository always produces the same
// output bytes, because it copies files and derives the dossier from them.
// It takes no input, reads no environment besides MAKEFUN_OUTPUT_DIR, and
// reaches no network.
//
// Run it outside the grader with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Then open out/app/index.html, or serve out/app with any static server.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const appDir = join(here, "app");
const shotsDir = join(here, "screenshots");

// Fail loudly, before writing anything, when a hand-in piece is missing.
if (!existsSync(appDir) || !existsSync(join(appDir, "index.html"))) {
  throw new Error("app/index.html is missing: the site was not built");
}
const shots = existsSync(shotsDir)
  ? readdirSync(shotsDir).filter((f) => statSync(join(shotsDir, f)).isFile())
  : [];
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ must hold 3 or 4 images, found ${shots.length}`);
}

// The shot manifest (shots.json) is the record of what each screenshot
// shows: which route, at which viewport. The dossier lists the screenshots
// but never checks them against it, so a manifest that drifted from the
// directory would hand the judge shots it cannot place. Check the two
// agree before anything is copied.
const manifestPath = join(here, "shots.json");
if (!existsSync(manifestPath)) {
  throw new Error("shots.json is missing: the screenshot manifest was not written");
}
const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
if (!Array.isArray(manifest) || manifest.length !== shots.length) {
  throw new Error(
    `shots.json lists ${Array.isArray(manifest) ? manifest.length : "no"} shots but screenshots/ holds ${shots.length}`,
  );
}
for (const shot of manifest) {
  if (typeof shot !== "object" || shot === null || typeof shot.file !== "string" || !shots.includes(shot.file)) {
    throw new Error(`shots.json names ${JSON.stringify(shot?.file)} but no such file is in screenshots/`);
  }
  const vp = shot.viewport ?? {};
  if (typeof vp.width !== "number" || typeof vp.height !== "number") {
    throw new Error(`shot ${shot.file} has no usable viewport in shots.json`);
  }
  const shortSide = Math.min(vp.width, vp.height);
  const longSide = Math.max(vp.width, vp.height);
  if (shortSide < 360 || longSide > 1280) {
    throw new Error(
      `shot ${shot.file} is ${vp.width}x${vp.height}: screenshots need a short side of at least 360 px and a long side of at most 1280 px`,
    );
  }
}
for (const file of shots) {
  if (!manifest.some((shot) => shot.file === file)) {
    throw new Error(`screenshots/${file} is not listed in shots.json: the manifest must name every shot`);
  }
}

// A screenshot must be a whole PNG or JPEG, not a renamed file: read the
// magic bytes of each one, and its size. The gate checks the same, so a
// bad file fails here instead of at submission.
for (const file of shots) {
  const bytes = readFileSync(join(shotsDir, file));
  const png =
    bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const jpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (!png && !jpeg) {
    throw new Error(`screenshots/${file} is not a PNG or JPEG image`);
  }
  if (bytes.length > 262144) {
    throw new Error(`screenshots/${file} is ${bytes.length} bytes: screenshots are capped at 256 KiB`);
  }
}

// The judge reads how the site works on a phone, so at least one shot must
// be at a phone's size (short side at most 500 px).
if (!manifest.some((shot) => Math.min(shot.viewport.width, shot.viewport.height) <= 500)) {
  throw new Error("shots.json needs one phone-size screenshot (short side at most 500 px)");
}

mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

// The scorer's own caps, as the kit documents them: the dossier text is
// capped at 160 KiB, screenshots at 4 files of 256 KiB each, app/ at 993
// files and directories and 16 MiB in all. buildDossier refuses anything
// past those limits, so a bad hand-in fails here instead of at the gate.
const dossierPath = join(outDir, "dossier.json");
writeFileSync(
  dossierPath,
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

const appFiles = readdirSync(appDir);
const dossierBytes = statSync(dossierPath).size;
const routes = [...new Set(manifest.map((shot) => String(shot.path)))];
console.log(
  `Hearth & Ledger: ${appFiles.length} files in app/, ${shots.length} screenshots covering routes ${routes.join(", ")}, dossier ${dossierBytes} bytes at ${dossierPath}`,
);
