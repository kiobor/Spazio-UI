import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Menu, type MenuItem } from "./Menu";

const setup = (props: Partial<React.ComponentProps<typeof Menu>> = {}) => {
  const onSelect = vi.fn();
  const onDisabled = vi.fn();
  const items: MenuItem[] = [
    { id: "edit", label: "Edit", onSelect },
    { id: "duplicate", label: "Duplicate", disabled: true, onSelect: onDisabled },
    { id: "delete", label: "Delete", onSelect: vi.fn() },
  ];
  const view = render(
    <>
      <Menu label="Actions" items={items} {...props} />
      <button type="button">Outside</button>
    </>,
  );
  const user = userEvent.setup();
  const trigger = screen.getByRole("button", { name: "Actions" });
  const item = (name: string) => screen.getByRole("menuitem", { name });
  return { ...view, user, trigger, item, onSelect, onDisabled };
};

describe("Menu", () => {
  it("exposes the popup state on the button", async () => {
    const { user, trigger } = setup();
    expect(trigger).toHaveAttribute("aria-haspopup", "menu");
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    await user.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu", { name: "Actions" })).toBeInTheDocument();
    await user.click(trigger);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it.each([
    ["{Enter}", "Edit"],
    [" ", "Edit"],
    ["{ArrowDown}", "Edit"],
    ["{ArrowUp}", "Delete"],
  ])("opens with %j and focuses %s", async (key, name) => {
    const { user, trigger, item } = setup();
    trigger.focus();
    await user.keyboard(key);
    expect(item(name)).toHaveFocus();
  });

  it("moves with arrows, Home and End, including disabled items", async () => {
    const { user, trigger, item } = setup();
    trigger.focus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(item("Duplicate")).toHaveFocus();
    expect(item("Duplicate")).toHaveAttribute("aria-disabled", "true");
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(item("Edit")).toHaveFocus();
    await user.keyboard("{ArrowUp}");
    expect(item("Delete")).toHaveFocus();
    await user.keyboard("{Home}");
    expect(item("Edit")).toHaveFocus();
    await user.keyboard("{End}");
    expect(item("Delete")).toHaveFocus();
  });

  it("does not activate a disabled item", async () => {
    const { user, trigger, onDisabled } = setup();
    trigger.focus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Enter}");
    expect(onDisabled).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("selects with Enter, closes and returns focus", async () => {
    const { user, trigger, onSelect } = setup();
    trigger.focus();
    await user.keyboard("{Enter}{Enter}");
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes with Escape and returns focus, even with every item disabled", async () => {
    const { user, trigger } = setup({
      items: [{ id: "a", label: "A", disabled: true, onSelect: vi.fn() }],
    });
    trigger.focus();
    await user.keyboard("{ArrowDown}{ArrowDown}{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it("closes with Tab and moves to the next control", async () => {
    const { user, trigger } = setup();
    trigger.focus();
    await user.keyboard("{ArrowDown}");
    await user.tab();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();
  });

  it("closes on outside click without taking focus back", async () => {
    const { user, trigger } = setup();
    await user.click(trigger);
    const outside = screen.getByRole("button", { name: "Outside" });
    await user.click(outside);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(outside).toHaveFocus();
  });

  it("composes user handlers and respects preventDefault", async () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    const { user, trigger } = setup({ onClick });
    await user.click(trigger);
    expect(onClick).toHaveBeenCalled();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("forwards the ref and merges className", () => {
    const ref = { current: null as HTMLButtonElement | null };
    const { trigger } = setup({ ref, className: "extra" });
    expect(ref.current).toBe(trigger);
    expect(trigger).toHaveClass("extra");
  });

  it("has no accessibility violations, closed and open", async () => {
    const { container, user, trigger } = setup();
    expect(await axe(container)).toHaveNoViolations();
    await user.click(trigger);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("keeps focus on the item when the menu padding is clicked", async () => {
    const { user, trigger, item } = setup();
    await user.click(trigger);
    await user.click(screen.getByRole("menu"));
    expect(item("Edit")).toHaveFocus();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });
});

describe("Menu ref", () => {
  it("stays attached across rerenders and runs its cleanup", () => {
    const cleanup = vi.fn();
    const ref = vi.fn(() => cleanup);
    const view = () => <Menu ref={ref} label="L" items={[]} />;
    const { rerender, unmount } = render(view());
    rerender(view());
    expect(ref).toHaveBeenCalledTimes(1);
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});
