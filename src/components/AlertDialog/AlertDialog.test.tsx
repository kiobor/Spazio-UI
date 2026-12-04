import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AlertDialog } from "./AlertDialog";
import { Modal } from "../Modal";

const setup = (props: Partial<React.ComponentProps<typeof AlertDialog>> = {}) => {
  const onCancel = vi.fn();
  const onConfirm = vi.fn();
  const view = render(
    <AlertDialog
      open
      title="Delete project"
      description="This cannot be undone."
      onCancel={onCancel}
      onConfirm={onConfirm}
      {...props}
    />,
  );
  const user = userEvent.setup();
  const button = (name: string) => screen.getByRole("button", { name });
  return { ...view, user, button, onCancel, onConfirm };
};

function Stacked({ onOuterClose = () => {} }) {
  const [outer, setOuter] = useState(true);
  const [inner, setInner] = useState(true);
  return (
    <>
      <Modal
        open={outer}
        onClose={() => {
          onOuterClose();
          setOuter(false);
        }}
        title="Outer"
      >
        x
      </Modal>
      <AlertDialog
        open={inner}
        title="Inner"
        description="d"
        onCancel={() => setInner(false)}
        onConfirm={() => {
          setInner(false);
          setOuter(false);
        }}
      />
    </>
  );
}

describe("AlertDialog", () => {
  it("is a modal alertdialog with name and description", () => {
    setup();
    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleName("Delete project");
    expect(dialog).toHaveAccessibleDescription("This cannot be undone.");
  });

  it("renders nothing when closed", () => {
    setup({ open: false });
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("focuses cancel first and traps Tab", async () => {
    const { user, button } = setup();
    expect(button("Cancel")).toHaveFocus();
    await user.tab();
    expect(button("Confirm")).toHaveFocus();
    await user.tab();
    expect(button("Cancel")).toHaveFocus();
    await user.tab({ shift: true });
    expect(button("Confirm")).toHaveFocus();
  });

  it("keeps Shift+Tab inside when the panel itself has focus", async () => {
    const { user, button } = setup();
    screen.getByRole("alertdialog").focus();
    await user.tab({ shift: true });
    expect(button("Confirm")).toHaveFocus();
  });

  it("does not close or lose focus on backdrop click", async () => {
    const { user, button, onCancel, onConfirm } = setup();
    await user.click(screen.getByTestId("alert-dialog-backdrop"));
    expect(onCancel).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(button("Cancel")).toHaveFocus();
  });

  it("cancels on Escape and on the cancel button", async () => {
    const { user, button, onCancel, onConfirm } = setup();
    await user.keyboard("{Escape}");
    await user.click(button("Cancel"));
    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("confirms with custom labels", async () => {
    const { user, button, onConfirm } = setup({
      confirmLabel: "Delete",
      cancelLabel: "Keep",
      destructive: true,
    });
    expect(button("Keep")).toHaveFocus();
    await user.click(button("Delete"));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it("composes native attributes without losing internal behaviour", async () => {
    const ref = { current: null as HTMLDivElement | null };
    const onKeyDown = vi.fn();
    const { user, onCancel } = setup({ ref, className: "extra", id: "alert", onKeyDown });
    const dialog = screen.getByRole("alertdialog");
    expect(ref.current).toBe(dialog);
    expect(dialog).toHaveClass("extra");
    expect(dialog).toHaveAttribute("id", "alert");
    await user.keyboard("{Escape}");
    expect(onKeyDown).toHaveBeenCalled();
    expect(onCancel).toHaveBeenCalledTimes(1);
  });

  it("closes only the topmost dialog on Escape", async () => {
    const onOuterClose = vi.fn();
    const user = userEvent.setup();
    render(<Stacked onOuterClose={onOuterClose} />);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(onOuterClose).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onOuterClose).toHaveBeenCalledTimes(1);
  });

  it("releases the scroll lock when stacked dialogs close together", async () => {
    const user = userEvent.setup();
    render(<Stacked />);
    expect(document.body.style.overflow).toBe("hidden");
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(document.body.style.overflow).toBe("");
  });

  it("returns focus to the trigger when closed", () => {
    const view = (open: boolean) => (
      <>
        <button type="button">Trigger</button>
        <AlertDialog
          open={open}
          title="T"
          description="D"
          onCancel={() => {}}
          onConfirm={() => {}}
        />
      </>
    );
    const { rerender } = render(view(false));
    screen.getByRole("button", { name: "Trigger" }).focus();
    rerender(view(true));
    rerender(view(false));
    expect(screen.getByRole("button", { name: "Trigger" })).toHaveFocus();
  });

  it("has no accessibility violations", async () => {
    setup();
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});
