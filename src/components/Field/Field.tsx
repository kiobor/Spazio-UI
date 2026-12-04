import React, { useId } from "react";
import { cn } from "../../lib/cn";
import { Label } from "../Label";

type ControlProps = Pick<
  React.InputHTMLAttributes<HTMLElement>,
  "id" | "required" | "aria-describedby" | "aria-invalid"
>;

interface FieldProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  label: React.ReactNode;
  hint?: React.ReactNode;
  error?: React.ReactNode;
  required?: boolean;
  children: React.ReactElement<ControlProps>;
}

const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ label, hint, error, required, children, className, ...props }, ref) => {
    const generatedId = useId();
    const controlId = children.props.id ?? generatedId;
    const hintId = `${generatedId}-hint`;
    const errorId = `${generatedId}-error`;
    const isRequired = required || children.props.required;

    const describedBy = [children.props["aria-describedby"], hint && hintId, error && errorId]
      .filter(Boolean)
      .join(" ");

    // Le prop assenti non vanno passate nemmeno come undefined: cancellerebbero
    // quelle che il controllo calcola da sé (es. aria-invalid di Input con variant="error").
    const control = React.cloneElement(children, {
      id: controlId,
      ...(describedBy && { "aria-describedby": describedBy }),
      ...(error && { "aria-invalid": true }),
      ...(isRequired && { required: true }),
    });

    return (
      <div {...props} ref={ref} className={cn("flex min-w-0 flex-col gap-2", className)}>
        <Label htmlFor={controlId} required={isRequired} className="leading-5 text-foreground">
          {label}
        </Label>
        {control}
        {hint && (
          <p id={hintId} className="text-sm text-muted-foreground">
            {hint}
          </p>
        )}
        {/* Sempre nel DOM: una live region inserita insieme al testo spesso non viene annunciata. */}
        <p
          id={errorId}
          aria-live="polite"
          className={cn("text-sm text-destructive", !error && "sr-only")}
        >
          {error}
        </p>
      </div>
    );
  },
);

Field.displayName = "Field";

export { Field, type FieldProps };
