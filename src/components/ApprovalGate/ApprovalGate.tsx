import React, { useId } from "react";
import { cn } from "../../lib/cn";
import { Button } from "../Button";

type ApprovalState = "pending" | "approved" | "rejected";

const states: Record<ApprovalState, { label: string; className: string; path: string }> = {
  pending: {
    label: "Waiting for approval",
    className: "bg-warning-subtle",
    path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2",
  },
  approved: { label: "Approved", className: "bg-success-subtle", path: "M5 12.5l5 5 9-11" },
  rejected: { label: "Rejected", className: "bg-destructive-subtle", path: "M6 6l12 12M18 6 6 18" },
};

// aria-disabled e non disabled: dopo la decisione il focus resta sul bottone premuto.
const decisionClass =
  "focus-visible:outline-hidden aria-disabled:cursor-not-allowed aria-disabled:opacity-50 forced-colors:aria-disabled:text-[GrayText]";

interface ApprovalGateProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "title" | "children"
> {
  title: React.ReactNode;
  /** Cosa succede se si approva. */
  description: React.ReactNode;
  preview?: React.ReactNode;
  /** Controllato: chi usa il componente deve cambiarlo subito e rendere l'azione non ripetibile. */
  state?: ApprovalState;
  onApprove: () => void;
  onReject: () => void;
  headingLevel?: 2 | 3 | 4 | 5 | 6;
  approveLabel?: string;
  rejectLabel?: string;
  stateLabels?: Partial<Record<ApprovalState, string>>;
}

const ApprovalGate = React.forwardRef<HTMLDivElement, ApprovalGateProps>(
  (
    {
      className,
      title,
      description,
      preview,
      state = "pending",
      onApprove,
      onReject,
      headingLevel = 2,
      approveLabel = "Approve",
      rejectLabel = "Reject",
      stateLabels,
      ...props
    },
    ref,
  ) => {
    const titleId = useId();
    const descriptionId = useId();
    const Heading = `h${headingLevel}` as const;
    const current = states[state];
    const decided = state !== "pending";

    return (
      <div
        ref={ref}
        className={cn(
          "w-full min-w-0 space-y-3 break-words rounded-(--spazio-surface-radius) border border-border-strong bg-surface p-4 text-sm text-foreground",
          className,
        )}
        {...props}
        role="group"
        aria-labelledby={titleId}
      >
        <Heading id={titleId} className="font-display text-lg font-semibold leading-tight">
          {title}
        </Heading>
        <div id={descriptionId}>{description}</div>
        {preview && <div className="min-w-0">{preview}</div>}
        <div
          role="status"
          className={cn(
            "flex items-center gap-2 rounded-(--spazio-control-radius) border border-border px-3 py-2 font-semibold",
            current.className,
          )}
        >
          <svg
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={current.path} />
          </svg>
          {stateLabels?.[state] ?? current.label}
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <Button
            type="button"
            variant="secondary"
            className={decisionClass}
            aria-describedby={descriptionId}
            aria-disabled={decided || undefined}
            onClick={decided ? undefined : onReject}
          >
            {rejectLabel}
          </Button>
          <Button
            type="button"
            className={decisionClass}
            aria-describedby={descriptionId}
            aria-disabled={decided || undefined}
            onClick={decided ? undefined : onApprove}
          >
            {approveLabel}
          </Button>
        </div>
      </div>
    );
  },
);
ApprovalGate.displayName = "ApprovalGate";

export { ApprovalGate, type ApprovalGateProps, type ApprovalState };
