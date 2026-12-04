import React, { useEffect, useId, useState } from "react";
import { cn } from "../../lib/cn";

interface ComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface ComboboxProps extends Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "defaultValue" | "onChange"
> {
  label: string;
  options: ComboboxOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  emptyMessage?: string;
  resultsMessage?: (count: number) => string;
}

const defaultResultsMessage = (count: number) =>
  count === 1 ? "1 result available" : `${count} results available`;

/** Combobox con lista filtrata, secondo il pattern WAI-ARIA (focus sempre sull'input). */
const Combobox = React.forwardRef<HTMLInputElement, ComboboxProps>(
  (
    {
      label,
      options,
      value: controlledValue,
      defaultValue = "",
      onValueChange,
      emptyMessage = "No results",
      resultsMessage = defaultResultsMessage,
      className,
      id,
      onKeyDown,
      onBlur,
      onClick,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const listId = `${generatedId}-listbox`;
    const optionId = (index: number) => `${generatedId}-option-${index}`;

    const [uncontrolled, setUncontrolled] = useState(defaultValue);
    const selectedValue = controlledValue ?? uncontrolled;
    const selectedLabel = options.find((o) => o.value === selectedValue)?.label ?? "";

    // null: l'utente non sta digitando, il campo mostra la selezione.
    const [query, setQuery] = useState<string | null>(null);
    const [open, setOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);

    const filtered =
      query === null
        ? options
        : options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()));
    const expanded = open && filtered.length > 0;
    const activeId = expanded && filtered[activeIndex] ? optionId(activeIndex) : undefined;

    useEffect(() => {
      if (activeId) document.getElementById(activeId)?.scrollIntoView?.({ block: "nearest" });
    }, [activeId]);

    const close = () => {
      setOpen(false);
      setActiveIndex(-1);
    };

    const commit = (next: string) => {
      if (controlledValue === undefined) setUncontrolled(next);
      if (next !== selectedValue) onValueChange?.(next);
      setQuery(null);
      close();
    };

    const move = (step: 1 | -1) => {
      let index = activeIndex;
      for (let i = 0; i < filtered.length; i++) {
        index =
          index === -1 && step === -1
            ? filtered.length - 1
            : (index + step + filtered.length) % filtered.length;
        if (!filtered[index].disabled) {
          setActiveIndex(index);
          return;
        }
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented || props.disabled || props.readOnly) return;

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        setOpen(true);
        if (!e.altKey) move(e.key === "ArrowDown" ? 1 : -1);
      } else if (e.key === "Enter" && activeId) {
        e.preventDefault();
        commit(filtered[activeIndex].value);
      } else if (e.key === "Escape" && (open || (query ?? selectedLabel) !== "")) {
        // A lista chiusa e campo vuoto Escape resta al contenitore (es. un Modal).
        e.preventDefault();
        if (open) {
          e.stopPropagation();
          close();
        } else {
          commit("");
        }
      }
    };

    return (
      <div className="relative">
        <label htmlFor={inputId} className="mb-2 block text-sm font-medium text-foreground">
          {label}
        </label>
        <input
          {...props}
          ref={ref}
          id={inputId}
          type="text"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={expanded}
          aria-controls={listId}
          aria-activedescendant={activeId}
          value={query ?? selectedLabel}
          className={cn(
            "flex h-(--spazio-control-height-md) w-full rounded-(--spazio-control-radius) border border-border-strong bg-surface px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:cursor-not-allowed disabled:opacity-50",
            className,
          )}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onClick={(e) => {
            onClick?.(e);
            if (!props.readOnly) setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          onBlur={(e) => {
            onBlur?.(e);
            if (query === "") commit("");
            else {
              setQuery(null);
              close();
            }
          }}
        />
        <ul
          id={listId}
          role="listbox"
          aria-label={label}
          hidden={!expanded}
          className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border border-border bg-surface p-1 shadow-md"
        >
          {filtered.map((option, index) => (
            <li
              key={option.value}
              id={optionId(index)}
              role="option"
              aria-selected={option.value === selectedValue}
              aria-disabled={option.disabled || undefined}
              className={cn(
                "cursor-pointer rounded-sm px-3 py-2 text-sm text-foreground",
                index === activeIndex && "bg-muted outline outline-2 outline-ring",
                option.value === selectedValue && "font-semibold",
                option.disabled && "cursor-not-allowed opacity-50",
              )}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                if (!option.disabled) commit(option.value);
              }}
            >
              {option.label}
            </li>
          ))}
        </ul>
        <div role="status" className="sr-only">
          {open ? (filtered.length ? resultsMessage(filtered.length) : emptyMessage) : ""}
        </div>
        {open && filtered.length === 0 && (
          <p aria-hidden="true" className="mt-1 text-sm text-muted-foreground">
            {emptyMessage}
          </p>
        )}
      </div>
    );
  },
);
Combobox.displayName = "Combobox";

export { Combobox, type ComboboxProps, type ComboboxOption };
