import React from "react";
import { cn } from "../../lib/cn";

type ToolCallStatus = "pending" | "running" | "success" | "error";

// Forme diverse per stato: il colore non può essere l'unico segnale (WCAG 1.4.1).
const statuses: Record<ToolCallStatus, { label: string; className: string; path: string }> = {
  pending: {
    label: "Pending",
    className: "bg-muted",
    path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 7v5l3 2",
  },
  running: { label: "Running", className: "bg-muted", path: "M21 12a9 9 0 1 1-9-9" },
  success: { label: "Succeeded", className: "bg-success-subtle", path: "M5 12.5l5 5 9-11" },
  error: { label: "Failed", className: "bg-destructive-subtle", path: "M6 6l12 12M18 6 6 18" },
};

interface ToolCallProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  name: string;
  status: ToolCallStatus;
  input?: React.ReactNode;
  output?: React.ReactNode;
  statusLabels?: Partial<Record<ToolCallStatus, string>>;
  inputLabel?: string;
  outputLabel?: string;
}

const ToolCall = React.forwardRef<HTMLDivElement, ToolCallProps>(
  (
    {
      className,
      name,
      status,
      input,
      output,
      statusLabels,
      inputLabel = "Input",
      outputLabel = "Output",
      ...props
    },
    ref,
  ) => {
    const current = statuses[status];
    return (
      <div
        ref={ref}
        className={cn(
          "w-full min-w-0 rounded-(--spazio-surface-radius) border border-border bg-surface p-4 text-sm text-foreground",
          className,
        )}
        {...props}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="min-w-0 break-all font-mono font-semibold">{name}</span>
          <span
            role="status"
            className={cn(
              "inline-flex items-center gap-1.5 rounded-(--spazio-control-radius) border border-border px-2 py-0.5 text-xs font-semibold",
              current.className,
            )}
          >
            <span className="sr-only">{name}: </span>
            <svg
              className={cn("h-3.5 w-3.5", status === "running" && "motion-safe:animate-spin")}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d={current.path} />
            </svg>
            {statusLabels?.[status] ?? current.label}
          </span>
        </div>
        {[
          { label: inputLabel, content: input },
          { label: outputLabel, content: output },
        ].map(
          ({ label, content }, index) =>
            content !== undefined &&
            content !== null && (
              <details key={index} className="mt-2">
                <summary className="cursor-pointer rounded-sm py-1 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background">
                  {label}
                </summary>
                <div className="mt-1 whitespace-pre-wrap break-words rounded-(--spazio-control-radius) border border-border bg-muted p-3 font-mono text-xs">
                  {content}
                </div>
              </details>
            ),
        )}
      </div>
    );
  },
);
ToolCall.displayName = "ToolCall";

export { ToolCall, type ToolCallProps, type ToolCallStatus };
