import React, { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { mergeRefs } from "../../lib/mergeRefs";
import { buttonVariants } from "../Button";

interface MenuItem {
  id: string;
  label: string;
  disabled?: boolean;
  onSelect: () => void;
}

interface MenuProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  items: MenuItem[];
}

/** Menu button secondo il pattern WAI-ARIA, con roving tabindex sulle voci. */
const Menu = React.forwardRef<HTMLButtonElement, MenuProps>(
  ({ label, items, className, id, onClick, onKeyDown, ...props }, ref) => {
    const generatedId = useId();
    const buttonId = id ?? generatedId;
    const menuId = `${generatedId}-menu`;

    // null: menu chiuso. Altrimenti l'indice della voce con il focus.
    const [activeIndex, setActiveIndex] = useState<number | null>(null);
    const open = activeIndex !== null;

    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const mergedRef = useMemo(() => mergeRefs(buttonRef, ref), [ref]);
    const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);

    useEffect(() => {
      if (activeIndex !== null) itemRefs.current[activeIndex]?.focus();
    }, [activeIndex]);

    useEffect(() => {
      if (!open) return;
      const onPointerDown = (e: Event) => {
        if (!rootRef.current?.contains(e.target as Node)) setActiveIndex(null);
      };
      document.addEventListener("pointerdown", onPointerDown);
      return () => document.removeEventListener("pointerdown", onPointerDown);
    }, [open]);

    const close = () => {
      buttonRef.current?.focus();
      setActiveIndex(null);
    };

    const handleMenuKeyDown = (e: React.KeyboardEvent) => {
      if (activeIndex === null) return;
      const count = items.length;

      if (e.key === "Tab") {
        // Il focus torna al bottone prima che il browser esegua il Tab.
        close();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }

      let next: number;
      if (e.key === "ArrowDown") next = (activeIndex + 1) % count;
      else if (e.key === "ArrowUp") next = (activeIndex - 1 + count) % count;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = count - 1;
      else return;

      e.preventDefault();
      setActiveIndex(next);
    };

    return (
      <div ref={rootRef} className="relative inline-block">
        <button
          type="button"
          {...props}
          ref={mergedRef}
          id={buttonId}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          className={cn(buttonVariants({ variant: "secondary" }), className)}
          onClick={(e) => {
            onClick?.(e);
            if (e.defaultPrevented || items.length === 0) return;
            if (open) close();
            else setActiveIndex(0);
          }}
          onKeyDown={(e) => {
            onKeyDown?.(e);
            if (e.defaultPrevented || items.length === 0) return;
            if (e.key === "ArrowDown" || e.key === "ArrowUp") {
              e.preventDefault();
              setActiveIndex(e.key === "ArrowDown" ? 0 : items.length - 1);
            } else if (e.key === "Escape" && open) {
              e.preventDefault();
              e.stopPropagation();
              close();
            }
          }}
        >
          {label}
        </button>
        {open && (
          <div
            id={menuId}
            role="menu"
            aria-labelledby={buttonId}
            onKeyDown={handleMenuKeyDown}
            // Un clic sul padding toglierebbe il focus alle voci e quindi anche Escape.
            onMouseDown={(e) => {
              if (e.target === e.currentTarget) e.preventDefault();
            }}
            className="absolute left-0 top-full z-50 mt-1 flex min-w-full flex-col rounded-(--spazio-control-radius) border border-border bg-surface p-1 shadow-md"
          >
            {items.map((item, index) => (
              <button
                key={item.id}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                type="button"
                role="menuitem"
                tabIndex={index === activeIndex ? 0 : -1}
                aria-disabled={item.disabled || undefined}
                className={cn(
                  "whitespace-nowrap rounded-sm px-3 py-2 text-left text-sm text-foreground hover:bg-muted focus:bg-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring",
                  item.disabled && "cursor-not-allowed opacity-50",
                )}
                onClick={() => {
                  if (item.disabled) return;
                  close();
                  item.onSelect();
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  },
);
Menu.displayName = "Menu";

export { Menu, type MenuProps, type MenuItem };
