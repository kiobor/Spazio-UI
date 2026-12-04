import React, { useId } from "react";
import { createPortal } from "react-dom";
import { cn } from "../../lib/cn";
import { Button } from "../Button";
import { backdropClassName, modalVariants, useModalDialog } from "../Modal/Modal";

interface AlertDialogProps extends Omit<
  React.HTMLAttributes<HTMLDivElement>,
  "title" | "children" | "onCancel"
> {
  open: boolean;
  title: string;
  description: string;
  /** Chiamata dal bottone di annullamento e da Escape. */
  onCancel: () => void;
  onConfirm: () => void;
  cancelLabel?: string;
  confirmLabel?: string;
  destructive?: boolean;
}

/** Dialogo di conferma secondo il pattern WAI-ARIA alertdialog: il backdrop non chiude. */
const AlertDialog = React.forwardRef<HTMLDivElement, AlertDialogProps>(
  (
    {
      open,
      title,
      description,
      onCancel,
      onConfirm,
      cancelLabel = "Cancel",
      confirmLabel = "Confirm",
      destructive = false,
      className,
      "aria-describedby": describedBy,
      ...props
    },
    ref,
  ) => {
    const titleId = useId();
    const descriptionId = useId();
    const { active, dialogRef } = useModalDialog(open, onCancel, ref);

    if (!active) return null;

    return createPortal(
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          data-testid="alert-dialog-backdrop"
          className={backdropClassName}
          // Senza preventDefault il click sposterebbe il focus sul body.
          onMouseDown={(e) => e.preventDefault()}
          aria-hidden="true"
        />
        <div
          {...props}
          ref={dialogRef}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={titleId}
          aria-describedby={[descriptionId, describedBy].filter(Boolean).join(" ")}
          tabIndex={-1}
          className={cn(
            modalVariants({ size: "sm" }),
            "animate-[scaleIn_150ms_ease-out]",
            className,
          )}
        >
          <h2 id={titleId} className="font-display text-xl font-semibold tracking-tight">
            {title}
          </h2>
          <p id={descriptionId} className="mt-2 text-sm text-muted-foreground">
            {description}
          </p>
          {/* Cancel resta il primo elemento focusabile: il focus trap parte da lì. */}
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button type="button" variant="secondary" onClick={onCancel}>
              {cancelLabel}
            </Button>
            <Button
              type="button"
              variant={destructive ? "destructive" : "primary"}
              onClick={onConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
        </div>
      </div>,
      document.body,
    );
  },
);

AlertDialog.displayName = "AlertDialog";

export { AlertDialog, type AlertDialogProps };
