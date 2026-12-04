import React, { useMemo, useRef } from "react";
import { cn } from "../../lib/cn";
import { emptyCheckbox } from "../../lib/nativeControl";
import { useIsomorphicLayoutEffect } from "../../lib/useIsomorphicLayoutEffect";
import { mergeRefs } from "../../lib/mergeRefs";

interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: React.ReactNode;
  indeterminate?: boolean;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className, label, indeterminate = false, onChange, ...props }, ref) => {
    const inputRef = useRef<HTMLInputElement | null>(null);
    const mergedRef = useMemo(() => mergeRefs(inputRef, ref), [ref]);

    // indeterminate esiste solo come proprietà DOM, e il browser la azzera a ogni click:
    // va riapplicata anche quando la prop non cambia.
    useIsomorphicLayoutEffect(() => {
      if (inputRef.current) inputRef.current.indeterminate = indeterminate;
    });

    const input = (
      <input
        {...props}
        type="checkbox"
        ref={mergedRef}
        className={cn(
          emptyCheckbox,
          "peer size-6 shrink-0 cursor-pointer rounded-sm accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        onChange={(e) => {
          onChange?.(e);
          e.target.indeterminate = indeterminate;
        }}
      />
    );

    if (!label) return input;

    return (
      <label className="inline-flex min-h-6 max-w-full cursor-pointer items-start gap-2 text-sm text-foreground has-disabled:cursor-not-allowed">
        {input}
        <span className="min-w-0 break-words py-0.5 leading-5 peer-disabled:opacity-50">
          {label}
        </span>
      </label>
    );
  },
);

Checkbox.displayName = "Checkbox";

export { Checkbox, type CheckboxProps };
