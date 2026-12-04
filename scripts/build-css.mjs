import { mkdir, readFile, writeFile } from "node:fs/promises";
import postcss from "postcss";
import tailwindcss from "@tailwindcss/postcss";

const from = "src/styles/globals.css";
const to = "dist/styles.css";
const { css } = await postcss([tailwindcss({ optimize: true })]).process(
  // Test e storie restano fuori solo dal CSS pubblicato: Storybook ha bisogno delle loro classi.
  `${await readFile(from, "utf8")}\n@source not "../components/**/*.{test,stories}.tsx";\n`,
  { from, to },
);
await mkdir("dist", { recursive: true });
await writeFile(to, css);

// theme.css: gli stessi token in un file solo, da compilare con il Tailwind dell'applicazione.
const parts = await Promise.all(
  ["variables.css", "theme.css"].map((file) => readFile(`src/tokens/generated/${file}`, "utf8")),
);
await writeFile("dist/theme.css", `${parts.join("\n")}\n@source "./index.js";\n`);
