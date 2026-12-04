import { useState } from "react";
import { createPortal } from "react-dom";
import { describe, it, expect, vi, afterEach } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Popover } from "./Popover";
import { Modal } from "../Modal";

const setup = (props: Partial<React.ComponentProps<typeof Popover>> = {}) => {
  const view = render(
    <>
      <button type="button">Before</button>
      <Popover label="Filters" {...props}>
        <button type="button">Inside</button>
        <p>Some text</p>
      </Popover>
      <button type="button">Outside</button>
    </>,
  );
  const user = userEvent.setup();
  const trigger = screen.getByRole("button", { name: "Filters" });
  return { ...view, user, trigger };
};

describe("Popover", () => {
  afterEach(() => vi.restoreAllMocks());

  it("toggles a non-modal dialog and exposes its state", async () => {
    const { user, trigger } = setup();
    expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).not.toHaveAttribute("aria-controls");
    await user.click(trigger);
    const dialog = screen.getByRole("dialog", { name: "Filters" });
    expect(dialog).not.toHaveAttribute("aria-modal");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(trigger).toHaveAttribute("aria-controls", dialog.id);
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes with Escape from inside and returns focus", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.tab();
    expect(screen.getByRole("button", { name: "Inside" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes on outside click without stealing focus", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    const outside = screen.getByRole("button", { name: "Outside" });
    await user.click(outside);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(outside).toHaveFocus();
  });

  it("stays open when clicking its own text", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.click(screen.getByText("Some text"));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("closes when focus leaves, forwards or backwards", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    await user.tab();
    await user.tab();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
    await user.click(trigger);
    await user.tab({ shift: true });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Before" })).toHaveFocus();
  });

  it("closes only itself with Escape inside a Modal", async () => {
    const onClose = vi.fn();
    const user = userEvent.setup();
    render(
      <Modal open onClose={onClose} title="M">
        <Popover label="Filters">Content</Popover>
      </Modal>,
    );
    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog", { name: "Filters" })).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("composes user handlers and respects preventDefault", async () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    const onKeyDown = vi.fn();
    const onBlur = vi.fn();
    const { user, trigger } = setup({ onClick, onKeyDown, onBlur });
    await user.click(trigger);
    expect(onClick).toHaveBeenCalled();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await user.keyboard("a");
    expect(onKeyDown).toHaveBeenCalled();
    await user.tab();
    expect(onBlur).toHaveBeenCalled();
  });

  it("shifts the panel to stay inside a narrow viewport", async () => {
    vi.spyOn(document.documentElement, "clientWidth", "get").mockReturnValue(320);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      left: 200,
      right: 488,
    } as DOMRect);
    const { user, trigger } = setup();
    await user.click(trigger);
    expect(screen.getByRole("dialog").style.left).toBe("-176px");
  });

  it("forwards the ref, native attributes and class names", async () => {
    const ref = { current: null as HTMLButtonElement | null };
    const { user, trigger } = setup({
      ref,
      className: "extra",
      contentClassName: "panel-extra",
      name: "f",
    });
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveClass("extra");
    expect(trigger).toHaveAttribute("name", "f");
    await user.click(trigger);
    expect(screen.getByRole("dialog")).toHaveClass("panel-extra");
  });

  it("has no accessibility violations, closed and open", async () => {
    const { container, user, trigger } = setup();
    expect(await axe(container)).toHaveNoViolations();
    await user.click(trigger);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Popover ref", () => {
  it("stays attached across rerenders and runs its cleanup", () => {
    const cleanup = vi.fn();
    const ref = vi.fn(() => cleanup);
    const view = () => (
      <Popover ref={ref} label="L">
        x
      </Popover>
    );
    const { rerender, unmount } = render(view());
    rerender(view());
    expect(ref).toHaveBeenCalledTimes(1);
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});

function WithPortal({ onClose = () => {} }) {
  const [modal, setModal] = useState(false);
  return (
    <>
      <Popover label="Filters">
        <button type="button" onClick={() => setModal(true)}>
          Open modal
        </button>
        <Modal
          open={modal}
          onClose={() => {
            onClose();
            setModal(false);
          }}
          title="Nested"
        >
          <input aria-label="Field" />
          <p>Modal text</p>
        </Modal>
        {createPortal(<button type="button">Floating</button>, document.body)}
      </Popover>
      <button type="button">Outside</button>
    </>
  );
}

describe("Popover with portals", () => {
  const openModal = async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<WithPortal onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "Filters" }));
    await user.click(screen.getByRole("button", { name: "Open modal" }));
    return { user, onClose };
  };

  it("keeps a Modal alive while focus and pointer are inside it", async () => {
    const { user } = await openModal();
    expect(screen.getByRole("dialog", { name: "Nested" })).toBeInTheDocument();
    await user.click(screen.getByRole("textbox", { name: "Field" }));
    await user.click(screen.getByText("Modal text"));
    await user.tab();
    expect(screen.getByRole("dialog", { name: "Nested" })).toBeInTheDocument();
  });

  it("leaves Escape to the Modal, then closes with the next one", async () => {
    const { user, onClose } = await openModal();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Open modal" })).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("handles a plain portal as its own content, and still closes outside", async () => {
    const user = userEvent.setup();
    render(<WithPortal />);
    const trigger = screen.getByRole("button", { name: "Filters" });
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Floating" }));
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    await user.click(trigger);
    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
