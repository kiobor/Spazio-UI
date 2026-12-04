import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StreamingText } from "./StreamingText";

describe("StreamingText", () => {
  it("never puts the text in a live region and announces completion once", () => {
    const { rerender } = render(<StreamingText text="Hel" streaming />);
    const status = screen.getByRole("status");
    const text = screen.getByText("Hel");
    expect(text).toHaveAttribute("aria-busy", "true");
    expect(text.closest("[aria-live], [role=status], [role=log], [role=alert]")).toBeNull();
    expect(status).toBeEmptyDOMElement();
    rerender(<StreamingText text="Hello wor" streaming />);
    expect(status).toBeEmptyDOMElement();
    rerender(<StreamingText text="Hello world" streaming={false} />);
    expect(status).toHaveTextContent("Response complete");
    expect(screen.getByText("Hello world")).toHaveAttribute("aria-busy", "false");
    rerender(<StreamingText text="Again" streaming />);
    expect(status).toBeEmptyDOMElement();
  });

  it("stays silent when mounted already complete", () => {
    render(<StreamingText text="Done" streaming={false} onStop={() => {}} />);
    expect(screen.getByRole("status")).toBeEmptyDOMElement();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("stops on request and keeps the focused button until focus leaves", async () => {
    const onStop = vi.fn();
    const { rerender } = render(
      <>
        <StreamingText text="a" streaming onStop={onStop} />
        <a href="#next">next</a>
      </>,
    );
    const stop = screen.getByRole("button", { name: "Stop generating" });
    await userEvent.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
    rerender(
      <>
        <StreamingText text="a" streaming={false} onStop={onStop} />
        <a href="#next">next</a>
      </>,
    );
    expect(stop).toHaveFocus();
    expect(stop).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(stop);
    expect(onStop).toHaveBeenCalledTimes(1);
    await userEvent.tab();
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("overrides strings and forwards ref, attributes and className", () => {
    const ref = { current: null as HTMLDivElement | null };
    const props = {
      ref,
      className: "custom",
      id: "s",
      text: "a",
      onStop: () => {},
      stopLabel: "Ferma",
      streamingLabel: "Scrivo",
      completeLabel: "Fatto",
    };
    const { rerender } = render(<StreamingText {...props} streaming />);
    expect(screen.getByRole("button", { name: "Ferma" })).toBeInTheDocument();
    expect(screen.getByText("Scrivo")).toBeInTheDocument();
    rerender(<StreamingText {...props} streaming={false} />);
    expect(screen.getByRole("status")).toHaveTextContent("Fatto");
    expect(ref.current).toHaveClass("custom");
    expect(ref.current).toHaveAttribute("id", "s");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<StreamingText text="a" streaming onStop={() => {}} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});
