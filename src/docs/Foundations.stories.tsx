import type { Meta, StoryObj } from "@storybook/react-vite";
import { tokens, type TokenName } from "../tokens/generated/tokens";

const meta: Meta = { title: "Foundations/Tokens", parameters: { layout: "padded" } };
export default meta;
type Story = StoryObj;

const names = (group: string) =>
  (Object.keys(tokens) as TokenName[]).filter((name) => name.startsWith(`${group}.`));
const value = (name: TokenName) => `var(${tokens[name]})`;

function List({ group, sample }: { group: string; sample: (name: TokenName) => React.ReactNode }) {
  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(11rem,1fr))] gap-4">
      {names(group).map((name) => (
        <li key={name} className="flex flex-col gap-2">
          {sample(name)}
          <code className="font-mono text-xs break-all">{tokens[name]}</code>
        </li>
      ))}
    </ul>
  );
}

export const Colors: Story = {
  render: () => (
    <>
      <h1 className="mb-4 font-display text-3xl font-semibold tracking-tight">Semantic colors</h1>
      <List
        group="color"
        sample={(name) => (
          <span
            className="block h-16 rounded-lg border border-border"
            style={{ background: value(name) }}
          />
        )}
      />
    </>
  ),
};

export const Typography: Story = {
  render: () => (
    <>
      <h1 className="mb-4 font-display text-3xl font-semibold tracking-tight">Typefaces</h1>
      {names("font").map((name) => (
        <p key={name} className="mb-4 text-2xl" style={{ fontFamily: value(name) }}>
          Space is designed, then built. 0123456789
          <code className="block font-mono text-xs">{tokens[name]}</code>
        </p>
      ))}
    </>
  ),
};

export const ShapeAndDepth: Story = {
  render: () => (
    <>
      <h1 className="mb-4 font-display text-3xl font-semibold tracking-tight">Radius and shadow</h1>
      <List
        group="radius"
        sample={(name) => (
          <span
            className="block h-16 border border-border-strong bg-surface"
            style={{ borderRadius: value(name) }}
          />
        )}
      />
      <div className="mt-8">
        <List
          group="shadow"
          sample={(name) => (
            <span
              className="block h-16 rounded-lg border border-border bg-surface"
              style={{ boxShadow: value(name) }}
            />
          )}
        />
      </div>
    </>
  ),
};
