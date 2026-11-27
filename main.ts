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

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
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

mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, "app"), { recursive: true });
mkdirSync(join(outDir, "screenshots"), { recursive: true });
cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });

// The scorer's own caps, as the kit documents them: the dossier text is
// capped at 160 KiB, screenshots at 4 files of 256 KiB each, app/ at 993
// files and directories and 16 MiB in all. buildDossier refuses anything
// past those limits, so a bad hand-in fails here instead of at the gate.
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);

const appFiles = readdirSync(appDir);
console.log(
  `Hearth & Ledger: ${appFiles.length} files in app/, ${shots.length} screenshots, dossier written to ${join(outDir, "dossier.json")}`,
);
