import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "./Card";

describe("Card", () => {
  it("renders a full card composition", () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
        </CardHeader>
        <CardContent>Content here</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    expect(screen.getByText("Title")).toBeInTheDocument();
    expect(screen.getByText("Description")).toBeInTheDocument();
    expect(screen.getByText("Content here")).toBeInTheDocument();
    expect(screen.getByText("Footer")).toBeInTheDocument();
  });

  it("forwards ref on Card", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(<Card ref={ref}>Test</Card>);
    expect(ref.current).toBeInstanceOf(HTMLDivElement);
  });

  it("applies interactive variant", () => {
    const { container } = render(<Card variant="interactive">Test</Card>);
    expect(container.firstChild).toHaveClass("cursor-pointer");
  });

  it("merges custom className", () => {
    const { container } = render(<Card className="custom">Test</Card>);
    expect(container.firstChild).toHaveClass("custom");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Card>
        <CardHeader>
          <CardTitle>Test Card</CardTitle>
        </CardHeader>
        <CardContent>Content</CardContent>
      </Card>,
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("renders the child element with asChild, keeping classes and ref", async () => {
    const ref = { current: null as HTMLDivElement | null };
    const { container } = render(
      <Card asChild variant="interactive" ref={ref}>
        <a href="#progetto">Progetto</a>
      </Card>,
    );
    const link = screen.getByRole("link", { name: "Progetto" });
    expect(container.firstChild).toBe(link);
    expect(link).toHaveClass("cursor-pointer", "block");
    expect(ref.current).toBe(link);
    expect(await axe(container)).toHaveNoViolations();
  });
});
