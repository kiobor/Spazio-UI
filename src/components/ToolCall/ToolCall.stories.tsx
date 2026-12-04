import type { Meta, StoryObj } from "@storybook/react-vite";
import { ToolCall } from "./ToolCall";

const meta: Meta<typeof ToolCall> = {
  title: "AI patterns/ToolCall",
  component: ToolCall,
  args: {
    name: "sample_search_docs",
    status: "success",
    input: '{ "query": "sample query" }',
    output: "3 sample results",
  },
};

export default meta;
type Story = StoryObj<typeof ToolCall>;

export const Succeeded: Story = {};
export const Pending: Story = { args: { status: "pending", output: undefined } };
export const Running: Story = { args: { status: "running", output: undefined } };
export const Failed: Story = {
  args: { status: "error", output: "Sample error: request timed out" },
};
export const NameOnly: Story = { args: { input: undefined, output: undefined } };
