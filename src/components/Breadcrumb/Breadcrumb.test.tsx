import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Breadcrumb } from "./Breadcrumb";

const items = [
  { label: "Home", href: "/" },
  { label: "Projects", href: "/projects" },
  { label: "Spazio", href: "/projects/spazio" },
];

describe("Breadcrumb", () => {
  it("is a labelled nav with an ordered list", () => {
    render(<Breadcrumb items={items} />);
    const nav = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(nav.querySelector("ol")).toBeInTheDocument();
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
  });

  it("accepts a custom label", () => {
    render(<Breadcrumb items={items} aria-label="You are here" />);
    expect(screen.getByRole("navigation", { name: "You are here" })).toBeInTheDocument();
  });

  it("marks only the last item as the current page", () => {
    render(<Breadcrumb items={items} />);
    expect(screen.getByRole("link", { name: "Spazio" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveAttribute("aria-current");
    expect(screen.getByRole("link", { name: "Projects" })).not.toHaveAttribute("aria-current");
  });

  it("renders an item without href as text", () => {
    render(<Breadcrumb items={[{ label: "Home", href: "/" }, { label: "Settings" }]} />);
    expect(screen.queryByRole("link", { name: "Settings" })).not.toBeInTheDocument();
    expect(screen.getByText("Settings")).toHaveAttribute("aria-current", "page");
  });

  it("passes anchor attributes to links", async () => {
    const onClick = vi.fn((e: React.MouseEvent) => e.preventDefault());
    render(<Breadcrumb items={[{ label: "Home", href: "/", onClick }, { label: "Here" }]} />);
    await userEvent.setup().click(screen.getByRole("link", { name: "Home" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("hides separators from assistive technology", () => {
    const { container } = render(<Breadcrumb items={items} />);
    const separators = container.querySelectorAll("svg");
    expect(separators).toHaveLength(2);
    separators.forEach((s) => expect(s).toHaveAttribute("aria-hidden", "true"));
  });

  it("gives links a target of at least 24px and lets the list wrap", () => {
    const { container } = render(<Breadcrumb items={items} />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveClass("min-h-6", "min-w-6");
    expect(container.querySelector("ol")).toHaveClass("flex-wrap");
  });

  it("forwards ref and className", () => {
    const ref = { current: null as HTMLElement | null };
    render(<Breadcrumb ref={ref} items={items} className="custom" />);
    expect(ref.current).toBe(screen.getByRole("navigation"));
    expect(ref.current).toHaveClass("custom");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Breadcrumb items={items} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
