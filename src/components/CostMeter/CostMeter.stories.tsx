import type { Meta, StoryObj } from "@storybook/react-vite";
import { CostMeter } from "./CostMeter";

const meta: Meta<typeof CostMeter> = {
  title: "AI patterns/CostMeter",
  component: CostMeter,
  args: { tokens: 12500, cost: 0.4, budget: 1 },
};

export default meta;
type Story = StoryObj<typeof CostMeter>;

export const WithinBudget: Story = {};
export const NearLimit: Story = { args: { cost: 0.85 } };
export const LimitReached: Story = { args: { cost: 1.2 } };
export const NoBudget: Story = { args: { budget: undefined } };
