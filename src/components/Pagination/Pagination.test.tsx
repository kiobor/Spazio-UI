import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Pagination } from "./Pagination";

// Sequenza visibile, con "…" per le ellissi.
function slots() {
  return screen
    .getAllByRole("listitem")
    .slice(1, -1)
    .map((li) => li.querySelector("button")?.textContent ?? "…");
}

function Controlled({ initial, pageCount }: { initial: number; pageCount: number }) {
  const [page, setPage] = useState(initial);
  return <Pagination page={page} pageCount={pageCount} onPageChange={setPage} />;
}

const noop = () => {};

describe("Pagination", () => {
  it("is a labelled nav marking the current page", () => {
    render(<Pagination page={2} pageCount={5} onPageChange={noop} />);
    expect(screen.getByRole("navigation", { name: "Pagination" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "Page 1" })).not.toHaveAttribute("aria-current");
  });

  it.each([
    [1, 7, ["1", "2", "3", "4", "5", "6", "7"]],
    [1, 20, ["1", "2", "3", "4", "5", "…", "20"]],
    [4, 20, ["1", "2", "3", "4", "5", "…", "20"]],
    [5, 20, ["1", "…", "4", "5", "6", "…", "20"]],
    [16, 20, ["1", "…", "15", "16", "17", "…", "20"]],
    [17, 20, ["1", "…", "16", "17", "18", "19", "20"]],
    [20, 20, ["1", "…", "16", "17", "18", "19", "20"]],
  ])("page %i of %i shows the expected range", (page, pageCount, expected) => {
    render(<Pagination page={page} pageCount={pageCount} onPageChange={noop} />);
    expect(slots()).toEqual(expected);
  });

  it.each([
    [0, 5, "Page 1"],
    [99, 5, "Page 5"],
    [1, 0, "Page 1"],
  ])("clamps page %i of %i", (page, pageCount, current) => {
    render(<Pagination page={page} pageCount={pageCount} onPageChange={noop} />);
    expect(screen.getByRole("button", { name: current })).toHaveAttribute("aria-current", "page");
  });

  it("requests previous, next and specific pages", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn();
    render(<Pagination page={3} pageCount={5} onPageChange={onPageChange} />);
    await user.click(screen.getByRole("button", { name: "Previous page" }));
    await user.click(screen.getByRole("button", { name: "Next page" }));
    await user.click(screen.getByRole("button", { name: "Page 5" }));
    await user.click(screen.getByRole("button", { name: "Page 3" }));
    expect(onPageChange.mock.calls).toEqual([[2], [4], [5]]);
  });

  it.each([
    [1, "Previous page"],
    [5, "Next page"],
  ])("disables the control at the end (page %i)", async (page, name) => {
    const onPageChange = vi.fn();
    render(<Pagination page={page} pageCount={5} onPageChange={onPageChange} />);
    const button = screen.getByRole("button", { name });
    expect(button).toHaveAttribute("aria-disabled", "true");
    await userEvent.setup().click(button);
    expect(onPageChange).not.toHaveBeenCalled();
  });

  it("keeps focus on Next when it reaches the last page", async () => {
    const user = userEvent.setup();
    render(<Controlled initial={4} pageCount={5} />);
    const next = screen.getByRole("button", { name: "Next page" });
    await user.click(next);
    expect(next).toHaveAttribute("aria-disabled", "true");
    expect(next).toHaveFocus();
  });

  it("keeps focus on a page button after the range shifts", async () => {
    const user = userEvent.setup();
    render(<Controlled initial={4} pageCount={20} />);
    await user.click(screen.getByRole("button", { name: "Page 5" }));
    expect(screen.getByRole("button", { name: "Page 5" })).toHaveFocus();
  });

  it("forwards ref, className and native handlers without losing its own", async () => {
    const ref = { current: null as HTMLElement | null };
    const onClick = vi.fn();
    const onPageChange = vi.fn();
    render(
      <Pagination
        ref={ref}
        className="custom"
        page={1}
        pageCount={3}
        onClick={onClick}
        onPageChange={onPageChange}
      />,
    );
    expect(ref.current).toHaveClass("custom");
    await userEvent.setup().click(screen.getByRole("button", { name: "Page 2" }));
    expect(onClick).toHaveBeenCalledOnce();
    expect(onPageChange).toHaveBeenCalledWith(2);
  });

  it("wraps and uses targets of at least 24px", () => {
    render(<Pagination page={10} pageCount={1000} onPageChange={noop} />);
    expect(screen.getByRole("list")).toHaveClass("flex-wrap");
    screen.getAllByRole("button").forEach((b) => expect(b).toHaveClass("h-8", "min-w-7"));
  });

  it("has no accessibility violations", async () => {
    const { container } = render(<Pagination page={10} pageCount={20} onPageChange={noop} />);
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe("Pagination labels", () => {
  it("lets every built-in text be replaced", () => {
    render(
      <Pagination
        page={10}
        pageCount={20}
        onPageChange={noop}
        aria-label="Paginazione"
        previousLabel="Pagina precedente"
        nextLabel="Pagina successiva"
        pageLabel={(page) => `Pagina ${page}`}
        morePagesLabel="Altre pagine"
      />,
    );
    expect(screen.getByRole("navigation", { name: "Paginazione" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pagina precedente" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pagina successiva" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Pagina 10" })).toHaveAttribute("aria-current");
    expect(screen.getAllByText("Altre pagine")).toHaveLength(2);
  });
});
