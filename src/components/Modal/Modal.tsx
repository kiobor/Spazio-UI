import React, {
  createContext,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal } from "react-dom";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/cn";
import { mergeRefs } from "../../lib/mergeRefs";
import { useFocusTrap } from "../../lib/useFocusTrap";

const modalVariants = cva(
  "relative w-full max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-(--spazio-surface-radius) border border-border bg-surface p-6 text-foreground shadow-lg",
  {
    variants: {
      size: {
        sm: "max-w-sm",
        md: "max-w-lg",
        lg: "max-w-2xl",
        full: "max-w-[calc(100vw-2rem)]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  },
);

const backdropClassName =
  "fixed inset-0 bg-[rgb(23_16_13/0.62)] backdrop-blur-[2px] animate-[fadeIn_150ms_ease-out]";

// Pila dei dialoghi aperti: Escape vale solo per l'ultimo e lo scroll si sblocca solo quando è vuota,
// in qualunque ordine si chiudano.
const dialogStack: symbol[] = [];
let overflowBeforeLock = "";

// Gli effetti dei figli partono prima di quelli dei genitori: un dialogo annidato aspetta che
// quello esterno sia attivo, altrimenti finirebbe sotto di lui nella pila e perderebbe il focus.
const ParentDialogReady = createContext(true);

const subscribeNever = () => () => {};

/** Focus trap, Escape, blocco dello scroll e ref unito per un dialogo modale. */
function useModalDialog(
  open: boolean,
  onClose: () => void,
  ref: React.ForwardedRef<HTMLDivElement>,
) {
  // false sul server e durante l'idratazione, dove i portali non esistono; poi subito true.
  const isClient = useSyncExternalStore(
    subscribeNever,
    () => true,
    () => false,
  );
  const parentReady = useContext(ParentDialogReady);
  const active = open && isClient && parentReady;
  const focusTrapRef = useFocusTrap(active);
  const tokenRef = useRef(Symbol("dialog"));

  useEffect(() => {
    if (!active) return;
    const token = tokenRef.current;
    if (dialogStack.length === 0) {
      overflowBeforeLock = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    dialogStack.push(token);
    return () => {
      dialogStack.splice(dialogStack.indexOf(token), 1);
      if (dialogStack.length === 0) document.body.style.overflow = overflowBeforeLock;
    };
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (dialogStack[dialogStack.length - 1] !== tokenRef.current) return;
      e.preventDefault();
      onClose();
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [active, onClose]);

  // Dichiarato dopo gli altri effetti: diventa true a dialogo già in pila e col focus.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(active), [active]);

  const dialogRef = useMemo(() => mergeRefs(focusTrapRef, ref), [focusTrapRef, ref]);

  return { active, ready, dialogRef };
}

interface ModalProps
  extends
    Omit<React.HTMLAttributes<HTMLDivElement>, "title" | "children">,
    VariantProps<typeof modalVariants> {
  open: boolean;
  onClose: () => void;
  title: string;
  /** Testo di contesto annunciato all'apertura (aria-describedby). */
  description?: string;
  closeLabel?: string;
  children: React.ReactNode;
  /** Classi del contenitore a tutto schermo, per cambiare la posizione del pannello. */
  overlayClassName?: string;
}

const Modal = React.forwardRef<HTMLDivElement, ModalProps>(
  (
    {
      open,
      onClose,
      title,
      description,
      closeLabel = "Close",
      size,
      children,
      className,
      overlayClassName,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) => {
    const titleId = useId();
    const descriptionId = useId();
    const { active, ready, dialogRef } = useModalDialog(open, onClose, ref);

    if (!active) return null;

    return createPortal(
      <div
        className={cn("fixed inset-0 z-50 flex items-center justify-center p-4", overlayClassName)}
      >
        <div
          data-testid="modal-backdrop"
          className={backdropClassName}
          onClick={onClose}
          aria-hidden="true"
        />
        <div
          {...props}
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={
            [description && descriptionId, describedBy].filter(Boolean).join(" ") || undefined
          }
          tabIndex={-1}
          className={cn(modalVariants({ size }), "animate-[scaleIn_150ms_ease-out]", className)}
        >
          <div className="flex items-center justify-between mb-4">
            <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              className="rounded-sm opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={closeLabel}
            >
              <svg
                className="h-4 w-4"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
          {description && (
            <p id={descriptionId} className="mb-4 text-sm text-muted-foreground">
              {description}
            </p>
          )}
          <ParentDialogReady.Provider value={ready}>{children}</ParentDialogReady.Provider>
        </div>
      </div>,
      document.body,
    );
  },
);

Modal.displayName = "Modal";

export { Modal, modalVariants, backdropClassName, useModalDialog, type ModalProps };
