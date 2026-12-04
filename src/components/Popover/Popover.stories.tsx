import type { Meta, StoryObj } from "@storybook/react-vite";
import { Popover } from "./Popover";
import { Checkbox } from "../Checkbox";

const meta: Meta<typeof Popover> = {
  title: "Components/Popover",
  component: Popover,
};

export default meta;
type Story = StoryObj<typeof Popover>;

const filters = (
  <fieldset className="flex flex-col gap-2">
    <legend className="mb-2 font-semibold">Show</legend>
    {["Active", "Archived"].map((name) => (
      <Checkbox key={name} label={name} />
    ))}
  </fieldset>
);

export const Default: Story = {
  render: () => (
    <div className="h-56">
      <Popover label="Filters">{filters}</Popover>
    </div>
  ),
};

export const NearRightEdge: Story = {
  render: () => (
    <div className="flex h-56 items-start justify-end">
      <Popover label="Filters">{filters}</Popover>
    </div>
  ),
};
