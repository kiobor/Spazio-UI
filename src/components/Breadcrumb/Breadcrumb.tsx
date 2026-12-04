import React from "react";
import { cn } from "../../lib/cn";

type BreadcrumbEntry = Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "children"> & {
  label: React.ReactNode;
};

interface BreadcrumbProps extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** In ordine dalla radice; l'ultima voce è la pagina corrente. */
  items: BreadcrumbEntry[];
}

const itemClasses = "inline-flex min-h-6 min-w-6 items-center wrap-anywhere";

const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  ({ items, className, ...props }, ref) => {
    return (
      <nav
        ref={ref}
        aria-label="Breadcrumb"
        className={cn("min-w-0 max-w-full", className)}
        {...props}
      >
        <ol className="flex flex-wrap items-center gap-x-1 text-sm">
          {items.map(({ label, href, className, ...itemProps }, index) => {
            const isCurrent = index === items.length - 1;
            const Comp: React.ElementType = href === undefined ? "span" : "a";
            return (
              <li key={index} className="inline-flex min-w-0 items-center gap-1">
                {index > 0 && (
                  <svg
                    className="h-4 w-4 shrink-0 text-muted-foreground"
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="m9 6 6 6-6 6" />
                  </svg>
                )}
                <Comp
                  {...itemProps}
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cn(
                    itemClasses,
                    isCurrent ? "font-semibold text-foreground" : "text-muted-foreground",
                    href !== undefined &&
                      "rounded-(--spazio-control-radius) underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background",
                    className,
                  )}
                >
                  {label}
                </Comp>
              </li>
            );
          })}
        </ol>
      </nav>
    );
  },
);

Breadcrumb.displayName = "Breadcrumb";

export { Breadcrumb, type BreadcrumbProps, type BreadcrumbEntry };
