import { StrictMode, useState, act } from "react";
import { renderToString } from "react-dom/server";
import { hydrateRoot } from "react-dom/client";
import { vi } from "vitest";
import { Drawer } from "../Drawer";
import { AlertDialog } from "../AlertDialog";
import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "./Modal";

describe("Modal", () => {
  it("renders when open", () => {
    render(
      <Modal open onClose={() => {}} title="Test Modal">
        <p>Modal content</p>
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    expect(screen.getByText("Modal content")).toBeVisible();
  });

  it("does not render when closed", () => {
    render(
      <Modal open={false} onClose={() => {}} title="Test Modal">
        <p>Modal content</p>
      </Modal>,
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("has aria-modal attribute", () => {
    render(
      <Modal open onClose={() => {}} title="Test Modal">
        <p>Content</p>
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toHaveAttribute("aria-modal", "true");
  });

  it("has accessible title", () => {
    render(
      <Modal open onClose={() => {}} title="My Title">
        <p>Content</p>
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toHaveAccessibleName("My Title");
  });

  it("exposes the description", () => {
    render(
      <Modal open onClose={() => {}} title="Delete" description="This cannot be undone.">
        <p>Content</p>
      </Modal>,
    );
    expect(screen.getByRole("dialog")).toHaveAccessibleDescription("This cannot be undone.");
  });

  it("returns focus to the trigger when closed", () => {
    const view = (open: boolean) => (
      <>
        <button type="button">Trigger</button>
        <Modal open={open} onClose={() => {}} title="T">
          <p>Content</p>
        </Modal>
      </>
    );
    const { rerender } = render(view(false));
    screen.getByRole("button", { name: "Trigger" }).focus();
    rerender(view(true));
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
    rerender(view(false));
    expect(screen.getByRole("button", { name: "Trigger" })).toHaveFocus();
  });

  it("closes on Escape key", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Test">
        <p>Content</p>
      </Modal>,
    );
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on backdrop click", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(
      <Modal open onClose={onClose} title="Test">
        <p>Content</p>
      </Modal>,
    );
    await user.click(screen.getByTestId("modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("has no accessibility violations", async () => {
    render(
      <Modal open onClose={() => {}} title="Accessible Modal">
        <p>Content here</p>
      </Modal>,
    );
    // Il dialogo è in un portale: il container di render resta vuoto.
    const results = await axe(screen.getByRole("dialog"));
    expect(results).toHaveNoViolations();
  });
});

describe("Modal scroll lock", () => {
  it("restores the previous body overflow", () => {
    document.body.style.overflow = "clip";
    const { unmount } = render(
      <Modal open onClose={() => {}} title="T">
        x
      </Modal>,
    );
    unmount();
    expect(document.body.style.overflow).toBe("clip");
    document.body.style.overflow = "";
  });
});

describe("Modal labels", () => {
  it("lets the close label be replaced", () => {
    render(
      <Modal open onClose={() => {}} title="T" closeLabel="Chiudi">
        x
      </Modal>,
    );
    expect(screen.getByRole("button", { name: "Chiudi" })).toBeInTheDocument();
    expect(screen.getByRole("dialog")).not.toHaveAttribute("closelabel");
  });
});

describe("Modal server rendering", () => {
  it.each([
    [
      "Modal",
      <Modal key="m" open onClose={() => {}} title="T">
        x
      </Modal>,
    ],
    [
      "Drawer",
      <Drawer key="d" open onClose={() => {}} title="T">
        x
      </Drawer>,
    ],
    [
      "AlertDialog",
      <AlertDialog
        key="a"
        open
        title="T"
        description="d"
        onCancel={() => {}}
        onConfirm={() => {}}
      />,
    ],
  ])("renders nothing for an open %s", (_, element) => {
    expect(renderToString(element)).toBe("");
  });

  it.each([
    [false, "Close"],
    [true, "Field"],
  ])("traps and returns focus after hydration (autoFocus: %s)", async (auto, name) => {
    const view = (open: boolean) => (
      <StrictMode>
        <Modal open={open} onClose={() => {}} title="T">
          <input aria-label="Field" autoFocus={auto} />
        </Modal>
      </StrictMode>
    );
    const trigger = document.body.appendChild(document.createElement("button"));
    const container = document.body.appendChild(document.createElement("div"));
    container.innerHTML = renderToString(view(true));
    trigger.focus();
    const onRecoverableError = vi.fn();
    const root = await act(async () => hydrateRoot(container, view(true), { onRecoverableError }));
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(screen.getByLabelText(name)).toHaveFocus();
    expect(document.body.style.overflow).toBe("hidden");
    await userEvent.tab();
    expect(screen.getByRole("dialog")).toContainElement(document.activeElement as HTMLElement);
    act(() => root.render(view(false)));
    expect(trigger).toHaveFocus();
    act(() => root.unmount());
    trigger.remove();
    container.remove();
  });
});

function Nested({ strict = false, auto = false, onOuter = () => {} }) {
  const [outer, setOuter] = useState(false);
  const [inner, setInner] = useState(true);
  const tree = (
    <>
      <button type="button" onClick={() => setOuter(true)}>
        Trigger
      </button>
      <Modal
        open={outer}
        onClose={() => {
          onOuter();
          setOuter(false);
        }}
        title="Outer"
      >
        <button type="button">In outer</button>
        <AlertDialog
          open={inner}
          title="Inner"
          description="d"
          onCancel={() => setInner(false)}
          onConfirm={() => setOuter(false)}
        />
        <Modal open={false} onClose={() => {}} title="Unused">
          <input autoFocus={auto} />
        </Modal>
      </Modal>
    </>
  );
  return strict ? <StrictMode>{tree}</StrictMode> : tree;
}

describe("Nested dialogs opened in the same commit", () => {
  it.each([false, true])("gives Escape and focus to the child (StrictMode: %s)", async (strict) => {
    const user = userEvent.setup();
    const onOuter = vi.fn();
    render(<Nested strict={strict} onOuter={onOuter} />);
    const trigger = screen.getByRole("button", { name: "Trigger" });
    await user.click(trigger);
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("button", { name: "Cancel" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(onOuter).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog", { name: "Outer" })).toContainElement(
      document.activeElement as HTMLElement,
    );
    await user.keyboard("{Escape}");
    expect(onOuter).toHaveBeenCalledTimes(1);
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });

  it("returns focus to the trigger when both close together", async () => {
    const user = userEvent.setup();
    render(<Nested />);
    const trigger = screen.getByRole("button", { name: "Trigger" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Confirm" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(document.body.style.overflow).toBe("");
  });
});
