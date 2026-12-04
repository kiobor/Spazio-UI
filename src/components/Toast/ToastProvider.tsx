import React, { useState, useCallback, useEffect, useMemo, createContext, useRef } from "react";
import { Toast } from "./Toast";

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: "default" | "success" | "error" | "warning" | "info";
  duration?: number;
}

interface ToastEntry extends ToastOptions {
  id: string;
}

export interface ToastContextValue {
  toast: (options: ToastOptions) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

function ToastItem({
  entry,
  onDismiss,
  onClose,
  dismissLabel,
  typeLabel,
}: {
  entry: ToastEntry;
  dismissLabel?: string;
  typeLabel?: string;
  onDismiss: (id: string) => void;
  onClose: (id: string, byKeyboard: boolean) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // Un errore resta finché non viene chiuso, salvo durata esplicita.
  const { id, duration = entry.variant === "error" ? Infinity : 5000, ...options } = entry;
  const paused = hovered || focused;

  // WCAG 2.2.1: il messaggio non scade mentre viene letto o usato; poi il tempo riparte.
  useEffect(() => {
    if (paused || duration === Infinity) return;
    const timeout = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timeout);
  }, [paused, id, duration, onDismiss]);

  return (
    <Toast
      {...options}
      id={id}
      dismissLabel={dismissLabel}
      typeLabel={typeLabel}
      onDismiss={(e) => onClose(id, e?.detail === 0)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    />
  );
}

interface ToastProviderProps {
  children: React.ReactNode;
  regionLabel?: string;
  dismissLabel?: string;
  typeLabels?: Partial<Record<NonNullable<ToastOptions["variant"]>, string>>;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({
  children,
  regionLabel = "Notifications",
  dismissLabel,
  typeLabels,
}) => {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);
  const counterRef = useRef(0);
  const regionRef = useRef<HTMLDivElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const toast = useCallback((options: ToastOptions) => {
    const id = String(++counterRef.current);
    setToasts((prev) => [...prev, { id, ...options }]);
  }, []);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Da tastiera il bottone premuto sparisce: il focus passa a un altro toast o torna da dove era
  // entrato. Col mouse no: il toast che lo riceve resterebbe in pausa per sempre.
  const dismissByUser = useCallback(
    (id: string, byKeyboard: boolean) => {
      const region = regionRef.current;
      const buttons = Array.from(region?.querySelectorAll("button") ?? []);
      const index = buttons.indexOf(document.activeElement as HTMLButtonElement);
      if (byKeyboard && region && index >= 0) {
        const outside = returnFocusRef.current?.isConnected ? returnFocusRef.current : region;
        (buttons[index + 1] ?? buttons[index - 1] ?? outside).focus();
        if (document.activeElement === buttons[index]) region.focus();
      }
      dismiss(id);
    },
    [dismiss],
  );

  const api = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={api}>
      {children}
      {/* La regione esiste prima del primo messaggio, così l'inserimento viene annunciato. */}
      <div
        ref={regionRef}
        tabIndex={-1}
        onFocus={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) {
            returnFocusRef.current = e.relatedTarget as HTMLElement | null;
          }
        }}
        role="region"
        aria-label={regionLabel}
        aria-live="polite"
        className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-2"
      >
        {toasts.map((t) => (
          <ToastItem
            key={t.id}
            entry={t}
            onDismiss={dismiss}
            onClose={dismissByUser}
            dismissLabel={dismissLabel}
            typeLabel={typeLabels?.[t.variant ?? "default"]}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
};
