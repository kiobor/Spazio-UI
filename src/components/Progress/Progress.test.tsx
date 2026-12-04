import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import { Progress } from "./Progress";

describe("Progress", () => {
  it("exposes name and value", () => {
    render(<Progress aria-label="Upload" value={40} />);
    const bar = screen.getByRole("progressbar", { name: "Upload" });
    expect(bar).toHaveAttribute("aria-valuenow", "40");
    expect(bar).toHaveAttribute("aria-valuemin", "0");
    expect(bar).toHaveAttribute("aria-valuemax", "100");
    expect(bar.firstChild).toHaveStyle({ width: "40%" });
  });

  it("supports a custom max and aria-labelledby", () => {
    render(
      <>
        <span id="files">Files</span>
        <Progress aria-labelledby="files" value={1} max={4} />
      </>,
    );
    const bar = screen.getByRole("progressbar", { name: "Files" });
    expect(bar).toHaveAttribute("aria-valuemax", "4");
    expect(bar.firstChild).toHaveStyle({ width: "25%" });
  });

  it.each([
    [-5, "0"],
    [150, "100"],
  ])("clamps %s", (value, expected) => {
    render(<Progress aria-label="Upload" value={value} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuenow", expected);
  });

  it("falls back to a max of 100 when max is not positive", () => {
    render(<Progress aria-label="Upload" value={50} max={0} />);
    expect(screen.getByRole("progressbar")).toHaveAttribute("aria-valuemax", "100");
  });

  it.each([undefined, Number.NaN])("is indeterminate when value is %s", (value) => {
    render(<Progress aria-label="Loading" value={value} />);
    const bar = screen.getByRole("progressbar");
    expect(bar).not.toHaveAttribute("aria-valuenow");
    expect(bar.firstChild).toHaveClass("animate-pulse");
  });

  it("forwards ref, native attributes and className", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<Progress ref={ref} aria-label="Upload" className="custom" aria-valuetext="Half" />);
    expect(ref.current).toBe(screen.getByRole("progressbar"));
    expect(ref.current).toHaveClass("custom");
    expect(ref.current).toHaveAttribute("aria-valuetext", "Half");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <>
        <Progress aria-label="Upload" value={30} />
        <Progress aria-label="Sync" />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
