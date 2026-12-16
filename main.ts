// The Submarine Post Office entry point, Node standard library only.
// Copies the playable post office (game/) and the four screenshots
// beside this file into the output directory, then asks the vendored
// make.fun library to assemble dossier.json there. Nothing reaches
// the network: stake 420 stamps on a clean route, or Postmaster
// Octavia inks the last 10 letters — 6,048 plates, 96,768
// differences, 360 kinds, 16 meddles a plate, every count derived in
// game/src/catalogue.js and audited by tools/verify.mjs.
import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier, DossierError, type DossierCaps } from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(outDir, { recursive: true });
cpSync(join(here, "game"), join(outDir, "game"), { recursive: true });

const shotsDir = join(here, "screenshots");
if (existsSync(shotsDir)) {
  mkdirSync(join(outDir, "screenshots"), { recursive: true });
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, "dossier.json"), dossier);
  console.log("dossier.json written to", outDir);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error("dossier refused:", err.message);
  process.exit(1);
}
