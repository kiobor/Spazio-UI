import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import { Alert } from "./Alert";

describe("Alert", () => {
  it("renders title and content", () => {
    render(<Alert title="Heads up">Your trial ends soon.</Alert>);
    expect(screen.getByText("Heads up")).toBeInTheDocument();
    expect(screen.getByText("Your trial ends soon.")).toBeInTheDocument();
  });

  it.each(["info", "success", "warning", "destructive"] as const)(
    "applies %s variant with a decorative icon and no live role",
    (variant) => {
      const { container } = render(<Alert variant={variant} title="Title" />);
      const subtle = variant === "info" ? "bg-primary-subtle" : `bg-${variant}-subtle`;
      expect(container.firstChild).toHaveClass(subtle);
      expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    },
  );

  it("is announced only when live is set", () => {
    render(
      <Alert live title="Payment failed">
        Try again.
      </Alert>,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Payment failed");
  });

  it("forwards ref, native attributes and className", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(
      <Alert ref={ref} id="notice" className="custom" data-testid="alert">
        Body
      </Alert>,
    );
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
    expect(screen.getByTestId("alert")).toHaveClass("custom");
    expect(screen.getByTestId("alert")).toHaveAttribute("id", "notice");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <>
        <Alert title="Info">Static message.</Alert>
        <Alert live variant="destructive" title="Error">
          Live message.
        </Alert>
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
