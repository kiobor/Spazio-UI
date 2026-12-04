import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tooltip } from "./Tooltip";
import { Modal } from "../Modal";

describe("Tooltip", () => {
  it("hides on Escape", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Hint" delay={0}>
        <button type="button">Target</button>
      </Tooltip>,
    );
    await user.tab();
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("keeps the child's own description", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Hint" delay={0}>
        <button type="button" aria-describedby="help">
          Target
        </button>
      </Tooltip>,
    );
    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("aria-describedby", "help");
    await user.tab();
    const tooltip = await screen.findByRole("tooltip");
    expect(button).toHaveAttribute("aria-describedby", `help ${tooltip.id}`);
  });

  it("shows tooltip on hover", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Helpful tip">
        <button>Hover me</button>
      </Tooltip>,
    );
    await user.hover(screen.getByRole("button"));
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Helpful tip");
  });

  it("hides tooltip on mouse leave", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Helpful tip">
        <button>Hover me</button>
      </Tooltip>,
    );
    await user.hover(screen.getByRole("button"));
    await screen.findByRole("tooltip");
    await user.unhover(screen.getByRole("button"));
    await vi.waitFor(() => {
      expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    });
  });

  it("shows tooltip on focus", async () => {
    const user = userEvent.setup();
    render(
      <Tooltip content="Focus tip">
        <button>Focus me</button>
      </Tooltip>,
    );
    await user.tab();
    expect(await screen.findByRole("tooltip")).toHaveTextContent("Focus tip");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Tooltip content="Tip">
        <button>Action</button>
      </Tooltip>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

describe("Tooltip dismissal and timers", () => {
  afterEach(() => vi.useRealTimers());

  const target = (delay = 0) => (
    <Tooltip content="Hint" delay={delay}>
      <button type="button">Target</button>
    </Tooltip>
  );

  it("Escape closes the tooltip first, then the enclosing dialog", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const view = (title: string) => (
      <Modal open onClose={() => onClose()} title={title}>
        {target()}
      </Modal>
    );
    const { rerender } = render(view("a"));
    // onClose nuovo a ogni render: il listener del dialogo si registra di nuovo.
    rerender(view("b"));
    await user.tab();
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
    await user.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not consume Escape while closed", () => {
    render(target());
    expect(fireEvent.keyDown(screen.getByRole("button"), { key: "Escape" })).toBe(true);
  });

  it("leaves no pending timer after hover and focus", () => {
    vi.useFakeTimers();
    render(target(200));
    const button = screen.getByRole("button");
    fireEvent.mouseEnter(button.parentElement!);
    act(() => vi.advanceTimersByTime(100));
    act(() => button.focus());
    act(() => button.blur());
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("stays open on pointer leave while the trigger has keyboard focus", async () => {
    const user = userEvent.setup();
    render(target());
    await user.tab();
    await screen.findByRole("tooltip");
    await user.hover(screen.getByRole("button"));
    await user.unhover(screen.getByRole("button"));
    expect(screen.getByRole("tooltip")).toBeInTheDocument();
    await user.tab();
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("closes on pointer leave after a mouse click", async () => {
    const user = userEvent.setup();
    render(target());
    await user.click(screen.getByRole("button"));
    await screen.findByRole("tooltip");
    await user.unhover(screen.getByRole("button"));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
