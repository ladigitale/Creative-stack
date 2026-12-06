// Copie synchrone de jsonata, dérivée mécaniquement de node_modules/jsonata/jsonata.js.
// jsonata 2.x évalue chaque nœud dans une fonction async : une promesse et un tour de microtâche
// par nœud, même quand aucune fonction n'est asynchrone. Ici `async`/`await` sont retirés ; une
// fonction qui rend une promesse lève `SyncBail` et `jsonata-shim.ts` refait l'évaluation avec la
// vraie lib. Les crochets de débogage (`jsonata.__evaluate_entry`…) sont retirés.
// Écrit src/shared/vendor/jsonata-sync.js. `--check` : échoue si le fichier committé n'est plus à jour.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const require = createRequire(import.meta.url);
const srcPath = require.resolve("jsonata/jsonata.js");
const { version } = JSON.parse(readFileSync(require.resolve("jsonata/package.json"), "utf8"));
const out = `${root}src/shared/vendor/jsonata-sync.js`;
let src = readFileSync(srcPath, "utf8");

/** Remplace `from` par `to` exactement `n` fois (`n` = nombre attendu pour cette version), sinon échoue. */
function sub(from, to, n) {
  const re = typeof from === "string" ? new RegExp(from.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g") : from;
  const count = (src.match(re) || []).length;
  if (n !== undefined && count !== n) throw new Error(`jsonata ${version} : ${re} trouvé ${count} fois (attendu ${n})`);
  src = src.replace(re, to);
}

// 1. une promesse rendue par une fonction : on abandonne la voie synchrone
sub(/\b(\w+) = await \1;/g, "__bail($1);", 5);
// … ou qu'une fonction passée en argument (fonctions d'ordre supérieur, comparateur de $sort) en rend une
sub(/await (func\.apply\(this, \w+\))/g, "__val($1)", 6);
sub("await comp(left[0], right[0])", "__val(comp(left[0], right[0]))", 1);
// 2. évaluations parallèles : Promise.all d'une liste déjà calculée
sub("await Promise.all(", "(", 2);
// 3. plus d'async
sub(/\basync function\b/g, "function");
sub(/\basync \(/g, "(");
sub(/\bawait\s+/g, "");
// 4. crochets de débogage
sub("environment.lookup(Symbol.for('jsonata.__evaluate_entry'))", "undefined", 1);
sub("environment.lookup(Symbol.for('jsonata.__evaluate_exit'))", "undefined", 1);
sub("enclosingEnvironment.lookup(Symbol.for('jsonata.__createFrame_push'))", "undefined", 1);
const left = src.match(/\basync (function|\()|\bawait\b|Promise\.all/);
if (left) throw new Error(`jsonata ${version} : « ${left[0]} » reste après transformation`);

const file = `// Fichier généré par scripts/build-jsonata-sync.mjs depuis jsonata ${version} — ne pas modifier à la main.
// JSONata © IBM Corp. 2016-2018, licence MIT (node_modules/jsonata/LICENSE).
/* eslint-disable */
// @ts-nocheck
export class SyncBail extends Error {}
function __bail(p) {
  p.then(undefined, () => {});
  throw new SyncBail("jsonata : fonction asynchrone");
}
function __val(v) {
  if (v && typeof v.then === "function") __bail(v);
  return v;
}
const module = { exports: {} };
const exports = module.exports;
const define = undefined;
${src}
export const version = ${JSON.stringify(version)};
export default module.exports;
`;
if (process.argv.includes("--check")) {
  const cur = existsSync(out) ? readFileSync(out, "utf8") : "";
  if (cur !== file) {
    console.error("src/shared/vendor/jsonata-sync.js n'est pas à jour : node scripts/build-jsonata-sync.mjs");
    process.exit(1);
  }
  console.log("vendor/jsonata-sync.js à jour");
} else {
  writeFileSync(out, file);
  console.log(`vendor/jsonata-sync.js : jsonata ${version} (${file.length} octets)`);
}
