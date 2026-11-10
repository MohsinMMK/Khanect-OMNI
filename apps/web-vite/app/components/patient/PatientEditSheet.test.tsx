import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vite-plus/test";
import { PatientEditSheet } from "./PatientEditSheet";

const patient = {
  id: "11111111-2222-3333-4444-555555555555",
  first_name: "Asha",
  last_name: "Rao",
  email: "asha@example.com",
  phone: "9876543210",
  emergency_contact_phone: "9876500000",
  created_at: "2026-01-01T00:00:00.000Z",
} as Parameters<typeof PatientEditSheet>[0]["patient"];

function renderSheet(mode: "add" | "edit" = "edit") {
  const user = userEvent.setup();
  render(
    <PatientEditSheet
      patient={mode === "edit" ? patient : undefined}
      open
      onOpenChange={vi.fn()}
      onSave={vi.fn()}
      mode={mode}
    />,
  );
  return user;
}

async function replaceValue(
  user: ReturnType<typeof userEvent.setup>,
  label: RegExp,
  value: string,
) {
  const input = screen.getByLabelText(label);
  await user.clear(input);
  if (value) await user.type(input, value);
  return input;
}

describe("PatientEditSheet validation messages", () => {
  it.each([
    [/email address/i, "abc", "Enter a valid email address."],
    [/^phone$/i, "12345", "Enter at least 10 digits."],
    [/contact phone/i, "12345", "Enter at least 10 digits."],
    [/full name/i, "Asha", "Enter first and last name."],
  ])("shows the message for an invalid %s", async (label, value, message) => {
    const user = renderSheet();

    const input = await replaceValue(user, label, value);

    expect(input).toHaveAttribute("aria-invalid", "true");
    const error = screen.getByText(message);
    expect(error).toBeVisible();
    expect(error).toHaveAttribute("role", "alert");
    expect(screen.getByRole("button", { name: /save/i })).toBeDisabled();
  });

  it("links the message to its input for assistive technology", async () => {
    const user = renderSheet();

    const input = await replaceValue(user, /email address/i, "abc");

    const error = screen.getByText("Enter a valid email address.");
    expect(input.getAttribute("aria-describedby") ?? "").toContain(error.id);
  });

  it("hides the message once the value is valid", async () => {
    const user = renderSheet();

    await replaceValue(user, /email address/i, "abc");
    expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();

    await replaceValue(user, /email address/i, "asha.rao@example.com");
    expect(screen.queryByText("Enter a valid email address.")).not.toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).not.toHaveAttribute("aria-invalid");
  });

  it("shows no message for empty optional fields", () => {
    renderSheet("add");

    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });
});

describe("PatientEditSheet layout", () => {
  it.each([
    ["Personal", /full name/i],
    ["Contact", /email address/i],
    ["Medical", /allergies/i],
    ["Emergency Contact", /contact name/i],
  ])("groups the %s fields in a coss Fieldset", (legend, field) => {
    renderSheet();

    const group = screen.getByRole("group", { name: legend });
    expect(group).toHaveAttribute("data-slot", "fieldset");
    expect(group).toContainElement(screen.getByLabelText(field));
  });

  it("tags the profile with a coss Badge", () => {
    renderSheet();

    expect(screen.getByText("Patient").closest('[data-slot="badge"]')).not.toBeNull();
  });

  it("marks a valid field with a labelled check badge", async () => {
    const user = renderSheet();

    await replaceValue(user, /email address/i, "asha.rao@example.com");

    const field = screen.getByLabelText(/email address/i).closest('[data-slot="input-group"]');
    const check = field?.querySelector('[data-slot="badge"]');
    expect(check).not.toBeNull();
    expect(check).toHaveAccessibleName("Valid");
  });
});

/**
 * coss InputGroupInput puts `className` on the `<span data-slot="input-control">` wrapper,
 * not on the `<input>` (which keeps coss's own height, padding and placeholder colour).
 * happy-dom does not evaluate Tailwind, so this checks where the classes land: sizing and
 * placeholder utilities on the wrapper must be scoped to its `<input data-slot="input">`
 * child, or they style the span and do nothing.
 */
describe("PatientEditSheet pill inputs", () => {
  const INPUT_ONLY_UTILITY = /^(h|min-h|p|px|py|ps|pe|leading)-|^placeholder:/;
  const TO_INPUT = "*:data-[slot=input]:";

  it.each([
    "fullName",
    "email",
    "phone",
    "abhaId",
    "address",
    "allergies",
    "emergencyName",
    "emergencyPhone",
  ])("%s: the value sits flush under its label", (id) => {
    renderSheet();
    const input = document.getElementById(id) as HTMLInputElement;
    const wrapper = input.parentElement as HTMLElement;
    expect(wrapper).toHaveAttribute("data-slot", "input-control");
    const classes = [...wrapper.classList];

    expect(classes.filter((name) => INPUT_ONLY_UTILITY.test(name))).toEqual([]);
    expect(classes).toEqual(
      expect.arrayContaining([
        // the wrapper box drops out, so the input is the flex item under the label
        "contents",
        `${TO_INPUT}h-auto`,
        // `!` beats InputGroup's `has-data-[align=inline-start]:**:[input]:ps-2`
        `${TO_INPUT}p-0!`,
        `${TO_INPUT}leading-5`,
        `${TO_INPUT}placeholder:text-muted-foreground/60`,
      ]),
    );
  });
});
