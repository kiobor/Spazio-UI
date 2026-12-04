import type { Meta, StoryObj } from "@storybook/react-vite";
import { Breadcrumb } from "./Breadcrumb";

const meta: Meta<typeof Breadcrumb> = {
  title: "Components/Breadcrumb",
  component: Breadcrumb,
  args: {
    items: [
      { label: "Home", href: "#home" },
      { label: "Projects", href: "#projects" },
      { label: "Spazio UI", href: "#spazio-ui" },
    ],
  },
};

export default meta;
type Story = StoryObj<typeof Breadcrumb>;

export const Default: Story = {};
export const CurrentAsText: Story = {
  args: { items: [{ label: "Home", href: "#home" }, { label: "Settings" }] },
};
export const LongTrail: Story = {
  args: {
    items: [
      { label: "Home", href: "#home" },
      { label: "Organization settings", href: "#organization" },
      { label: "Billing and subscriptions", href: "#billing" },
      { label: "Invoices", href: "#invoices" },
      { label: "INV-2026-000000000000000000000000000042" },
    ],
  },
};
