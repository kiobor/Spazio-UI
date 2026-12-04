import React, { useState, useCallback, useEffect, useRef, useId } from "react";
import { cn } from "../../lib/cn";

type TooltipSide = "top" | "bottom" | "left" | "right";

interface TooltipProps {
  content: React.ReactNode;
  side?: TooltipSide;
  delay?: number;
  children: React.ReactElement<Record<string, unknown>>;
  className?: string;
}

const positionClasses: Record<TooltipSide, string> = {
  top: "bottom-full left-1/2 -translate-x-1/2 pb-2",
  bottom: "top-full left-1/2 -translate-x-1/2 pt-2",
  left: "right-full top-1/2 -translate-y-1/2 pr-2",
  right: "left-full top-1/2 -translate-y-1/2 pl-2",
};

const Tooltip = React.forwardRef<HTMLSpanElement, TooltipProps>(
  ({ content, side = "top", delay = 200, children, className }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    const keyboardFocusRef = useRef(false);
    const tooltipId = useId();

    const show = useCallback(() => {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setIsOpen(true), delay);
    }, [delay]);

    const hide = useCallback(() => {
      clearTimeout(timeoutRef.current);
      setIsOpen(false);
    }, []);

    useEffect(() => () => clearTimeout(timeoutRef.current), []);

    useEffect(() => {
      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Escape") return;
        // Il primo Escape chiude solo il tooltip, non anche il dialogo che lo contiene.
        if (isOpen) e.preventDefault();
        hide();
      };
      // In cattura: arriva prima dei listener dei dialoghi, in qualunque ordine siano registrati.
      document.addEventListener("keydown", onKeyDown, true);
      return () => document.removeEventListener("keydown", onKeyDown, true);
    }, [hide, isOpen]);

    const ownDescription = children.props["aria-describedby"] as string | undefined;
    const describedBy = [ownDescription, isOpen && tooltipId].filter(Boolean).join(" ");

    return (
      <span
        ref={ref}
        className="relative inline-flex"
        onMouseEnter={show}
        onMouseLeave={() => {
          if (!keyboardFocusRef.current) hide();
        }}
        onFocus={(e) => {
          keyboardFocusRef.current = e.target.matches(":focus-visible");
          show();
        }}
        onBlur={() => {
          keyboardFocusRef.current = false;
          hide();
        }}
      >
        {React.cloneElement(children, { "aria-describedby": describedBy || undefined })}
        {isOpen && (
          // Il padding copre lo spazio dal trigger: il puntatore può raggiungere il tooltip (WCAG 1.4.13).
          <span className={cn("absolute z-50 flex w-max", positionClasses[side])}>
            <span
              id={tooltipId}
              role="tooltip"
              className={cn(
                "max-w-64 rounded-md bg-foreground px-3 py-1.5 text-xs text-background shadow-md",
                "animate-[fadeIn_150ms_ease-out]",
                className,
              )}
            >
              {content}
            </span>
          </span>
        )}
      </span>
    );
  },
);

Tooltip.displayName = "Tooltip";

export { Tooltip, type TooltipProps };
