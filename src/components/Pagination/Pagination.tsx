import React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/cn";

const paginationButtonVariants = cva(
  "inline-flex h-8 min-w-7 items-center justify-center rounded-(--spazio-control-radius) px-1 text-sm font-semibold tabular-nums sm:min-w-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background aria-disabled:cursor-not-allowed aria-disabled:opacity-50",
  {
    variants: {
      current: {
        true: "bg-primary text-primary-foreground forced-colors:border-2 forced-colors:border-[Highlight]",
        false: "text-foreground hover:bg-muted aria-disabled:hover:bg-transparent",
      },
    },
    defaultVariants: {
      current: false,
    },
  },
);

type Slot = number | "start-ellipsis" | "end-ellipsis";

// Sempre sette posizioni sulle serie lunghe, così i controlli non si spostano cambiando pagina.
function getSlots(page: number, pageCount: number): Slot[] {
  const range = (from: number, length: number) => Array.from({ length }, (_, i) => from + i);
  if (pageCount <= 7) return range(1, pageCount);
  if (page <= 4) return [...range(1, 5), "end-ellipsis", pageCount];
  if (page >= pageCount - 3) return [1, "start-ellipsis", ...range(pageCount - 4, 5)];
  return [1, "start-ellipsis", ...range(page - 1, 3), "end-ellipsis", pageCount];
}

function Chevron({ path }: { path: string }) {
  return (
    <svg
      className="h-4 w-4"
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      aria-hidden="true"
    >
      <path d={path} />
    </svg>
  );
}

interface PaginationProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Pagina corrente, a partire da 1. */
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  previousLabel?: string;
  nextLabel?: string;
  pageLabel?: (page: number) => string;
  /** Testo per gli screen reader al posto dei puntini. */
  morePagesLabel?: string;
}

const defaultPageLabel = (page: number) => `Page ${page}`;

const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  (
    {
      page,
      pageCount,
      onPageChange,
      previousLabel = "Previous page",
      nextLabel = "Next page",
      pageLabel = defaultPageLabel,
      morePagesLabel = "More pages",
      className,
      ...props
    },
    ref,
  ) => {
    const total = Math.max(1, Math.floor(pageCount) || 1);
    const current = Math.min(Math.max(Math.floor(page) || 1, 1), total);

    const arrow = (label: string, target: number, path: string) => {
      const disabled = target < 1 || target > total;
      return (
        <li>
          {/* aria-disabled e non disabled: arrivando in fondo il focus non va perso. */}
          <button
            type="button"
            className={paginationButtonVariants()}
            aria-label={label}
            aria-disabled={disabled || undefined}
            onClick={() => {
              if (!disabled) onPageChange(target);
            }}
          >
            <Chevron path={path} />
          </button>
        </li>
      );
    };

    return (
      <nav
        ref={ref}
        aria-label="Pagination"
        className={cn("min-w-0 max-w-full", className)}
        {...props}
      >
        <ul className="flex flex-wrap items-center gap-1">
          {arrow(previousLabel, current - 1, "m15 6-6 6 6 6")}
          {getSlots(current, total).map((slot) =>
            typeof slot === "number" ? (
              <li key={slot}>
                <button
                  type="button"
                  className={paginationButtonVariants({ current: slot === current })}
                  aria-label={pageLabel(slot)}
                  aria-current={slot === current ? "page" : undefined}
                  onClick={() => {
                    if (slot !== current) onPageChange(slot);
                  }}
                >
                  {slot}
                </button>
              </li>
            ) : (
              <li key={slot} className="inline-flex h-8 min-w-7 items-center justify-center">
                <span className="text-muted-foreground" aria-hidden="true">
                  …
                </span>
                <span className="sr-only">{morePagesLabel}</span>
              </li>
            ),
          )}
          {arrow(nextLabel, current + 1, "m9 6 6 6-6 6")}
        </ul>
      </nav>
    );
  },
);

Pagination.displayName = "Pagination";

export { Pagination, paginationButtonVariants, type PaginationProps };
