import React from "react";
import { cn } from "../../lib/cn";

interface DiffLine {
  type: "add" | "remove" | "context";
  text: string;
}

interface DiffViewerProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  lines: DiffLine[];
  /** Nome della regione scorrevole. */
  label?: string;
  addedLabel?: string;
  removedLabel?: string;
}

const DiffViewer = React.forwardRef<HTMLDivElement, DiffViewerProps>(
  (
    {
      className,
      lines,
      label = "File changes",
      addedLabel = "Added",
      removedLabel = "Removed",
      ...props
    },
    ref,
  ) => {
    const kinds = {
      add: { marker: "+", label: addedLabel, className: "bg-success-subtle" },
      remove: { marker: "-", label: removedLabel, className: "bg-destructive-subtle" },
      context: { marker: " ", label: undefined, className: "" },
    };

    return (
      <div
        ref={ref}
        // relative: tiene il testo sr-only (absolute) dentro l'area di scorrimento.
        className={cn(
          "relative w-full min-w-0 max-w-full overflow-x-auto rounded-(--spazio-surface-radius) border border-border bg-surface py-2 font-mono text-xs text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
          className,
        )}
        {...props}
        role="region"
        aria-label={label}
        tabIndex={0}
      >
        <ul className="w-max min-w-full">
          {lines.map((line, index) => {
            const kind = kinds[line.type];
            return (
              <li key={index} className={cn("flex whitespace-pre px-3 leading-5", kind.className)}>
                <span aria-hidden="true" className="w-4 shrink-0 select-none font-bold">
                  {kind.marker}
                </span>
                {kind.label && <span className="sr-only">{kind.label}: </span>}
                <span>{line.text}</span>
              </li>
            );
          })}
        </ul>
      </div>
    );
  },
);
DiffViewer.displayName = "DiffViewer";

export { DiffViewer, type DiffViewerProps, type DiffLine };
