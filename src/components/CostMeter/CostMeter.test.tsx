import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import { CostMeter } from "./CostMeter";

describe("CostMeter", () => {
  it("shows tokens and cost without a bar when there is no budget", () => {
    render(<CostMeter tokens={12500} cost={0.0425} />);
    const group = screen.getByRole("group", { name: "Usage" });
    expect(group).toHaveTextContent("12,500");
    expect(group).toHaveTextContent("$0.0425");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
  });

  it.each([
    [0.5, ""],
    [0.8, "Approaching budget limit"],
    [1, "Budget limit reached"],
    [1.4, "Budget limit reached"],
  ])("states the budget condition in text at cost %s", (cost, warning) => {
    render(<CostMeter tokens={1} cost={cost} budget={1} />);
    expect(screen.getByRole("status").textContent).toBe(warning);
    expect(screen.getByRole("progressbar", { name: "Budget used" })).toHaveAttribute(
      "aria-valuetext",
      expect.stringContaining("of $1.00"),
    );
  });

  it("handles a zero budget without a misleading bar", () => {
    const { rerender } = render(<CostMeter tokens={0} cost={0} budget={0} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    rerender(<CostMeter tokens={1} cost={0.1} budget={0} />);
    expect(screen.getByRole("status")).toHaveTextContent("Budget limit reached");
    expect(screen.queryByRole("progressbar")).not.toBeInTheDocument();
  });

  it("overrides strings and formats, forwards ref, attributes and className", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(
      <CostMeter
        ref={ref}
        className="custom"
        id="c"
        tokens={5}
        cost={9}
        budget={10}
        warningThreshold={0.9}
        label="Consumo"
        tokensLabel="Token"
        costLabel="Costo"
        budgetLabel="Limite"
        warningLabel="Quasi al limite"
        formatCost={(v) => `${v} EUR`}
        formatTokens={(v) => `${v} tk`}
        formatBudget={(c, b) => `${c} su ${b}`}
      />,
    );
    expect(ref.current).toHaveAccessibleName("Consumo");
    expect(ref.current).toHaveTextContent("5 tk");
    expect(ref.current).toHaveTextContent("9 EUR su 10 EUR");
    expect(screen.getByRole("progressbar", { name: "Limite" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("Quasi al limite");
    expect(ref.current).toHaveClass("custom");
    expect(ref.current).toHaveAttribute("id", "c");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<CostMeter tokens={100} cost={2} budget={1} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
