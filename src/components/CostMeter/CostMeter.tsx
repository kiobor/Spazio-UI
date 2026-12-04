import React from "react";
import { cn } from "../../lib/cn";
import { Progress } from "../Progress";

const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 4,
});
const integer = new Intl.NumberFormat("en-US");

interface CostMeterProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  tokens: number;
  cost: number;
  /** Limite di spesa, nella stessa valuta di cost. */
  budget?: number;
  /** Frazione del budget da cui compare l'avviso. */
  warningThreshold?: number;
  label?: string;
  tokensLabel?: string;
  costLabel?: string;
  budgetLabel?: string;
  warningLabel?: string;
  reachedLabel?: string;
  formatTokens?: (tokens: number) => string;
  formatCost?: (cost: number) => string;
  /** Riceve costo e budget già formattati. */
  formatBudget?: (cost: string, budget: string) => string;
}

const CostMeter = React.forwardRef<HTMLDivElement, CostMeterProps>(
  (
    {
      className,
      tokens,
      cost,
      budget,
      warningThreshold = 0.8,
      label = "Usage",
      tokensLabel = "Tokens used",
      costLabel = "Cost",
      budgetLabel = "Budget used",
      warningLabel = "Approaching budget limit",
      reachedLabel = "Budget limit reached",
      formatTokens = integer.format,
      formatCost = usd.format,
      formatBudget = (spent, limit) => `${spent} of ${limit}`,
      ...props
    },
    ref,
  ) => {
    const reached = budget !== undefined && cost > 0 && cost >= budget;
    const near = budget !== undefined && budget > 0 && cost >= budget * warningThreshold;
    const warning = reached ? reachedLabel : near ? warningLabel : null;
    const budgetText =
      budget === undefined ? undefined : formatBudget(formatCost(cost), formatCost(budget));

    return (
      <div
        ref={ref}
        className={cn(
          "w-full min-w-0 space-y-3 break-words rounded-(--spazio-surface-radius) border border-border bg-surface p-4 text-sm text-foreground",
          className,
        )}
        {...props}
        role="group"
        aria-label={label}
      >
        <dl className="flex flex-wrap gap-x-8 gap-y-2">
          {[
            [tokensLabel, formatTokens(tokens)],
            [costLabel, formatCost(cost)],
          ].map(([term, value], index) => (
            <div key={index}>
              <dt className="text-muted-foreground">{term}</dt>
              <dd className="font-mono text-lg font-semibold">{value}</dd>
            </div>
          ))}
        </dl>
        {budget !== undefined && (
          <div className="space-y-1">
            <p className="flex flex-wrap justify-between gap-x-3">
              <span>{budgetLabel}</span>
              <span className="font-mono">{budgetText}</span>
            </p>
            {budget > 0 && (
              <Progress
                aria-label={budgetLabel}
                aria-valuetext={budgetText}
                value={cost}
                max={budget}
              />
            )}
          </div>
        )}
        {/* Regione sempre presente, altrimenti l'avviso che compare non viene annunciato. */}
        <div role="status">
          {warning && (
            <p className="flex items-center gap-2 rounded-(--spazio-control-radius) border border-warning bg-warning-subtle px-3 py-2 font-semibold">
              <svg
                className="h-4 w-4 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 4 2.5 20h19L12 4ZM12 10v4M12 17h.01" />
              </svg>
              {warning}
            </p>
          )}
        </div>
      </div>
    );
  },
);
CostMeter.displayName = "CostMeter";

export { CostMeter, type CostMeterProps };
