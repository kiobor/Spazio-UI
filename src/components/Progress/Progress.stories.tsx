import type { Meta, StoryObj } from "@storybook/react-vite";
import { Progress } from "./Progress";

const meta: Meta<typeof Progress> = {
  title: "Components/Progress",
  component: Progress,
  argTypes: {
    value: { control: { type: "range", min: 0, max: 100 } },
  },
  args: { "aria-label": "Upload progress" },
};

export default meta;
type Story = StoryObj<typeof Progress>;

export const Default: Story = { args: { value: 40 } };
export const Empty: Story = { args: { value: 0 } };
export const Complete: Story = { args: { value: 100 } };
export const Indeterminate: Story = { args: { "aria-label": "Loading results" } };
export const CustomMax: Story = {
  args: { value: 3, max: 5, "aria-valuetext": "Step 3 of 5", "aria-label": "Setup" },
};
