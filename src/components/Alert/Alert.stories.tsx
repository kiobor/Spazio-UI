import type { Meta, StoryObj } from "@storybook/react-vite";
import { Alert } from "./Alert";

const meta: Meta<typeof Alert> = {
  title: "Components/Alert",
  component: Alert,
  argTypes: {
    variant: { control: "select", options: ["info", "success", "warning", "destructive"] },
    live: { control: "boolean" },
  },
  args: { title: "Heads up", children: "Your trial ends in three days." },
};

export default meta;
type Story = StoryObj<typeof Alert>;

export const Default: Story = {};
export const Success: Story = {
  args: { variant: "success", title: "Saved", children: "Your changes are live." },
};
export const Warning: Story = {
  args: { variant: "warning", title: "Storage almost full", children: "Free up some space." },
};
export const Destructive: Story = {
  args: { variant: "destructive", title: "Payment failed", children: "Check your card details." },
};
export const Live: Story = {
  args: { live: true, variant: "destructive", title: "Connection lost", children: "Retrying." },
};
export const TitleOnly: Story = { args: { children: undefined } };
