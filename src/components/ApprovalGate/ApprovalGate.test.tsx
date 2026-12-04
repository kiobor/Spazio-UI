import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ApprovalGate } from "./ApprovalGate";

const base = { title: "Delete records", description: "Three sample records will be removed." };

describe("ApprovalGate", () => {
  it("never auto-focuses or auto-decides", () => {
    const onApprove = vi.fn();
    const onReject = vi.fn();
    render(<ApprovalGate {...base} onApprove={onApprove} onReject={onReject} />);
    expect(document.body).toHaveFocus();
    expect(onApprove).not.toHaveBeenCalled();
    expect(onReject).not.toHaveBeenCalled();
    expect(screen.getByRole("status")).toHaveTextContent("Waiting for approval");
  });

  it("labels the group, shows the preview and calls handlers without submitting forms", async () => {
    const onApprove = vi.fn();
    const onReject = vi.fn();
    const onSubmit = vi.fn((e: { preventDefault(): void }) => e.preventDefault());
    render(
      <form onSubmit={onSubmit}>
        <ApprovalGate {...base} preview="sample-1" onApprove={onApprove} onReject={onReject} />
      </form>,
    );
    expect(screen.getByRole("group", { name: base.title })).toHaveTextContent("sample-1");
    expect(screen.getByRole("heading", { level: 2, name: base.title })).toBeInTheDocument();
    const approve = screen.getByRole("button", { name: "Approve" });
    expect(approve).toHaveAccessibleDescription(base.description);
    await userEvent.click(approve);
    await userEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(onApprove).toHaveBeenCalledTimes(1);
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it.each([
    ["approved", "Approved"],
    ["rejected", "Rejected"],
  ] as const)("announces %s, keeps focus and ignores further clicks", async (state, text) => {
    const onApprove = vi.fn();
    const onReject = vi.fn();
    const props = { ...base, onApprove, onReject };
    const { rerender } = render(<ApprovalGate {...props} />);
    const status = screen.getByRole("status");
    const approve = screen.getByRole("button", { name: "Approve" });
    approve.focus();
    rerender(<ApprovalGate {...props} state={state} />);
    expect(status).toHaveTextContent(text);
    expect(approve).toHaveFocus();
    expect(approve).toHaveAttribute("aria-disabled", "true");
    await userEvent.click(approve);
    await userEvent.click(screen.getByRole("button", { name: "Reject" }));
    expect(onApprove).not.toHaveBeenCalled();
    expect(onReject).not.toHaveBeenCalled();
  });

  it("overrides strings and forwards ref, attributes and className", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(
      <ApprovalGate
        {...base}
        ref={ref}
        className="custom"
        id="gate"
        headingLevel={3}
        approveLabel="Sì"
        rejectLabel="No"
        stateLabels={{ pending: "In attesa" }}
        onApprove={() => {}}
        onReject={() => {}}
      />,
    );
    expect(screen.getByRole("heading", { level: 3 })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Sì" })).toBeInTheDocument();
    expect(screen.getByRole("status")).toHaveTextContent("In attesa");
    expect(ref.current).toHaveClass("custom");
    expect(ref.current).toHaveAttribute("id", "gate");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <ApprovalGate {...base} preview="x" onApprove={() => {}} onReject={() => {}} />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
