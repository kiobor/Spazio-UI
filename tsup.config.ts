import { defineConfig, type Options } from "tsup";

const shared: Options = {
  format: ["esm", "cjs"],
  sourcemap: true,
  external: ["react", "react-dom"],
};
const client: Options = {
  ...shared,
  injectStyle: false,
  // treeshake (rollup) eliminerebbe la direttiva richiesta da Next.js App Router.
  banner: { js: '"use client";' },
};

export default defineConfig([
  // Un entry per componente: con lo splitting il bundler di chi usa la libreria scarta il resto.
  {
    ...client,
    format: ["esm"],
    entry: ["src/index.ts", "src/components/*/index.ts"],
    splitting: true,
    dts: { entry: "src/index.ts" },
  },
  { ...client, format: ["cjs"], entry: ["src/index.ts"], dts: { entry: "src/index.ts" } },
  // I token restano leggibili anche da un server component.
  { ...shared, entry: { tokens: "src/tokens/generated/tokens.ts" }, dts: true },
]);
