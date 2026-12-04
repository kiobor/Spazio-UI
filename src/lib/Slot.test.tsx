import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { axe } from "vitest-axe";
import { Slot } from "./Slot";

describe("Slot", () => {
  it("renders child element with merged props", () => {
    render(
      <Slot data-testid="slot" className="slot-class">
        <a href="/test" className="child-class">
          Link
        </a>
      </Slot>,
    );

    const el = screen.getByTestId("slot");
    expect(el.tagName).toBe("A");
    expect(el).toHaveAttribute("href", "/test");
    expect(el.className).toContain("slot-class");
    expect(el.className).toContain("child-class");
  });

  it("forwards ref to child", () => {
    const ref = { current: null as HTMLAnchorElement | null };
    render(
      <Slot ref={ref}>
        <a href="/test">Link</a>
      </Slot>,
    );
    expect(ref.current).toBeInstanceOf(HTMLAnchorElement);
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Slot>
        <a href="/test">Link</a>
      </Slot>,
    );
    const results = await axe(container);
    expect(results.violations).toHaveLength(0);
  });
});

describe("Slot composition", () => {
  it("calls both the child and the slot handler, child first", () => {
    const calls: string[] = [];
    render(
      <Slot onClick={() => calls.push("slot")}>
        <button onClick={() => calls.push("child")}>Go</button>
      </Slot>,
    );
    screen.getByRole("button").click();
    expect(calls).toEqual(["child", "slot"]);
  });

  it("keeps the child ref and merges style", () => {
    const own = { current: null as HTMLButtonElement | null };
    const outer = { current: null as HTMLElement | null };
    render(
      <Slot ref={outer} style={{ color: "red" }}>
        <button ref={own} style={{ margin: 1 }}>
          Go
        </button>
      </Slot>,
    );
    expect(own.current).toBe(outer.current);
    expect(own.current).not.toBeNull();
    expect(own.current!.style.color).toBe("red");
    expect(own.current!.style.margin).toBe("1px");
  });
});
