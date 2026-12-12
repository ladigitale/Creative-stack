// Empaquette src/addons/sketch/painterly-worker-entry.ts (et les manières de peindre) en un script autonome,
// écrit comme chaîne dans src/addons/sketch/painterly-worker-source.ts (Worker lancé depuis un blob:,
// compatible avec la CSP des artefacts, sans dépendre du bundler du projet hôte).
// `--check` : échoue si le fichier committé n'est plus à jour.
import { build } from "esbuild";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = `${root}src/addons/sketch/painterly-worker-source.ts`;
const res = await build({
  entryPoints: [`${root}src/addons/sketch/painterly-worker-entry.ts`],
  bundle: true, write: false, format: "iife", minify: true, target: "es2020", platform: "browser", legalComments: "none",
});
const code = res.outputFiles[0].text.trim();
const file = `// Fichier généré par scripts/build-painterly-worker.mjs — ne pas modifier à la main.\n// Source : painterly-worker-entry.ts + painterly.ts + illustrate.ts + hatch.ts + aquarelle.ts + subject.ts. Régénérer : node scripts/build-painterly-worker.mjs\nexport const PAINTERLY_WORKER_SOURCE = ${JSON.stringify(code)};\n`;
if (process.argv.includes("--check")) {
  const cur = existsSync(out) ? readFileSync(out, "utf8") : "";
  if (cur !== file) { console.error("painterly-worker-source.ts n'est pas à jour : node scripts/build-painterly-worker.mjs"); process.exit(1); }
  console.log("painterly-worker-source.ts à jour");
} else {
  writeFileSync(out, file);
  console.log(`painterly-worker-source.ts : ${code.length} caractères`);
}
