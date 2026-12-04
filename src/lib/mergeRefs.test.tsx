import { createRef } from "react";
import { describe, it, expect, vi } from "vitest";
import { render } from "@testing-library/react";
import { Slot } from "./Slot";
import { mergeRefs } from "./mergeRefs";

describe("mergeRefs", () => {
  it("sets every ref and, with no cleanups, returns nothing", () => {
    const object = createRef<string>();
    const callback = vi.fn();
    const merged = mergeRefs<string>(object, callback, undefined);
    expect(merged("a")).toBeUndefined();
    expect(object.current).toBe("a");
    merged(null);
    expect(object.current).toBeNull();
    expect(callback).toHaveBeenLastCalledWith(null);
  });
});

describe("Slot refs", () => {
  it.each(["child", "forwarded"])("runs the cleanup returned by the %s ref", (kind) => {
    const cleanup = vi.fn();
    const withCleanup = vi.fn(() => cleanup);
    const other = vi.fn();
    const view = render(
      <Slot ref={kind === "forwarded" ? withCleanup : other}>
        <button ref={kind === "child" ? withCleanup : other}>Go</button>
      </Slot>,
    );
    view.unmount();
    expect(cleanup).toHaveBeenCalledTimes(1);
    expect(withCleanup).toHaveBeenCalledTimes(1);
    expect(other).toHaveBeenLastCalledWith(null);
  });

  it("does not reattach stable refs on rerender", () => {
    const own = vi.fn();
    const outer = vi.fn();
    const view = () => (
      <Slot ref={outer}>
        <button ref={own}>Go</button>
      </Slot>
    );
    const { rerender } = render(view());
    rerender(view());
    expect(own).toHaveBeenCalledTimes(1);
    expect(outer).toHaveBeenCalledTimes(1);
  });
});
