import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DataTable } from "./DataTable";

const rows = [
  { id: "1", name: "Bruna", age: 41 },
  { id: "2", name: "Aldo", age: 9 },
];

const setup = () => {
  const onSelectionChange = vi.fn();
  const view = render(
    <DataTable
      caption="People"
      rows={rows}
      getRowId={(r) => r.id}
      getRowLabel={(r) => r.name}
      onSelectionChange={onSelectionChange}
      columns={[
        { key: "name", header: "Name", value: (r) => r.name, sortable: true },
        { key: "age", header: "Age", value: (r) => r.age, sortable: true },
      ]}
    />,
  );
  return { user: userEvent.setup(), onSelectionChange, ...view };
};

const firstRow = () => screen.getAllByRole("row")[1];

describe("DataTable", () => {
  it("sorts numbers and exposes the direction", async () => {
    const { user } = setup();
    await user.click(screen.getByRole("button", { name: "Age" }));
    expect(firstRow()).toHaveTextContent("Aldo");
    expect(screen.getByRole("columnheader", { name: "Age" })).toHaveAttribute(
      "aria-sort",
      "ascending",
    );
    await user.click(screen.getByRole("button", { name: "Age" }));
    expect(firstRow()).toHaveTextContent("Bruna");
    expect(screen.getByRole("status")).toHaveTextContent("Sorted by Age, descending");
  });

  it("selects one row and then all rows", async () => {
    const { user, onSelectionChange } = setup();
    await user.click(screen.getByRole("checkbox", { name: "Select Aldo" }));
    const all = screen.getByRole("checkbox", { name: "Select all rows" });
    expect(all).toBePartiallyChecked();
    await user.click(all);
    expect(onSelectionChange).toHaveBeenLastCalledWith(["1", "2"]);
    expect(screen.getByRole("status")).toHaveTextContent("2 of 2 rows selected");
  });

  it("has no accessibility violations", async () => {
    const { container } = setup();
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("DataTable labels", () => {
  it("lets checkbox labels and announcements be replaced", async () => {
    const user = userEvent.setup();
    render(
      <DataTable
        caption="Persone"
        rows={rows}
        getRowId={(r) => r.id}
        getRowLabel={(r) => r.name}
        columns={[{ key: "age", header: "Età", value: (r) => r.age, sortable: true }]}
        selectAllLabel="Seleziona tutte le righe"
        selectRowLabel={(label) => `Seleziona ${label}`}
        sortMessage={(header, direction) =>
          `Ordinato per ${header}, ${direction === "ascending" ? "crescente" : "decrescente"}`
        }
        selectionMessage={(count, total) => `${count} righe selezionate su ${total}`}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Età" }));
    expect(screen.getByRole("status")).toHaveTextContent("Ordinato per Età, crescente");
    await user.click(screen.getByRole("checkbox", { name: "Seleziona Aldo" }));
    expect(screen.getByRole("status")).toHaveTextContent("1 righe selezionate su 2");
    expect(screen.getByRole("checkbox", { name: "Seleziona tutte le righe" })).toBeInTheDocument();
  });
});
