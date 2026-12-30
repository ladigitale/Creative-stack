// Empaquette src/addons/interactive/store-worker-entry.ts en un script autonome,
// écrit comme chaîne dans src/addons/interactive/store-worker-source.ts (Worker lancé depuis un blob:,
// compatible avec la CSP des artefacts, sans dépendre du bundler du projet hôte).
// `--check` : échoue si le fichier committé n'est plus à jour.
import { build } from "esbuild";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const out = `${root}src/addons/interactive/store-worker-source.ts`;
const res = await build({
  entryPoints: [`${root}src/addons/interactive/store-worker-entry.ts`],
  bundle: true, write: false, format: "iife", minify: true, target: "es2020", platform: "browser", legalComments: "none",
});
const code = res.outputFiles[0].text.trim();
const file = `// Fichier généré par scripts/build-store-worker.mjs — ne pas modifier à la main.\n// Source : store-worker-entry.ts + reducer.ts + helpers.ts. Régénérer : node scripts/build-store-worker.mjs\nexport const STORE_WORKER_SOURCE = ${JSON.stringify(code)};\n`;
if (process.argv.includes("--check")) {
  const cur = existsSync(out) ? readFileSync(out, "utf8") : "";
  if (cur !== file) { console.error("store-worker-source.ts n'est pas à jour : node scripts/build-store-worker.mjs"); process.exit(1); }
  console.log("store-worker-source.ts à jour");
} else {
  writeFileSync(out, file);
  console.log(`store-worker-source.ts : ${code.length} caractères`);
}
