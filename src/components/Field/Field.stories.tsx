import type { Meta, StoryObj } from "@storybook/react-vite";
import { Field } from "./Field";
import { Input } from "../Input";
import { Textarea } from "../Textarea";

const meta: Meta<typeof Field> = {
  title: "Components/Field",
  component: Field,
  args: { label: "Email", children: <Input type="email" placeholder="email@example.com" /> },
};

export default meta;
type Story = StoryObj<typeof Field>;

export const Default: Story = {};

export const WithHint: Story = {
  args: { hint: "We only use it to send receipts." },
};

export const Required: Story = {
  args: { required: true },
};

export const WithError: Story = {
  args: {
    required: true,
    hint: "We only use it to send receipts.",
    error: "Enter a valid email address.",
    children: <Input type="email" variant="error" defaultValue="name@" />,
  },
};

export const WithTextarea: Story = {
  args: { label: "Message", hint: "Up to 500 characters.", children: <Textarea maxLength={500} /> },
};
