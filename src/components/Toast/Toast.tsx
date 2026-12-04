import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const toastVariants = cva(
  "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-(--spazio-surface-radius) border border-l-4 p-4 shadow-lg animate-[slideInRight_200ms_ease-out]",
  {
    variants: {
      variant: {
        default: "border-border bg-surface text-foreground",
        success: "border-success bg-success-subtle text-foreground",
        error: "border-destructive bg-destructive-subtle text-foreground",
        warning: "border-warning bg-warning-subtle text-foreground",
        info: "border-primary bg-primary-subtle text-foreground",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

// Forme diverse per variante: il colore non può essere l'unico segnale (WCAG 1.4.1).
const icons = {
  success: {
    label: "Success",
    color: "text-success",
    path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12.5l3 3 5-6",
  },
  error: {
    label: "Error",
    color: "text-destructive",
    path: "M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5ZM9 9l6 6M15 9l-6 6",
  },
  warning: {
    label: "Warning",
    color: "text-warning",
    path: "M12 4 2.5 20h19L12 4ZM12 10v4M12 17h.01",
  },
  info: {
    label: "Info",
    color: "text-primary",
    path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5M12 8h.01",
  },
};

interface ToastProps
  extends
    VariantProps<typeof toastVariants>,
    Omit<React.HTMLAttributes<HTMLDivElement>, "id" | "title"> {
  id: string;
  title: string;
  description?: string;
  onDismiss: (event?: React.MouseEvent<HTMLButtonElement>) => void;
  dismissLabel?: string;
  /** Parola che precede il titolo per gli screen reader; ignorata nella variante default. */
  typeLabel?: string;
  className?: string;
}

const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      title,
      description,
      variant,
      onDismiss,
      dismissLabel = "Dismiss",
      typeLabel,
      className,
      ...props
    },
    ref,
  ) => {
    const icon = variant && variant !== "default" ? icons[variant] : undefined;
    return (
      <div
        ref={ref}
        role={variant === "error" ? "alert" : "status"}
        className={cn(toastVariants({ variant }), className)}
        {...props}
      >
        {icon && (
          <svg
            className={cn("mt-0.5 h-4 w-4 shrink-0", icon.color)}
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d={icon.path} />
          </svg>
        )}
        <div className="min-w-0 flex-1 break-words">
          <p className="text-sm font-semibold">
            {icon && <span className="sr-only">{typeLabel ?? icon.label}: </span>}
            {title}
          </p>
          {description && <p className="mt-1 text-sm opacity-80">{description}</p>}
        </div>
        <button
          type="button"
          onClick={onDismiss}
          className="shrink-0 rounded-sm opacity-70 hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          aria-label={dismissLabel}
        >
          <svg
            className="h-4 w-4"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    );
  },
);

Toast.displayName = "Toast";

export { Toast, toastVariants, type ToastProps };
