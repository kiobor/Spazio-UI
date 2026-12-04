import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "./Checkbox";

describe("Checkbox", () => {
  it("renders a native checkbox named by its visible label", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Accept terms" />);
    const box = screen.getByRole("checkbox", { name: "Accept terms" });
    expect(box).toHaveAttribute("type", "checkbox");
    await user.click(screen.getByText("Accept terms"));
    expect(box).toBeChecked();
  });

  it("forwards ref, native attributes and className to the input", () => {
    const ref = { current: null as HTMLInputElement | null };
    render(<Checkbox ref={ref} aria-label="x" name="terms" className="custom" />);
    expect(ref.current).toBe(screen.getByRole("checkbox"));
    expect(ref.current).toHaveAttribute("name", "terms");
    expect(ref.current).toHaveClass("custom", "accent-primary", "size-6");
  });

  it("supports callback refs", () => {
    const ref = vi.fn();
    render(<Checkbox ref={ref} aria-label="x" />);
    expect(ref).toHaveBeenCalledWith(screen.getByRole("checkbox"));
  });

  it("sets and clears the indeterminate state", () => {
    const { rerender } = render(<Checkbox label="All" indeterminate />);
    expect(screen.getByRole<HTMLInputElement>("checkbox").indeterminate).toBe(true);
    expect(screen.getByRole("checkbox")).toBePartiallyChecked();
    rerender(<Checkbox label="All" indeterminate={false} />);
    expect(screen.getByRole<HTMLInputElement>("checkbox").indeterminate).toBe(false);
  });

  it("keeps indeterminate after a click while the prop stays true", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Checkbox label="All" indeterminate onChange={onChange} />);
    await user.click(screen.getByRole("checkbox"));
    expect(onChange).toHaveBeenCalledOnce();
    expect(screen.getByRole<HTMLInputElement>("checkbox").indeterminate).toBe(true);
  });

  it("does not toggle when disabled", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Off" disabled />);
    await user.click(screen.getByText("Off"));
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <>
        <Checkbox label="One" />
        <Checkbox label="Two" indeterminate />
        <Checkbox aria-label="Three" disabled />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Checkbox ref", () => {
  it("stays attached across rerenders and runs its cleanup", () => {
    const cleanup = vi.fn();
    const ref = vi.fn(() => cleanup);
    const view = () => <Checkbox ref={ref} aria-label="L" />;
    const { rerender, unmount } = render(view());
    rerender(view());
    expect(ref).toHaveBeenCalledTimes(1);
    unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
  });
});
