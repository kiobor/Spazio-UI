import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Drawer } from "./Drawer";

const setup = (props: Partial<React.ComponentProps<typeof Drawer>> = {}) => {
  const onClose = vi.fn();
  const view = render(
    <Drawer open onClose={onClose} title="Settings" {...props}>
      <button type="button">Save</button>
    </Drawer>,
  );
  const user = userEvent.setup();
  return { ...view, user, onClose, dialog: screen.queryByRole("dialog") as HTMLElement };
};

describe("Drawer", () => {
  it("is a modal dialog with name and description", () => {
    const { dialog } = setup({ description: "Adjust preferences." });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(dialog).toHaveAccessibleName("Settings");
    expect(dialog).toHaveAccessibleDescription("Adjust preferences.");
  });

  it("renders nothing when closed", () => {
    setup({ open: false });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it.each([
    [undefined, "justify-end", "rounded-r-none"],
    ["right", "justify-end", "rounded-r-none"],
    ["left", "justify-start", "rounded-l-none"],
    ["bottom", "items-end", "rounded-b-none"],
  ] as const)("docks side %s", (side, overlayClass, panelClass) => {
    const { dialog } = setup({ side });
    expect(dialog.parentElement).toHaveClass(overlayClass, "p-0");
    expect(dialog.parentElement).not.toHaveClass("items-center", "p-4");
    expect(dialog).toHaveClass(panelClass, "animate-none");
    expect(dialog).not.toHaveClass("max-w-lg", "animate-[scaleIn_150ms_ease-out]");
  });

  it("closes with Escape, backdrop and close button", async () => {
    const { user, onClose } = setup();
    await user.keyboard("{Escape}");
    await user.click(screen.getByTestId("modal-backdrop"));
    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(3);
  });

  it("traps focus and locks scrolling", async () => {
    const { user, unmount } = setup();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Save" })).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
    unmount();
    expect(document.body.style.overflow).toBe("");
  });

  it("passes ref, native attributes and className to the panel", async () => {
    const ref = { current: null as HTMLDivElement | null };
    const onClick = vi.fn();
    const { user, dialog } = setup({
      ref,
      className: "extra",
      id: "drawer",
      onClick,
      "aria-describedby": "more",
      description: "D",
    });
    expect(ref.current).toBe(dialog);
    expect(dialog).toHaveClass("extra");
    expect(dialog).toHaveAttribute("id", "drawer");
    expect(dialog.getAttribute("aria-describedby")?.split(" ")).toContain("more");
    expect(dialog.getAttribute("aria-describedby")?.split(" ")).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "Save" }));
    expect(onClick).toHaveBeenCalled();
  });

  it("stays open when content prevents the default of Escape", async () => {
    const { user, onClose } = setup({ onKeyDown: (e) => e.preventDefault() });
    await user.keyboard("{Escape}");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("has no accessibility violations", async () => {
    setup();
    expect(
      await axe(document.body, { rules: { region: { enabled: false } } }),
    ).toHaveNoViolations();
  });
});

describe("Drawer labels", () => {
  it("inherits the replaceable close label from Modal", () => {
    setup({ closeLabel: "Chiudi" });
    expect(screen.getByRole("button", { name: "Chiudi" })).toBeInTheDocument();
  });
});
