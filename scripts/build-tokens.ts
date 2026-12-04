import fs from "node:fs";
import { buildTokens } from "./tokens-lib";

const out = "src/tokens/generated";
const { css, theme, ts } = buildTokens(JSON.parse(fs.readFileSync("src/tokens/tokens.json", "utf-8")));

fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(`${out}/variables.css`, css);
fs.writeFileSync(`${out}/theme.css`, theme);
fs.writeFileSync(`${out}/tokens.ts`, ts);
console.log("Token generati e contrasto verificato");
