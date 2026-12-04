import React, { useState, useCallback } from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";

const switchVariants = cva(
  "peer inline-flex shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
  {
    variants: {
      size: {
        // Lo pseudo-elemento porta l'area di puntamento a 24px senza cambiare l'aspetto.
        sm: "relative h-5 w-9 after:absolute after:inset-x-0 after:-inset-y-1",
        md: "h-6 w-11",
        lg: "h-7 w-[52px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const thumbSizeMap = {
  sm: "h-4 w-4",
  md: "h-5 w-5",
  lg: "h-6 w-6",
} as const;

const thumbTranslateMap = {
  sm: "translate-x-4",
  md: "translate-x-5",
  lg: "translate-x-6",
} as const;

interface SwitchProps
  extends
    Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange">,
    VariantProps<typeof switchVariants> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
}

const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      className,
      size = "md",
      checked: controlledChecked,
      defaultChecked = false,
      onCheckedChange,
      onClick,
      ...props
    },
    ref,
  ) => {
    const [uncontrolled, setUncontrolled] = useState(defaultChecked);
    const isControlled = controlledChecked !== undefined;
    const isChecked = isControlled ? controlledChecked : uncontrolled;

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        const next = !isChecked;
        if (!isControlled) setUncontrolled(next);
        onCheckedChange?.(next);
      },
      [isChecked, isControlled, onCheckedChange, onClick],
    );

    const resolvedSize = size ?? "md";

    return (
      <button
        type="button"
        role="switch"
        aria-checked={isChecked}
        className={cn(
          switchVariants({ size }),
          isChecked ? "bg-primary" : "bg-border-strong",
          className,
        )}
        onClick={handleClick}
        ref={ref}
        {...props}
      >
        <span
          className={cn(
            "pointer-events-none block rounded-full bg-surface shadow-sm transition-transform duration-(--spazio-duration-base) ease-spazio forced-colors:bg-[CanvasText]",
            thumbSizeMap[resolvedSize],
            isChecked ? thumbTranslateMap[resolvedSize] : "translate-x-0",
          )}
        />
      </button>
    );
  },
);

Switch.displayName = "Switch";

export { Switch, switchVariants, type SwitchProps };
