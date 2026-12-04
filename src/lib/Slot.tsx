import React from "react";
import { cn } from "../lib/cn";
import { mergeRefs } from "./mergeRefs";

interface SlotProps extends React.HTMLAttributes<HTMLElement> {
  children: React.ReactElement<Record<string, unknown>>;
}

type Handler = (...args: unknown[]) => void;

const Slot = React.forwardRef<HTMLElement, SlotProps>(({ children, ...props }, ref) => {
  const child = React.Children.only(children);
  const own = child.props;
  // React 18 tiene il ref sull'elemento, React 19 nelle props.
  const childRef = (
    parseInt(React.version, 10) < 19 ? (child as unknown as { ref?: unknown }).ref : own.ref
  ) as React.Ref<HTMLElement> | undefined;
  const mergedRef = React.useMemo(() => mergeRefs(childRef, ref), [childRef, ref]);

  const merged: Record<string, unknown> = { ...props, ...own };

  for (const [key, value] of Object.entries(props as Record<string, unknown>)) {
    const childValue = own[key];
    if (/^on[A-Z]/.test(key) && typeof value === "function" && typeof childValue === "function") {
      merged[key] = (...args: unknown[]) => {
        (childValue as Handler)(...args);
        if (!(args[0] as { defaultPrevented?: boolean })?.defaultPrevented) {
          (value as Handler)(...args);
        }
      };
    }
  }

  merged.className = cn(props.className, own.className as string | undefined);
  merged.style = { ...props.style, ...(own.style as React.CSSProperties | undefined) };
  merged.ref = mergedRef;

  return React.cloneElement(child, merged);
});

Slot.displayName = "Slot";

export { Slot, type SlotProps };
