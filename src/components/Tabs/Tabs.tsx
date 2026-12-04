import React, {
  useState,
  useCallback,
  useMemo,
  useRef,
  createContext,
  useContext,
  useId,
} from "react";
import { cn } from "../../lib/cn";

interface TabsContextValue {
  activeTab: string;
  setActiveTab: (value: string) => void;
  baseId: string;
  activationMode: "manual" | "automatic";
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const ctx = useContext(TabsContext);
  if (!ctx) throw new Error("Tabs compound components must be used within <Tabs>");
  return ctx;
}

// Gli id non ammettono spazi e aria-controls li userebbe come separatori.
const tabId = (baseId: string, part: "trigger" | "panel", value: string) =>
  `${baseId}-${part}-${encodeURIComponent(value)}`;

interface TabsProps extends React.HTMLAttributes<HTMLDivElement> {
  defaultValue: string;
  value?: string;
  onValueChange?: (value: string) => void;
  /** "automatic" attiva il tab appena riceve il focus con le frecce. */
  activationMode?: "manual" | "automatic";
}

const Tabs = React.forwardRef<HTMLDivElement, TabsProps>(
  (
    {
      defaultValue,
      value: controlledValue,
      onValueChange,
      activationMode = "manual",
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const [uncontrolled, setUncontrolled] = useState(defaultValue);
    const isControlled = controlledValue !== undefined;
    const activeTab = isControlled ? controlledValue : uncontrolled;
    const baseId = useId();

    const setActiveTab = useCallback(
      (val: string) => {
        if (!isControlled) setUncontrolled(val);
        onValueChange?.(val);
      },
      [isControlled, onValueChange],
    );

    const ctxValue = useMemo(
      () => ({ activeTab, setActiveTab, baseId, activationMode }),
      [activeTab, setActiveTab, baseId, activationMode],
    );

    return (
      <TabsContext.Provider value={ctxValue}>
        <div ref={ref} className={cn("w-full", className)} {...props}>
          {children}
        </div>
      </TabsContext.Provider>
    );
  },
);
Tabs.displayName = "Tabs";

const TabsList = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, children, onKeyDown, ...props }, ref) => {
    const listRef = useRef<HTMLDivElement>(null);
    const { activationMode } = useTabsContext();

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
      onKeyDown?.(e);
      if (e.defaultPrevented) return;

      const list = listRef.current;
      if (!list) return;
      const triggers = Array.from(
        list.querySelectorAll<HTMLButtonElement>('[role="tab"]:not([disabled])'),
      );
      const current = triggers.findIndex((t) => t === document.activeElement);
      if (current === -1) return;

      let next = current;
      if (e.key === "ArrowRight") next = (current + 1) % triggers.length;
      else if (e.key === "ArrowLeft") next = (current - 1 + triggers.length) % triggers.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = triggers.length - 1;
      else return;

      e.preventDefault();
      triggers[next].focus();
      if (activationMode === "automatic") triggers[next].click();
    };

    return (
      <div
        ref={(node) => {
          (listRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
          if (typeof ref === "function") ref(node);
          else if (ref) ref.current = node;
        }}
        role="tablist"
        className={cn(
          "inline-flex items-center justify-center rounded-(--spazio-surface-radius) border border-border bg-muted p-1 text-muted-foreground",
          className,
        )}
        onKeyDown={handleKeyDown}
        {...props}
      >
        {children}
      </div>
    );
  },
);
TabsList.displayName = "TabsList";

interface TabsTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

const TabsTrigger = React.forwardRef<HTMLButtonElement, TabsTriggerProps>(
  ({ className, value, onClick, ...props }, ref) => {
    const { activeTab, setActiveTab, baseId } = useTabsContext();
    const isSelected = activeTab === value;

    return (
      <button
        ref={ref}
        type="button"
        role="tab"
        id={tabId(baseId, "trigger", value)}
        aria-controls={isSelected ? tabId(baseId, "panel", value) : undefined}
        aria-selected={isSelected}
        tabIndex={isSelected ? 0 : -1}
        className={cn(
          "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 ring-offset-background disabled:pointer-events-none disabled:opacity-50",
          isSelected
            ? "bg-surface text-foreground shadow-[inset_0_-2px_0_var(--spazio-color-primary),var(--spazio-shadow-sm)] forced-colors:border-b-2 forced-colors:border-[Highlight]"
            : "hover:text-foreground",
          className,
        )}
        onClick={(e) => {
          onClick?.(e);
          if (!e.defaultPrevented) setActiveTab(value);
        }}
        {...props}
      />
    );
  },
);
TabsTrigger.displayName = "TabsTrigger";

interface TabsContentProps extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

const TabsContent = React.forwardRef<HTMLDivElement, TabsContentProps>(
  ({ className, value, ...props }, ref) => {
    const { activeTab, baseId } = useTabsContext();
    if (activeTab !== value) return null;

    return (
      <div
        ref={ref}
        role="tabpanel"
        id={tabId(baseId, "panel", value)}
        aria-labelledby={tabId(baseId, "trigger", value)}
        tabIndex={0}
        className={cn(
          "mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          className,
        )}
        {...props}
      />
    );
  },
);
TabsContent.displayName = "TabsContent";

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
  type TabsProps,
  type TabsTriggerProps,
  type TabsContentProps,
};
