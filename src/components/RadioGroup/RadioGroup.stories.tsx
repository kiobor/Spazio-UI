import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { RadioGroup, type RadioGroupProps } from "./RadioGroup";

const options = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "enterprise", label: "Enterprise (contact sales)", disabled: true },
];

const meta: Meta<typeof RadioGroup> = {
  title: "Components/RadioGroup",
  component: RadioGroup,
  args: { label: "Plan", options },
};

export default meta;
type Story = StoryObj<typeof RadioGroup>;

export const Default: Story = {
  args: { defaultValue: "free" },
};

export const Required: Story = {
  args: { required: true },
};

export const Disabled: Story = {
  args: { disabled: true, defaultValue: "pro" },
};

const ControlledDemo = (args: RadioGroupProps) => {
  const [value, setValue] = useState("pro");
  return (
    <div className="grid gap-2">
      <RadioGroup {...args} value={value} onValueChange={setValue} />
      <p className="text-sm text-muted-foreground">Selected: {value}</p>
    </div>
  );
};

export const Controlled: Story = {
  render: (args) => <ControlledDemo {...args} />,
};
