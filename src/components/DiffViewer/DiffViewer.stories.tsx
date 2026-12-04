import type { Meta, StoryObj } from "@storybook/react-vite";
import { DiffViewer } from "./DiffViewer";

const meta: Meta<typeof DiffViewer> = {
  title: "AI patterns/DiffViewer",
  component: DiffViewer,
  args: {
    lines: [
      { type: "context", text: "function greet(name) {" },
      { type: "remove", text: '  return "Hello " + name;' },
      { type: "add", text: "  return `Hello ${name}, this is a deliberately long sample line`;" },
      { type: "context", text: "}" },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof DiffViewer>;

export const Default: Story = {};
