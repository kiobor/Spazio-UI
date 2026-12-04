import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import { DiffViewer, type DiffLine } from "./DiffViewer";

const lines: DiffLine[] = [
  { type: "context", text: "const a = 1;" },
  { type: "remove", text: "const b = 2;" },
  { type: "add", text: "const b = 3;" },
];

describe("DiffViewer", () => {
  it("marks changes with symbols and screen reader text", () => {
    render(<DiffViewer lines={lines} />);
    const [context, removed, added] = screen.getAllByRole("listitem");
    expect(context).not.toHaveTextContent(/Added|Removed/);
    expect(removed).toHaveTextContent("-Removed: const b = 2;");
    expect(added).toHaveTextContent("+Added: const b = 3;");
    expect(added.querySelector("[aria-hidden=true]")).toHaveTextContent("+");
  });

  it("is a focusable labelled scroll region", () => {
    render(<DiffViewer lines={lines} />);
    const region = screen.getByRole("region", { name: "File changes" });
    expect(region).toHaveAttribute("tabindex", "0");
    expect(region).toHaveClass("overflow-x-auto");
  });

  it("overrides strings and forwards ref, attributes and className", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(
      <DiffViewer
        ref={ref}
        className="custom"
        id="d"
        lines={lines}
        label="Modifiche"
        addedLabel="Aggiunta"
        removedLabel="Rimossa"
      />,
    );
    expect(screen.getByRole("region", { name: "Modifiche" })).toBe(ref.current);
    expect(ref.current).toHaveClass("custom");
    expect(ref.current).toHaveTextContent("Aggiunta:");
    expect(ref.current).toHaveTextContent("Rimossa:");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<DiffViewer lines={lines} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
