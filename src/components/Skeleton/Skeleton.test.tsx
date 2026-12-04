import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render } from "@testing-library/react";
import { Skeleton } from "./Skeleton";

describe("Skeleton", () => {
  it("is hidden from assistive technology", () => {
    const { container } = render(<Skeleton />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
    expect(container.firstChild).toHaveClass("animate-pulse", "bg-border");
  });

  it("stays hidden even if aria-hidden is passed", () => {
    const { container } = render(<Skeleton aria-hidden={false} />);
    expect(container.firstChild).toHaveAttribute("aria-hidden", "true");
  });

  it("forwards ref, native attributes and className", () => {
    const ref = { current: null as HTMLDivElement | null };
    const { container } = render(<Skeleton ref={ref} className="h-10 w-10" data-x="1" />);
    expect(ref.current).toBe(container.firstChild);
    expect(container.firstChild).toHaveClass("h-10", "w-10");
    expect(container.firstChild).not.toHaveClass("h-4", "w-full");
    expect(container.firstChild).toHaveAttribute("data-x", "1");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Skeleton />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
