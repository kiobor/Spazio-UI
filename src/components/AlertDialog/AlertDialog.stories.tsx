import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { AlertDialog } from "./AlertDialog";
import { Button } from "../Button";

const meta: Meta<typeof AlertDialog> = {
  title: "Components/AlertDialog",
  component: AlertDialog,
};

export default meta;
type Story = StoryObj<typeof AlertDialog>;

function Demo({ destructive = false }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {destructive ? "Delete project" : "Publish project"}
      </Button>
      <AlertDialog
        open={open}
        title={destructive ? "Delete project?" : "Publish project?"}
        description={
          destructive
            ? "All files will be permanently removed. This cannot be undone."
            : "Everyone with the link will be able to see it."
        }
        confirmLabel={destructive ? "Delete" : "Publish"}
        destructive={destructive}
        onCancel={close}
        onConfirm={close}
      />
    </>
  );
}

export const Default: Story = {
  render: () => <Demo />,
};

export const Destructive: Story = {
  render: () => <Demo destructive />,
};
