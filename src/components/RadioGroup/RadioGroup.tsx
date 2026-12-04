import React, { useId } from "react";
import { cn } from "../../lib/cn";
import { emptyRadio } from "../../lib/nativeControl";

interface RadioGroupOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface RadioGroupProps extends Omit<
  React.FieldsetHTMLAttributes<HTMLFieldSetElement>,
  "defaultValue" | "children"
> {
  label: string;
  options: RadioGroupOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  required?: boolean;
}

const RadioGroup = React.forwardRef<HTMLFieldSetElement, RadioGroupProps>(
  (
    { label, options, value, defaultValue, onValueChange, required, name, className, ...props },
    ref,
  ) => {
    const generatedName = useId();
    const isControlled = value !== undefined;

    return (
      // min-w-0: di default un fieldset non scende sotto la larghezza del contenuto.
      <fieldset {...props} ref={ref} className={cn("min-w-0", className)}>
        <legend className="mb-2 text-sm font-medium text-foreground">
          {label}
          {required && (
            <span className="ml-1 text-destructive" aria-hidden="true">
              *
            </span>
          )}
        </legend>
        <div className="flex flex-col items-start gap-2">
          {options.map((option) => (
            <label
              key={option.value}
              className="inline-flex min-h-6 max-w-full cursor-pointer items-start gap-2 text-sm text-foreground has-disabled:cursor-not-allowed"
            >
              <input
                type="radio"
                name={name ?? generatedName}
                value={option.value}
                checked={isControlled ? value === option.value : undefined}
                defaultChecked={isControlled ? undefined : defaultValue === option.value}
                disabled={option.disabled}
                required={required}
                onChange={() => onValueChange?.(option.value)}
                className={cn(
                  emptyRadio,
                  "peer size-6 shrink-0 cursor-pointer rounded-full accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
                )}
              />
              <span className="min-w-0 break-words py-0.5 leading-5 peer-disabled:opacity-50">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  },
);

RadioGroup.displayName = "RadioGroup";

export { RadioGroup, type RadioGroupProps, type RadioGroupOption };
