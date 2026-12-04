export interface Token {
  value: string;
  type: string;
  /** Valore nel tema scuro; se manca vale `value`. */
  dark?: string;
}
export type TokenGroup = { [key: string]: Token | TokenGroup };
export interface TokenFile {
  tokens: TokenGroup;
  /** [primo piano, sfondo, rapporto minimo] */
  contrast: [string, string, number][];
}

type Theme = "light" | "dark";

const isToken = (value: unknown): value is Token =>
  typeof value === "object" && value !== null && "value" in value && "type" in value;

const reference = (value: string) => value.match(/^\{(.+)\}$/)?.[1];

function flatten(group: TokenGroup, prefix: string[] = []): [string, Token][] {
  return Object.entries(group).flatMap(([key, value]) => {
    const path = [...prefix, key];
    if (typeof value !== "object" || value === null) {
      throw new Error(`Invalid token near ${prefix.join(".")}: every token needs value and type`);
    }
    if (!isToken(value)) return flatten(value, path);
    for (const text of [value.value, value.dark ?? ""]) {
      if (text.includes("{") && !reference(text)) {
        throw new Error(`${path.join(".")}: a reference must be the whole value, got ${text}`);
      }
    }
    return [[path.join("."), value] as [string, Token]];
  });
}

const cssName = (path: string) => `--spazio-${path.replace(/\./g, "-")}`;
const raw = (token: Token, theme: Theme) => (theme === "dark" && token.dark) || token.value;

function resolve(all: Map<string, Token>, path: string, theme: Theme, seen: string[] = []): string {
  const token = all.get(path);
  if (!token) throw new Error(`Unknown token reference: ${path}`);
  if (seen.includes(path)) throw new Error(`Circular reference: ${[...seen, path].join(" -> ")}`);
  const value = raw(token, theme);
  const next = reference(value);
  return next ? resolve(all, next, theme, [...seen, path]) : value;
}

function luminance(hex: string): number {
  if (!/^#[0-9a-f]{6}$/i.test(hex)) throw new Error(`Contrast needs a #rrggbb color, got ${hex}`);
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrast(a: string, b: string): number {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
}

/** Tema Tailwind 4: gruppo di token → namespace delle variabili. */
const namespaces: Record<string, string> = {
  color: "color",
  radius: "radius",
  shadow: "shadow",
  font: "font",
  ease: "ease",
};

export function buildTokens({ tokens, contrast: pairs }: TokenFile) {
  const list = flatten(tokens);
  const all = new Map(list);

  const failures: string[] = [];
  for (const theme of ["light", "dark"] as const) {
    for (const [path] of list) resolve(all, path, theme);
    for (const [fg, bg, min] of pairs) {
      const ratio = contrast(resolve(all, fg, theme), resolve(all, bg, theme));
      if (ratio < min) failures.push(`${theme}: ${fg} on ${bg} = ${ratio.toFixed(2)} (min ${min})`);
    }
  }
  if (failures.length) throw new Error(`Contrast check failed:\n${failures.join("\n")}`);

  const declaration = (path: string, value: string, indent: string) => {
    const next = reference(value);
    return `${indent}${cssName(path)}: ${next ? `var(${cssName(next)})` : value};`;
  };
  const light = list.map(([path, t]) => declaration(path, t.value, "  ")).join("\n");
  // I riferimenti che dipendono da un token tematico vanno ripetuti dove il tema cambia.
  const themed = (indent: string, theme: Theme) =>
    list
      .filter(([, t]) => t.dark || reference(t.value))
      .map(([path, t]) => declaration(path, raw(t, theme), indent))
      .join("\n");

  const css = `/* Generato da scripts/build-tokens.ts: modificare src/tokens/tokens.json. */
:root {
${light}
  color-scheme: light;
}

@media (prefers-color-scheme: dark) {
  :root:not([data-theme="light"]) {
${themed("    ", "dark")}
    color-scheme: dark;
  }
}

[data-theme="light"] {
${themed("  ", "light")}
  color-scheme: light;
}

[data-theme="dark"] {
${themed("  ", "dark")}
  color-scheme: dark;
}
`;

  const theme = `/* Generato da scripts/build-tokens.ts. */
@theme inline {
${list
  .flatMap(([path]) => {
    const [group, ...rest] = path.split(".");
    return namespaces[group]
      ? [`  --${namespaces[group]}-${rest.join("-")}: var(${cssName(path)});`]
      : [];
  })
  .join("\n")}
}
`;

  const ts = `// Generato da scripts/build-tokens.ts.
export const tokens = {
${list.map(([path]) => `  "${path}": "${cssName(path)}",`).join("\n")}
} as const;

export type TokenName = keyof typeof tokens;
`;

  return { css, theme, ts };
}
