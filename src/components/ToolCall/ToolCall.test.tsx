import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import { ToolCall } from "./ToolCall";

describe("ToolCall", () => {
  it.each([
    ["pending", "Pending"],
    ["running", "Running"],
    ["success", "Succeeded"],
    ["error", "Failed"],
  ] as const)("shows %s as text with a decorative icon", (status, text) => {
    const { container } = render(<ToolCall name="search_docs" status={status} />);
    expect(screen.getByRole("status")).toHaveTextContent(`search_docs: ${text}`);
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("renders collapsed native details only for provided input and output", () => {
    const { container, rerender } = render(<ToolCall name="a" status="pending" />);
    expect(container.querySelector("details")).toBeNull();
    rerender(<ToolCall name="a" status="success" input="in" output="" />);
    const details = container.querySelectorAll("details");
    expect(details).toHaveLength(2);
    expect(details[0]).not.toHaveAttribute("open");
    expect(screen.getByText("Input").tagName).toBe("SUMMARY");
  });

  it("overrides strings and forwards ref, attributes and className", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(
      <ToolCall
        ref={ref}
        className="custom"
        id="call"
        name="a"
        status="error"
        statusLabels={{ error: "Errore" }}
        output="boom"
        outputLabel="Risultato"
      />,
    );
    expect(screen.getByRole("status")).toHaveTextContent("Errore");
    expect(screen.getByText("Risultato")).toBeInTheDocument();
    expect(ref.current).toHaveClass("custom");
    expect(ref.current).toHaveAttribute("id", "call");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<ToolCall name="a" status="running" input="x" output="y" />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
