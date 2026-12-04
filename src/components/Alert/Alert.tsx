import React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const alertVariants = cva(
  "flex w-full items-start gap-3 rounded-(--spazio-control-radius) border border-l-4 p-4 text-sm text-foreground",
  {
    variants: {
      variant: {
        info: "border-primary bg-primary-subtle",
        success: "border-success bg-success-subtle",
        warning: "border-warning bg-warning-subtle",
        destructive: "border-destructive bg-destructive-subtle",
      },
    },
    defaultVariants: {
      variant: "info",
    },
  },
);

type AlertVariant = NonNullable<VariantProps<typeof alertVariants>["variant"]>;

// Forme diverse per variante: il colore non può essere l'unico segnale (WCAG 1.4.1).
const icons: Record<AlertVariant, { color: string; path: string }> = {
  info: { color: "text-primary", path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM12 11v5M12 8h.01" },
  success: {
    color: "text-success",
    path: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8 12.5l3 3 5-6",
  },
  warning: { color: "text-warning", path: "M12 4 2.5 20h19L12 4ZM12 10v4M12 17h.01" },
  destructive: {
    color: "text-destructive",
    path: "M8 3h8l5 5v8l-5 5H8l-5-5V8l5-5ZM9 9l6 6M15 9l-6 6",
  },
};

interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">, VariantProps<typeof alertVariants> {
  title?: React.ReactNode;
  /** Annuncia subito il messaggio agli screen reader (role="alert"). */
  live?: boolean;
}

const Alert = React.forwardRef<HTMLDivElement, AlertProps>(
  ({ className, variant, title, live = false, children, ...props }, ref) => {
    const icon = icons[variant ?? "info"];
    return (
      <div
        ref={ref}
        role={live ? "alert" : undefined}
        className={cn(alertVariants({ variant }), className)}
        {...props}
      >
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
        <div className="min-w-0 flex-1 break-words">
          {title && <p className="font-semibold">{title}</p>}
          {children && <div className={cn(Boolean(title) && "mt-1")}>{children}</div>}
        </div>
      </div>
    );
  },
);

Alert.displayName = "Alert";

export { Alert, alertVariants, type AlertProps };
