import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Drawer, type DrawerProps } from "./Drawer";
import { Button } from "../Button";

const meta: Meta<typeof Drawer> = {
  title: "Components/Drawer",
  component: Drawer,
};

export default meta;
type Story = StoryObj<typeof Drawer>;

function Demo({ side }: { side: DrawerProps["side"] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open {side} drawer</Button>
      <Drawer
        open={open}
        onClose={close}
        side={side}
        title="Settings"
        description="Adjust your workspace preferences."
      >
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button onClick={close}>Save</Button>
        </div>
      </Drawer>
    </>
  );
}

export const Default: Story = {
  render: () => <Demo side="right" />,
};

export const Left: Story = {
  render: () => <Demo side="left" />,
};

export const Bottom: Story = {
  render: () => <Demo side="bottom" />,
};
