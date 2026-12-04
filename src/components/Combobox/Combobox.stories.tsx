import type { Meta, StoryObj } from "@storybook/react-vite";
import { Combobox } from "./Combobox";

const meta: Meta<typeof Combobox> = {
  title: "Components/Combobox",
  component: Combobox,
};

export default meta;
type Story = StoryObj<typeof Combobox>;

export const Default: Story = {
  args: {
    label: "City",
    placeholder: "Type to filter",
    options: [
      { value: "mi", label: "Milano" },
      { value: "mo", label: "Modena", disabled: true },
      { value: "na", label: "Napoli" },
      { value: "ro", label: "Roma" },
    ],
  },
  render: (args) => (
    <div className="min-h-72 max-w-xs">
      <Combobox {...args} />
    </div>
  ),
};
