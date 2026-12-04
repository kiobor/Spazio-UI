import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Switch } from "./Switch";

describe("Switch", () => {
  it("renders with switch role", () => {
    render(<Switch aria-label="Toggle" />);
    expect(screen.getByRole("switch")).toBeInTheDocument();
  });

  it("toggles on click", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="Toggle" onCheckedChange={onChange} />);
    await user.click(screen.getByRole("switch"));
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("supports controlled checked state", () => {
    render(<Switch aria-label="Toggle" checked />);
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });

  it("forwards ref", () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(<Switch ref={ref} aria-label="Toggle" />);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it("supports keyboard toggle with Space", async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Switch aria-label="Toggle" onCheckedChange={onChange} />);
    screen.getByRole("switch").focus();
    await user.keyboard(" ");
    expect(onChange).toHaveBeenCalledWith(true);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Switch aria-label="Enable notifications" />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

describe("Switch handlers", () => {
  it("keeps toggling when the user passes onClick", async () => {
    const onClick = vi.fn();
    render(<Switch aria-label="Toggle" onClick={onClick} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "true");
  });

  it("does not toggle when onClick calls preventDefault", async () => {
    render(<Switch aria-label="Toggle" onClick={(e) => e.preventDefault()} />);
    await userEvent.click(screen.getByRole("switch"));
    expect(screen.getByRole("switch")).toHaveAttribute("aria-checked", "false");
  });

  it("extends the small size pointer target to 24px", () => {
    render(<Switch size="sm" aria-label="Piccolo" />);
    // 16px di padding box (h-5 meno il bordo) più 4px sopra e sotto.
    expect(screen.getByRole("switch")).toHaveClass(
      "h-5",
      "relative",
      "after:absolute",
      "after:inset-x-0",
      "after:-inset-y-1",
    );
  });
});
