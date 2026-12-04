// Controlla il pacchetto costruito: ogni file esportato esiste e il bundle è un client module.
import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";

const { exports } = JSON.parse(readFileSync("package.json", "utf8"));
const paths = (value) => (typeof value === "string" ? [value] : Object.values(value).flatMap(paths));
for (const path of paths(exports)) assert(existsSync(path), `export mancante: ${path}`);

for (const file of ["dist/index.js", "dist/index.cjs"]) {
  assert(/^(['"]use strict['"];\s*)?['"]use client['"];/.test(readFileSync(file, "utf8")), `${file}: manca "use client"`);
}
assert(!readFileSync("dist/tokens.js", "utf8").includes("use client"), "tokens.js: non deve essere client");
assert(!/^\.container\b/m.test(readFileSync("dist/styles.css", "utf8")), "styles.css: classi estranee");
const css = readFileSync("dist/styles.css", "utf8");
for (const token of ["--spazio-color-primary", ".bg-primary", ".invisible"]) {
  assert(css.includes(token), `styles.css: manca ${token}`);
}
console.log("dist: ok");
