import React, { useId } from "react";
import { cn } from "../../lib/cn";

interface BarChartDatum {
  label: string;
  /** Valore non negativo. */
  value: number;
}

interface BarChartProps extends React.HTMLAttributes<HTMLElement> {
  title: string;
  /** Il messaggio del grafico in una frase: è l'alternativa testuale principale. */
  summary: string;
  data: BarChartDatum[];
  categoryLabel: string;
  valueLabel: string;
  tableToggleLabel?: string;
}

/** Barre orizzontali con riepilogo testuale e tabella dei dati. */
const BarChart = React.forwardRef<HTMLElement, BarChartProps>(
  (
    {
      title,
      summary,
      data,
      categoryLabel,
      valueLabel,
      tableToggleLabel = "Show data table",
      className,
      ...props
    },
    ref,
  ) => {
    const titleId = useId();
    const max = Math.max(0, ...data.map((d) => d.value));

    return (
      <figure
        ref={ref}
        aria-labelledby={titleId}
        className={cn("text-sm text-foreground", className)}
        {...props}
      >
        <figcaption>
          <span id={titleId} className="block font-display text-lg font-semibold">
            {title}
          </span>
          <span className="block text-muted-foreground">{summary}</span>
        </figcaption>
        <div aria-hidden="true" className="mt-3 grid grid-cols-[auto_1fr_auto] items-center gap-2">
          {data.map((d) => (
            <React.Fragment key={d.label}>
              <span>{d.label}</span>
              <span className="h-4">
                <span
                  className="block h-full rounded-sm bg-primary forced-colors:bg-[CanvasText]"
                  style={{ width: `${max ? (Math.max(0, d.value) / max) * 100 : 0}%` }}
                />
              </span>
              <span className="tabular-nums">{d.value}</span>
            </React.Fragment>
          ))}
        </div>
        <details className="mt-3">
          <summary className="cursor-pointer rounded-sm py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {tableToggleLabel}
          </summary>
          <table className="mt-2 w-full text-left">
            <caption className="sr-only">{title}</caption>
            <thead>
              <tr className="border-b border-border">
                <th scope="col" className="p-2 font-medium">
                  {categoryLabel}
                </th>
                <th scope="col" className="p-2 font-medium">
                  {valueLabel}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.map((d) => (
                <tr key={d.label} className="border-b border-border">
                  <th scope="row" className="p-2 font-normal">
                    {d.label}
                  </th>
                  <td className="p-2 tabular-nums">{d.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      </figure>
    );
  },
);
BarChart.displayName = "BarChart";

export { BarChart, type BarChartProps, type BarChartDatum };
