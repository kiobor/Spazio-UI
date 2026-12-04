import type { Meta, StoryObj } from "@storybook/react-vite";
import { Menu } from "./Menu";

const meta: Meta<typeof Menu> = {
  title: "Components/Menu",
  component: Menu,
};

export default meta;
type Story = StoryObj<typeof Menu>;

export const Default: Story = {
  render: () => (
    <div className="h-48">
      <Menu
        label="Actions"
        items={[
          { id: "edit", label: "Edit", onSelect: () => {} },
          { id: "duplicate", label: "Duplicate", disabled: true, onSelect: () => {} },
          { id: "delete", label: "Delete", onSelect: () => {} },
        ]}
      />
    </div>
  ),
};
