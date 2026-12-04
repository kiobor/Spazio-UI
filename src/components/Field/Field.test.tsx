import { describe, it, expect } from "vitest";
import { axe } from "vitest-axe";
import { render, screen } from "@testing-library/react";
import { Field } from "./Field";
import { Input } from "../Input";

describe("Field", () => {
  it("labels its child control", () => {
    render(
      <Field label="Email">
        <input type="email" />
      </Field>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input.id).toBeTruthy();
    expect(input).not.toHaveAttribute("aria-describedby");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toBeRequired();
  });

  it("keeps the child id", () => {
    render(
      <Field label="Email">
        <input id="mail" />
      </Field>,
    );
    expect(screen.getByRole("textbox", { name: "Email" })).toHaveAttribute("id", "mail");
  });

  it("describes the control with hint and error, keeping existing descriptions", () => {
    render(
      <>
        <p id="extra">Extra.</p>
        <Field label="Email" hint="Work address." error="Email is required.">
          <input aria-describedby="extra" />
        </Field>
      </>,
    );
    const input = screen.getByRole("textbox");
    expect(input).toHaveAccessibleDescription("Extra. Work address. Email is required.");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("announces errors through a live region that exists before the error", () => {
    const { container, rerender } = render(
      <Field label="Email">
        <input />
      </Field>,
    );
    const region = container.querySelector("[aria-live='polite']");
    expect(region).toBeEmptyDOMElement();
    rerender(
      <Field label="Email" error="Email is required.">
        <input />
      </Field>,
    );
    expect(region).toHaveTextContent("Email is required.");
  });

  it("marks the control as required", () => {
    render(
      <Field label="Email" required>
        <input />
      </Field>,
    );
    expect(screen.getByRole("textbox", { name: "Email" })).toBeRequired();
    expect(screen.getByText("*")).toBeInTheDocument();
  });

  it("preserves the child's own required and invalid state", () => {
    render(
      <>
        <Field label="Email">
          <input required aria-invalid="true" />
        </Field>
        <Field label="Name">
          <Input variant="error" />
        </Field>
      </>,
    );
    const email = screen.getByRole("textbox", { name: /Email/ });
    expect(email).toBeRequired();
    expect(email).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("*")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAttribute("aria-invalid", "true");
  });

  it("forwards ref, native attributes and className to the wrapper", () => {
    const ref = { current: null as HTMLDivElement | null };
    render(
      <Field ref={ref} label="Email" className="custom" data-testid="wrap">
        <input />
      </Field>,
    );
    expect(ref.current).toBe(screen.getByTestId("wrap"));
    expect(ref.current).toHaveClass("custom");
  });

  it("has no accessibility violations", async () => {
    const { container } = render(
      <Field label="Email" hint="Work address." error="Email is required." required>
        <Input type="email" />
      </Field>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
