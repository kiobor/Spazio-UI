import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Combobox } from "./Combobox";

const options = [
  { value: "mi", label: "Milano" },
  { value: "mo", label: "Modena", disabled: true },
  { value: "ro", label: "Roma" },
];

const setup = (onValueChange = vi.fn()) => {
  const user = userEvent.setup();
  const view = render(<Combobox label="City" options={options} onValueChange={onValueChange} />);
  return { user, onValueChange, input: screen.getByRole("combobox", { name: "City" }), ...view };
};

describe("Combobox", () => {
  it("filters and announces the number of results", async () => {
    const { user, input } = setup();
    await user.type(input, "rom");
    expect(screen.getAllByRole("option")).toHaveLength(1);
    expect(screen.getByRole("status")).toHaveTextContent("1 result available");
  });

  it("selects with arrows and Enter, skipping disabled options", async () => {
    const { user, input, onValueChange } = setup();
    input.focus();
    await user.keyboard("{ArrowDown}{ArrowDown}");
    expect(input).toHaveAttribute(
      "aria-activedescendant",
      screen.getByRole("option", { name: "Roma" }).id,
    );
    await user.keyboard("{Enter}");
    expect(onValueChange).toHaveBeenCalledWith("ro");
    expect(input).toHaveValue("Roma");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("closes on Escape, then clears on a second Escape", async () => {
    const { user, input } = setup();
    await user.click(input);
    await user.click(screen.getByRole("option", { name: "Milano" }));
    await user.keyboard("{ArrowDown}{Escape}");
    expect(input).toHaveValue("Milano");
    await user.keyboard("{Escape}");
    expect(input).toHaveValue("");
  });

  it("restores the selection when focus leaves", async () => {
    const { user, input } = setup();
    await user.click(input);
    await user.click(screen.getByRole("option", { name: "Milano" }));
    await user.type(input, "xyz");
    expect(screen.getByRole("status")).toHaveTextContent("No results");
    await user.tab();
    expect(input).toHaveValue("Milano");
  });

  it("has no accessibility violations when open", async () => {
    const { user, input, container } = setup();
    await user.click(input);
    expect(await axe(container)).toHaveNoViolations();
  });

  it("lets Escape through when closed and empty, so a surrounding dialog can close", async () => {
    const user = userEvent.setup();
    const prevented: boolean[] = [];
    render(
      <div onKeyDown={(e) => prevented.push(e.defaultPrevented)}>
        <Combobox label="City" options={options} />
      </div>,
    );
    screen.getByRole("combobox").focus();
    await user.keyboard("{Escape}");
    expect(prevented).toEqual([false]);
  });
});
