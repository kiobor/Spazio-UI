import React from "react";
import { cn } from "../../lib/cn";

type ProgressName =
  | { "aria-label": string; "aria-labelledby"?: string }
  | { "aria-label"?: string; "aria-labelledby": string };

type ProgressProps = Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "children" | "aria-label" | "aria-labelledby"
> &
  ProgressName & {
    /** Senza valore la barra è indeterminata. */
    value?: number;
    max?: number;
  };

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value, max = 100, ...props }, ref) => {
    const limit = Number.isFinite(max) && max > 0 ? max : 100;
    const current =
      value === undefined || Number.isNaN(value) ? undefined : Math.min(Math.max(value, 0), limit);

    return (
      <div
        ref={ref}
        className={cn(
          "h-2 w-full overflow-hidden rounded-(--spazio-control-radius) border border-border-strong bg-muted",
          className,
        )}
        {...props}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={current}
      >
        <div
          className={cn(
            "h-full forced-colors:bg-[Highlight]",
            // Righe e non un segmento: anche da ferma (reduced motion) non sembra un valore.
            current === undefined
              ? "w-full animate-pulse bg-[repeating-linear-gradient(135deg,var(--spazio-color-primary)_0_6px,transparent_6px_12px)]"
              : "bg-primary transition-[width] duration-(--spazio-duration-base) ease-spazio",
          )}
          style={current === undefined ? undefined : { width: `${(current / limit) * 100}%` }}
        />
      </div>
    );
  },
);

Progress.displayName = "Progress";

export { Progress, type ProgressProps };
