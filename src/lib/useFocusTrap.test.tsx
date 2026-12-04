import { useState } from "react";
import { describe, it, expect } from "vitest";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Modal } from "../components/Modal";
import { AlertDialog } from "../components/AlertDialog";

const button = (name: string) => screen.getByRole("button", { name });

function open(children: React.ReactNode) {
  render(
    <>
      <button type="button">Outside</button>
      <Modal open onClose={() => {}} title="T">
        {children}
      </Modal>
    </>,
  );
  return userEvent.setup();
}

describe("useFocusTrap tabbable elements", () => {
  it.each([
    [
      "a checked radio group",
      <>
        <input type="radio" name="r" aria-label="last" defaultChecked />
        <input type="radio" name="r" aria-label="skipped" />
      </>,
    ],
    [
      "an unchecked radio group",
      <>
        <input type="radio" name="r" aria-label="last" />
        <input type="radio" name="r" aria-label="skipped" />
      </>,
    ],
    [
      "a button with tabindex -1",
      <>
        <input aria-label="last" />
        <button type="button" tabIndex={-1}>
          skipped
        </button>
      </>,
    ],
    [
      "invisible content",
      <>
        <input aria-label="last" />
        <div style={{ visibility: "hidden" }}>
          <button type="button">skipped</button>
        </div>
      </>,
    ],
    [
      "display none, hidden and inert content",
      <>
        <input aria-label="last" />
        <div style={{ display: "none" }}>
          <button type="button">a</button>
        </div>
        <div hidden>
          <button type="button">b</button>
        </div>
        <div ref={(node) => node?.setAttribute("inert", "")}>
          <button type="button">c</button>
        </div>
        <input type="hidden" />
      </>,
    ],
    [
      "a closed details",
      <details>
        <summary aria-label="last">More</summary>
        <button type="button">skipped</button>
      </details>,
    ],
    [
      "a trailing summary",
      <>
        <input aria-label="other" />
        <details>
          <summary aria-label="last">More</summary>
        </details>
      </>,
    ],
  ])("wraps in both directions with %s", async (_, children) => {
    const user = open(children);
    const last = screen.getByLabelText("last");
    act(() => last.focus());
    await user.tab();
    expect(button("Close")).toHaveFocus();
    await user.tab({ shift: true });
    // Dal fondo di un gruppo di radio senza selezione il browser entra dall'ultimo.
    const group = last.getAttribute("type") === "radio" && !(last as HTMLInputElement).checked;
    expect(group ? screen.getByLabelText("skipped") : last).toHaveFocus();
  });

  it("wraps when focus sits on a trailing tabindex -1 element", async () => {
    const user = open(
      <div tabIndex={-1} data-testid="target">
        x
      </div>,
    );
    act(() => screen.getByTestId("target").focus());
    await user.tab();
    expect(button("Close")).toHaveFocus();
  });
});

describe("useFocusTrap focus restore", () => {
  it("keeps autoFocus and returns focus to the trigger", () => {
    const view = (isOpen: boolean) => (
      <>
        <button type="button">Trigger</button>
        <Modal open={isOpen} onClose={() => {}} title="T">
          <input aria-label="name" autoFocus />
        </Modal>
      </>
    );
    const { rerender } = render(view(false));
    for (let i = 0; i < 2; i++) {
      act(() => button("Trigger").focus());
      rerender(view(true));
      expect(screen.getByLabelText("name")).toHaveFocus();
      rerender(view(false));
      expect(button("Trigger")).toHaveFocus();
    }
  });

  it("keeps autoFocus in StrictMode", () => {
    render(
      <Modal open onClose={() => {}} title="T">
        <input aria-label="name" autoFocus />
      </Modal>,
      { reactStrictMode: true },
    );
    expect(screen.getByLabelText("name")).toHaveFocus();
  });
});

function Vanishing({ mode }: { mode: "remove" | "disable" }) {
  const [gone, setGone] = useState(false);
  return (
    <>
      <button type="button">Stay</button>
      {!(gone && mode === "remove") && (
        <button type="button" disabled={gone} onClick={() => setGone(true)}>
          Vanish
        </button>
      )}
    </>
  );
}

describe("useFocusTrap lost focus", () => {
  it.each([false, true])("pulls focus back from body (shift: %s)", async (shift) => {
    const user = open(<Vanishing mode="remove" />);
    await user.click(button("Vanish"));
    expect(document.body).toHaveFocus();
    await user.tab({ shift });
    expect(button(shift ? "Stay" : "Close")).toHaveFocus();
  });

  it("stays inside after the focused element is disabled", async () => {
    const user = open(<Vanishing mode="disable" />);
    await user.click(button("Vanish"));
    // jsdom lascia il focus sul bottone disabilitato, qui l'ultimo del dialogo.
    await user.tab();
    expect(button("Close")).toHaveFocus();
  });

  it("only the topmost dialog pulls focus", async () => {
    const user = userEvent.setup();
    render(
      <>
        <Modal open onClose={() => {}} title="Outer">
          x
        </Modal>
        <AlertDialog open title="Inner" description="d" onCancel={() => {}} onConfirm={() => {}} />
      </>,
    );
    act(() => (document.activeElement as HTMLElement).blur());
    await user.tab();
    expect(button("Cancel")).toHaveFocus();
    await user.tab();
    expect(button("Confirm")).toHaveFocus();
  });
});
