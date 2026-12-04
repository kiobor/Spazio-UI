import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "./Tabs";

describe("Tabs", () => {
  const renderTabs = () =>
    render(
      <Tabs defaultValue="tab1">
        <TabsList>
          <TabsTrigger value="tab1">Tab 1</TabsTrigger>
          <TabsTrigger value="tab2">Tab 2</TabsTrigger>
        </TabsList>
        <TabsContent value="tab1">Content 1</TabsContent>
        <TabsContent value="tab2">Content 2</TabsContent>
      </Tabs>,
    );

  it("renders tabs with correct roles", () => {
    renderTabs();
    expect(screen.getByRole("tablist")).toBeInTheDocument();
    expect(screen.getAllByRole("tab")).toHaveLength(2);
    expect(screen.getByRole("tabpanel")).toBeInTheDocument();
  });

  it("shows default tab content", () => {
    renderTabs();
    expect(screen.getByText("Content 1")).toBeVisible();
  });

  it("switches tab on click", async () => {
    const user = userEvent.setup();
    renderTabs();
    await user.click(screen.getByRole("tab", { name: "Tab 2" }));
    expect(screen.getByText("Content 2")).toBeVisible();
  });

  it("navigates tabs with arrow keys", async () => {
    const user = userEvent.setup();
    renderTabs();
    screen.getByRole("tab", { name: "Tab 1" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("tab", { name: "Tab 2" })).toHaveFocus();
  });

  it("does not activate on arrow keys by default", async () => {
    const user = userEvent.setup();
    renderTabs();
    screen.getByRole("tab", { name: "Tab 1" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Content 1")).toBeVisible();
  });

  it("activates on arrow keys in automatic mode", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a" activationMode="automatic">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    );
    screen.getByRole("tab", { name: "A" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(screen.getByText("Panel B")).toBeVisible();
  });

  it("keeps its behaviour when the user passes handlers", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    const onKeyDown = vi.fn();
    render(
      <Tabs defaultValue="a">
        <TabsList onKeyDown={onKeyDown}>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" onClick={onClick}>
            B
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    );
    screen.getByRole("tab", { name: "A" }).focus();
    await user.keyboard("{ArrowRight}");
    expect(onKeyDown).toHaveBeenCalled();
    expect(screen.getByRole("tab", { name: "B" })).toHaveFocus();
    await user.click(screen.getByRole("tab", { name: "B" }));
    expect(onClick).toHaveBeenCalled();
    expect(screen.getByText("Panel B")).toBeVisible();
  });

  it("lets the user cancel activation with preventDefault", async () => {
    const user = userEvent.setup();
    render(
      <Tabs defaultValue="a">
        <TabsList>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b" onClick={(e) => e.preventDefault()}>
            B
          </TabsTrigger>
        </TabsList>
        <TabsContent value="a">Panel A</TabsContent>
        <TabsContent value="b">Panel B</TabsContent>
      </Tabs>,
    );
    await user.click(screen.getByRole("tab", { name: "B" }));
    expect(screen.getByText("Panel A")).toBeVisible();
  });

  it("has correct aria-selected attribute", () => {
    renderTabs();
    expect(screen.getByRole("tab", { name: "Tab 1" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tab", { name: "Tab 2" })).toHaveAttribute("aria-selected", "false");
  });

  it("has no accessibility violations", async () => {
    const { container } = renderTabs();
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it("marks the selected tab in forced colors", () => {
    renderTabs();
    expect(screen.getByRole("tab", { name: "Tab 1" })).toHaveClass(
      "forced-colors:border-b-2",
      "forced-colors:border-[Highlight]",
    );
    expect(screen.getByRole("tab", { name: "Tab 2" })).not.toHaveClass("forced-colors:border-b-2");
  });

  it("builds valid ids from values with spaces", () => {
    render(
      <Tabs defaultValue="my tab">
        <TabsList>
          <TabsTrigger value="my tab">A</TabsTrigger>
        </TabsList>
        <TabsContent value="my tab">Panel A</TabsContent>
      </Tabs>,
    );
    const tab = screen.getByRole("tab");
    const panel = screen.getByRole("tabpanel", { name: "A" });
    expect(tab.id).not.toMatch(/\s/);
    expect(panel.id).not.toMatch(/\s/);
    expect(tab).toHaveAttribute("aria-controls", panel.id);
  });

  it("sets aria-controls only on the tab whose panel is rendered", () => {
    renderTabs();
    expect(screen.getByRole("tab", { name: "Tab 1" })).toHaveAttribute(
      "aria-controls",
      screen.getByRole("tabpanel").id,
    );
    expect(screen.getByRole("tab", { name: "Tab 2" })).not.toHaveAttribute("aria-controls");
  });
});
