import { useState } from "react";
import { describe, it, expect, vi } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RadioGroup } from "./RadioGroup";

const options = [
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
  { value: "team", label: "Team", disabled: true },
];

describe("RadioGroup", () => {
  it("renders a fieldset named by its legend with one radio per option", () => {
    render(<RadioGroup label="Plan" options={options} />);
    expect(screen.getByRole("group", { name: "Plan" }).tagName).toBe("FIELDSET");
    expect(screen.getAllByRole("radio")).toHaveLength(3);
    expect(screen.getByRole("radio", { name: "Team" })).toBeDisabled();
  });

  it("works uncontrolled", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        label="Plan"
        options={options}
        defaultValue="free"
        onValueChange={onValueChange}
      />,
    );
    expect(screen.getByRole("radio", { name: "Free" })).toBeChecked();
    await user.click(screen.getByText("Pro"));
    expect(screen.getByRole("radio", { name: "Pro" })).toBeChecked();
    expect(onValueChange).toHaveBeenCalledWith("pro");
  });

  it("stays on the controlled value until the parent changes it", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    render(
      <RadioGroup label="Plan" options={options} value="free" onValueChange={onValueChange} />,
    );
    await user.click(screen.getByRole("radio", { name: "Pro" }));
    expect(onValueChange).toHaveBeenCalledWith("pro");
    expect(screen.getByRole("radio", { name: "Free" })).toBeChecked();
  });

  it("follows controlled state updates", async () => {
    const user = userEvent.setup();
    const Controlled = () => {
      const [value, setValue] = useState("");
      return <RadioGroup label="Plan" options={options} value={value} onValueChange={setValue} />;
    };
    render(<Controlled />);
    await user.click(screen.getByRole("radio", { name: "Pro" }));
    expect(screen.getByRole("radio", { name: "Pro" })).toBeChecked();
  });

  it("keeps separate groups independent and honours a custom name", () => {
    render(
      <>
        <RadioGroup label="A" options={options} />
        <RadioGroup label="B" options={options} />
        <RadioGroup label="C" options={options} name="plan" />
      </>,
    );
    const names = screen.getAllByRole("radio").map((r) => r.getAttribute("name"));
    expect(new Set(names).size).toBe(3);
    expect(names[6]).toBe("plan");
  });

  it("passes required to the radios and shows the indicator", () => {
    render(<RadioGroup label="Plan" options={options} required />);
    expect(screen.getByRole("radio", { name: "Free" })).toBeRequired();
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
  });

  it("forwards ref, native attributes, className and onChange", async () => {
    const user = userEvent.setup();
    const ref = { current: null as HTMLFieldSetElement | null };
    const onChange = vi.fn();
    const onValueChange = vi.fn();
    render(
      <RadioGroup
        ref={ref}
        label="Plan"
        options={options}
        className="custom"
        aria-describedby="help"
        onChange={onChange}
        onValueChange={onValueChange}
      />,
    );
    expect(ref.current).toBeInstanceOf(HTMLFieldSetElement);
    expect(ref.current).toHaveClass("custom");
    expect(ref.current).toHaveAttribute("aria-describedby", "help");
    await user.click(screen.getByRole("radio", { name: "Pro" }));
    expect(onChange).toHaveBeenCalledOnce();
    expect(onValueChange).toHaveBeenCalledWith("pro");
  });

  it("disables every radio when the group is disabled", () => {
    render(<RadioGroup label="Plan" options={options} disabled />);
    screen.getAllByRole("radio").forEach((r) => expect(r).toBeDisabled());
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <RadioGroup label="Plan" options={options} defaultValue="pro" required />,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
