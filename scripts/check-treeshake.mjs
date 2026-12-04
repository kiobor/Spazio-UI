// Importare un componente semplice non deve trascinare con sé la libreria.
import assert from "node:assert";
import { build } from "esbuild";

const { outputFiles } = await build({
  stdin: { contents: 'export { Skeleton } from "./dist/index.js";', resolveDir: "." },
  bundle: true,
  minify: true,
  format: "esm",
  write: false,
  external: ["react", "react-dom", "clsx", "tailwind-merge", "class-variance-authority"],
  logLevel: "error",
});
const bytes = outputFiles[0].contents.length;
console.log(`solo Skeleton: ${bytes} byte`);
assert(bytes < 5000, "il pacchetto non è tree-shakeable");
