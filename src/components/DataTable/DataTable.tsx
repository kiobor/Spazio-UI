import React, { useEffect, useId, useRef, useState } from "react";
import { cn } from "../../lib/cn";
import { emptyCheckbox } from "../../lib/nativeControl";

interface DataTableColumn<Row> {
  key: string;
  header: string;
  value: (row: Row) => string | number;
  sortable?: boolean;
}

interface DataTableProps<Row> {
  caption: string;
  columns: DataTableColumn<Row>[];
  rows: Row[];
  getRowId: (row: Row) => string;
  /** Se presente, aggiunge le caselle di selezione; il testo nomina ogni riga. */
  getRowLabel?: (row: Row) => string;
  onSelectionChange?: (ids: string[]) => void;
  selectAllLabel?: string;
  selectRowLabel?: (rowLabel: string) => string;
  sortMessage?: (header: string, direction: "ascending" | "descending") => string;
  selectionMessage?: (selected: number, total: number) => string;
  className?: string;
}

type Sort = { key: string; direction: "ascending" | "descending" } | null;

const defaultSelectRowLabel = (rowLabel: string) => `Select ${rowLabel}`;
const defaultSortMessage = (header: string, direction: "ascending" | "descending") =>
  `Sorted by ${header}, ${direction}`;
const defaultSelectionMessage = (selected: number, total: number) =>
  `${selected} of ${total} rows selected`;

function DataTable<Row>({
  caption,
  columns,
  rows,
  getRowId,
  getRowLabel,
  onSelectionChange,
  selectAllLabel = "Select all rows",
  selectRowLabel = defaultSelectRowLabel,
  sortMessage = defaultSortMessage,
  selectionMessage = defaultSelectionMessage,
  className,
}: DataTableProps<Row>) {
  const captionId = useId();
  const [sort, setSort] = useState<Sort>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [announcement, setAnnouncement] = useState("");
  const selectAllRef = useRef<HTMLInputElement>(null);

  const column = columns.find((c) => c.key === sort?.key);
  const sorted =
    sort && column
      ? [...rows].sort((a, b) => {
          const left = column.value(a);
          const right = column.value(b);
          const result =
            typeof left === "number" && typeof right === "number"
              ? left - right
              : String(left).localeCompare(String(right), undefined, { numeric: true });
          return sort.direction === "ascending" ? result : -result;
        })
      : rows;

  const selectedIds = rows.map(getRowId).filter((id) => selected.has(id));
  const allSelected = rows.length > 0 && selectedIds.length === rows.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate = selectedIds.length > 0 && !allSelected;
    }
  }, [selectedIds.length, allSelected]);

  const updateSelection = (next: Set<string>) => {
    const ids = rows.map(getRowId).filter((id) => next.has(id));
    setSelected(next);
    setAnnouncement(selectionMessage(ids.length, rows.length));
    onSelectionChange?.(ids);
  };

  const toggleSort = (target: DataTableColumn<Row>) => {
    const direction =
      sort?.key === target.key && sort.direction === "ascending" ? "descending" : "ascending";
    setSort({ key: target.key, direction });
    setAnnouncement(sortMessage(target.header, direction));
  };

  return (
    <div
      role="region"
      aria-labelledby={captionId}
      tabIndex={0}
      className={cn(
        "overflow-x-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
    >
      <table className="w-full border-collapse text-left text-sm text-foreground">
        <caption id={captionId} className="mb-2 text-left font-display text-lg font-semibold">
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-border">
            {getRowLabel && (
              <td className="w-10 p-2">
                <input
                  ref={selectAllRef}
                  type="checkbox"
                  className={cn(emptyCheckbox, "block h-6 w-6 rounded-sm accent-primary")}
                  aria-label={selectAllLabel}
                  checked={allSelected}
                  onChange={() =>
                    updateSelection(allSelected ? new Set() : new Set(rows.map(getRowId)))
                  }
                />
              </td>
            )}
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                aria-sort={sort?.key === c.key ? sort.direction : undefined}
                className="p-2 font-medium"
              >
                {c.sortable ? (
                  <button
                    type="button"
                    className="inline-flex min-h-6 items-center gap-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    onClick={() => toggleSort(c)}
                  >
                    {c.header}
                    <span aria-hidden="true">
                      {sort?.key !== c.key ? "↕" : sort.direction === "ascending" ? "↑" : "↓"}
                    </span>
                  </button>
                ) : (
                  c.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => {
            const id = getRowId(row);
            return (
              <tr key={id} className={cn("border-b border-border", selected.has(id) && "bg-muted")}>
                {getRowLabel && (
                  <td className="p-2">
                    <input
                      type="checkbox"
                      className={cn(emptyCheckbox, "block h-6 w-6 rounded-sm accent-primary")}
                      aria-label={selectRowLabel(getRowLabel(row))}
                      checked={selected.has(id)}
                      onChange={() => {
                        const next = new Set(selected);
                        if (!next.delete(id)) next.add(id);
                        updateSelection(next);
                      }}
                    />
                  </td>
                )}
                {columns.map((c) => (
                  <td key={c.key} className="p-2">
                    {c.value(row)}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
      <div role="status" className="sr-only">
        {announcement}
      </div>
    </div>
  );
}

export { DataTable, type DataTableProps, type DataTableColumn };
