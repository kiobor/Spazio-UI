import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import { BarChart } from "./BarChart";

const chart = (
  <BarChart
    title="Visits"
    summary="Friday had the most visits."
    categoryLabel="Day"
    valueLabel="Visits"
    data={[
      { label: "Thu", value: 4 },
      { label: "Fri", value: 9 },
    ]}
  />
);

describe("BarChart", () => {
  it("offers a summary and the data as a table", () => {
    render(chart);
    expect(screen.getByRole("figure", { name: "Visits" })).toHaveTextContent(
      "Friday had the most visits.",
    );
    expect(screen.getByRole("table", { hidden: true })).toHaveTextContent("Fri9");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(chart);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("keeps the bars visible in forced colors", () => {
    const { container } = render(
      <BarChart
        title="T"
        summary="S"
        categoryLabel="C"
        valueLabel="V"
        data={[{ label: "a", value: 1 }]}
      />,
    );
    expect(container.querySelector(".bg-primary")).toHaveClass("forced-colors:bg-[CanvasText]");
  });
});
