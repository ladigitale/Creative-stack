#!/usr/bin/env node
/**
 * Recopie le code de liaison (wasm-bindgen) du compilateur et du moteur de rendu Typst dans
 * `src/addons/typst/vendor/`, sans évaluation de code.
 *
 *   node scripts/vendor-typst.mjs
 *
 * Le WebAssembly lui-même n'est pas empaqueté : `sonic-typst` le charge depuis jsDelivr, à la même version
 * (`TYPST_TS_VERSION` de `src/addons/typst/engine.ts`, à garder égale aux devDependencies
 * `@myriaddreamin/typst-ts-web-compiler` et `@myriaddreamin/typst-ts-renderer`).
 *
 * Pourquoi une copie : le WebAssembly demande au JavaScript de fabriquer quelques petites fonctions à partir
 * de texte (`new Function("return true")`…), ce que la politique de sécurité des artefacts refuse (pas de
 * `unsafe-eval`). La copie remplace ces deux appels par une table de fonctions écrites à la main ; un corps
 * inconnu donne une fonction qui lève une erreur au lieu d'être évaluée.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT = path.join(ROOT, "src/addons/typst/vendor");

const PACKAGES = [
  { name: "@myriaddreamin/typst-ts-web-compiler", file: "typst_ts_web_compiler" },
  { name: "@myriaddreamin/typst-ts-renderer", file: "typst_ts_renderer" },
];

/** Table des corps de fonction que le WebAssembly de typst.ts 0.7 demande (vérifiée à l'exécution). */
const SAFE_FUNCTION = `
/* Remplace \`new Function(...)\` : seuls les corps connus sont acceptés, sans évaluation. */
const SAFE_FUNCTIONS = {
  "return this": function () { return globalThis; },
  "return 0": () => 0,
  "return true": () => true,
  "path|return path": (p) => p,
};
function safeFunction(args, body) {
  const key = args ? \`\${args}|\${body}\` : body;
  if (Object.prototype.hasOwnProperty.call(SAFE_FUNCTIONS, key)) return SAFE_FUNCTIONS[key];
  const thrown = /^throw new Error\\('([^'\\\\]*)'\\)$/.exec(body);
  const message = thrown ? thrown[1] : "fonction générée refusée (pas d'évaluation de code)";
  return () => { throw new Error(message); };
}
`;

mkdirSync(OUT, { recursive: true });
for (const { name, file } of PACKAGES) {
  const dir = path.join(ROOT, "node_modules", name);
  if (!existsSync(dir)) throw new Error(`Paquet introuvable : ${name} (yarn install).`);
  const version = JSON.parse(readFileSync(path.join(dir, "package.json"), "utf8")).version;
  let js = readFileSync(path.join(dir, "pkg", `${file}.mjs`), "utf8");
  const before = js;
  js = js.replace(/new Function\(getStringFromWasm0\(arg0, arg1\)\)/g, "safeFunction(null, getStringFromWasm0(arg0, arg1))");
  js = js.replace(
    /new Function\(getStringFromWasm0\(arg0, arg1\), getStringFromWasm0\(arg2, arg3\)\)/g,
    "safeFunction(getStringFromWasm0(arg0, arg1), getStringFromWasm0(arg2, arg3))",
  );
  if (js === before) throw new Error(`${name} : aucun appel à new Function trouvé, le format a changé.`);
  if (/new Function|\beval\(/.test(js)) throw new Error(`${name} : il reste une évaluation de code.`);
  const header = `// @ts-nocheck\n/* eslint-disable */\n// ${name}@${version} (Apache-2.0), pkg/${file}.mjs, recopié par scripts/vendor-typst.mjs : ne pas modifier à la main.\n`;
  writeFileSync(path.join(OUT, `${file}.js`), header + SAFE_FUNCTION + js.replace(/^\/\/\/ Processed by wasm-debundle\.mjs\n/, ""));
  const dts = readFileSync(path.join(dir, "pkg", `${file}.d.ts`), "utf8");
  writeFileSync(path.join(OUT, `${file}.d.ts`), `// ${name}@${version} (Apache-2.0), recopié par scripts/vendor-typst.mjs.\n${dts}`);
  console.log(`✓ ${name}@${version} → src/addons/typst/vendor/${file}.js`);
}
