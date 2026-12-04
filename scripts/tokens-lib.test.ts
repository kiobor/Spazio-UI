import { describe, it, expect } from "vitest";
import { buildTokens, contrast, type TokenFile } from "./tokens-lib";

const base: TokenFile = {
  tokens: {
    palette: {
      ink: { value: "#000000", type: "color" },
      paper: { value: "#ffffff", type: "color" },
    },
    color: {
      foreground: { value: "{palette.ink}", dark: "{palette.paper}", type: "color" },
      background: { value: "{palette.paper}", dark: "{palette.ink}", type: "color" },
    },
    radius: { control: { value: "4px", type: "radius" } },
  },
  contrast: [["color.foreground", "color.background", 4.5]],
};
const clone = () => structuredClone(base) as any;

describe("buildTokens", () => {
  it("computes WCAG contrast", () => {
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21, 5);
  });

  it("emits light and dark values and keeps palette references", () => {
    const { css } = buildTokens(base);
    expect(css).toContain("--spazio-color-foreground: var(--spazio-palette-ink);");
    expect(css).toMatch(/\[data-theme="dark"\][^}]*--spazio-color-foreground: var\(--spazio-palette-paper\)/);
    expect(css).toContain("prefers-color-scheme: dark");
  });

  it("emits a Tailwind theme and TypeScript names", () => {
    const { theme, ts } = buildTokens(base);
    expect(theme).toContain("--color-foreground: var(--spazio-color-foreground);");
    expect(theme).toContain("--radius-control: var(--spazio-radius-control);");
    expect(ts).toContain('"color.foreground": "--spazio-color-foreground"');
  });

  it("rejects an unknown reference", () => {
    const file = clone();
    file.tokens.color.foreground.value = "{palette.nope}";
    expect(() => buildTokens(file)).toThrow(/palette\.nope/);
  });

  it("rejects a circular reference", () => {
    const file = clone();
    file.tokens.palette.ink.value = "{color.foreground}";
    expect(() => buildTokens(file)).toThrow(/circular/i);
  });

  it("rejects insufficient contrast in either theme", () => {
    const file = clone();
    file.tokens.color.foreground.dark = "{palette.ink}";
    expect(() => buildTokens(file)).toThrow(/dark.*color\.foreground/);
  });
});

describe("buildTokens input errors", () => {
  it("names a token without a type instead of overflowing", () => {
    const file = clone();
    file.tokens.radius.control = { value: "4px" };
    expect(() => buildTokens(file)).toThrow(/radius\.control/);
  });

  it("rejects a reference embedded in a longer value", () => {
    const file = clone();
    file.tokens.radius.control.value = "1px solid {palette.ink}";
    expect(() => buildTokens(file)).toThrow(/radius\.control/);
  });
});
