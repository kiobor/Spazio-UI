import { useEffect } from "react";
import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Toast } from "./Toast";
import { ToastProvider } from "./ToastProvider";
import { useToast } from "./useToast";

function TestComponent() {
  const { toast } = useToast();
  return (
    <button onClick={() => toast({ title: "Success!", variant: "success" })}>Show Toast</button>
  );
}

function renderWithProvider() {
  return render(
    <ToastProvider>
      <TestComponent />
    </ToastProvider>,
  );
}

describe("Toast", () => {
  it("shows toast when triggered", async () => {
    const user = userEvent.setup();
    renderWithProvider();
    await user.click(screen.getByRole("button", { name: "Show Toast" }));
    expect(screen.getByText("Success!")).toBeVisible();
  });

  it("has role status for non-error toasts", async () => {
    const user = userEvent.setup();
    renderWithProvider();
    await user.click(screen.getByRole("button", { name: "Show Toast" }));
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("auto-dismisses after duration", () => {
    vi.useFakeTimers();
    renderWithProvider();
    fireEvent.click(screen.getByRole("button", { name: "Show Toast" }));
    expect(screen.getByText("Success!")).toBeVisible();
    act(() => vi.advanceTimersByTime(5100));
    expect(screen.queryByText("Success!")).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it("has no accessibility violations", async () => {
    const user = userEvent.setup();
    const { container } = renderWithProvider();
    await user.click(screen.getByRole("button", { name: "Show Toast" }));
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });
});

describe("Toast timing and announcements", () => {
  afterEach(() => vi.useRealTimers());

  it("has the live region in the page before any toast", () => {
    renderWithProvider();
    expect(screen.getByRole("region", { name: "Notifications" })).toHaveAttribute(
      "aria-live",
      "polite",
    );
  });

  it.each(["pointer", "focus"])("does not expire while it has %s", (kind) => {
    vi.useFakeTimers();
    renderWithProvider();
    fireEvent.click(screen.getByRole("button", { name: "Show Toast" }));
    const dismiss = screen.getByRole("button", { name: "Dismiss" });
    if (kind === "pointer") fireEvent.mouseEnter(screen.getByRole("status"));
    else act(() => dismiss.focus());
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.getByText("Success!")).toBeInTheDocument();
    if (kind === "pointer") fireEvent.mouseLeave(screen.getByRole("status"));
    else act(() => dismiss.blur());
    act(() => vi.advanceTimersByTime(5100));
    expect(screen.queryByText("Success!")).not.toBeInTheDocument();
  });
});

function Many({ variant }: { variant?: "default" | "success" | "error" | "warning" | "info" }) {
  const { toast } = useToast();
  return <button onClick={() => toast({ title: "Message", variant })}>Add</button>;
}

const renderMany = (variant?: React.ComponentProps<typeof Many>["variant"]) =>
  render(
    <ToastProvider>
      <Many variant={variant} />
    </ToastProvider>,
  );

describe("Toast dismiss focus", () => {
  it("moves to another toast, then back where it came from", async () => {
    const user = userEvent.setup();
    renderMany();
    const add = screen.getByRole("button", { name: "Add" });
    await user.click(add);
    await user.click(add);
    await user.tab();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Dismiss" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(add).toHaveFocus();
  });

  it("falls back to the region when there is nowhere to return", () => {
    renderMany();
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    const dismiss = screen.getByRole("button", { name: "Dismiss" });
    act(() => dismiss.focus());
    fireEvent.click(dismiss);
    expect(screen.getByRole("region", { name: "Notifications" })).toHaveFocus();
  });
});

describe("Toast variants", () => {
  it.each([
    ["success", "Success"],
    ["error", "Error"],
    ["warning", "Warning"],
    ["info", "Info"],
  ] as const)("names the %s type with text and a decorative icon", (variant, label) => {
    renderMany(variant);
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText(`${label}:`)).toHaveClass("sr-only");
    const toast = screen.getByRole(variant === "error" ? "alert" : "status");
    expect(toast.querySelector(":scope > svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("uses a different icon for each type", () => {
    const paths = (["success", "error", "warning", "info"] as const).map((variant) => {
      const view = renderMany(variant);
      fireEvent.click(screen.getByRole("button", { name: "Add" }));
      const d = document.querySelector("[role] > svg path")?.getAttribute("d");
      view.unmount();
      return d;
    });
    expect(new Set(paths).size).toBe(4);
    expect(paths).not.toContain(undefined);
  });
});

describe("Toast error duration", () => {
  afterEach(() => vi.useRealTimers());

  function Err({ duration }: { duration?: number }) {
    const { toast } = useToast();
    return (
      <button onClick={() => toast({ title: "Failed", variant: "error", duration })}>Add</button>
    );
  }

  it.each([
    [undefined, true],
    [1000, false],
  ])("with duration %s persists: %s", (duration, persists) => {
    vi.useFakeTimers();
    render(
      <ToastProvider>
        <Err duration={duration} />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    act(() => vi.advanceTimersByTime(60000));
    expect(screen.queryByText("Failed") !== null).toBe(persists);
  });
});

describe("Toast labels", () => {
  it("lets the provider replace region, dismiss and type texts", () => {
    render(
      <ToastProvider regionLabel="Notifiche" dismissLabel="Chiudi" typeLabels={{ error: "Errore" }}>
        <Many variant="error" />
      </ToastProvider>,
    );
    expect(screen.getByRole("region", { name: "Notifiche" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByRole("button", { name: "Chiudi" })).toBeInTheDocument();
    expect(screen.getByText("Errore:")).toHaveClass("sr-only");
  });

  it("keeps the default type word for variants not replaced", () => {
    render(
      <ToastProvider typeLabels={{ error: "Errore" }}>
        <Many variant="info" />
      </ToastProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(screen.getByText("Info:")).toBeInTheDocument();
  });

  it("lets a standalone Toast replace its texts", () => {
    render(
      <Toast
        id="1"
        title="Salvato"
        variant="success"
        onDismiss={() => {}}
        dismissLabel="Chiudi"
        typeLabel="Fatto"
      />,
    );
    expect(screen.getByRole("button", { name: "Chiudi" })).toBeInTheDocument();
    expect(screen.getByText("Fatto:")).toBeInTheDocument();
    expect(screen.getByRole("status")).not.toHaveAttribute("typelabel");
  });
});

describe("Toast dismiss by mouse", () => {
  afterEach(() => vi.useRealTimers());

  it("does not move focus, so the other toasts still expire", () => {
    vi.useFakeTimers();
    renderMany();
    const add = screen.getByRole("button", { name: "Add" });
    fireEvent.click(add);
    fireEvent.click(add);
    const [first] = screen.getAllByRole("button", { name: "Dismiss" });
    act(() => first.focus());
    fireEvent.click(first, { detail: 1 });
    expect(screen.getByRole("button", { name: "Dismiss" })).not.toHaveFocus();
    act(() => vi.advanceTimersByTime(5100));
    expect(screen.queryByText("Message")).not.toBeInTheDocument();
  });
});

describe("Toast context", () => {
  it("keeps the same value while toasts change", () => {
    const seen = new Set<unknown>();
    function Once() {
      const api = useToast();
      seen.add(api);
      useEffect(() => {
        if (seen.size < 5) api.toast({ title: "Welcome" });
      }, [api]);
      return null;
    }
    render(
      <ToastProvider>
        <Once />
      </ToastProvider>,
    );
    expect(screen.getAllByText("Welcome")).toHaveLength(1);
    expect(seen.size).toBe(1);
  });
});
