import { expect } from "vite-plus/test";

/**
 * coss DialogPopup has no padding of its own: the padded parts are DialogHeader,
 * DialogPanel (body, inside a ScrollArea) and DialogFooter. A dialog body placed
 * straight in the popup sits flush against its borders, so every form dialog must
 * compose Popup > Header > Panel > Footer.
 */
export function expectComposedDialogLayout({
  fields,
  actions,
}: {
  /** Body controls that must render inside DialogPanel. */
  fields: HTMLElement[];
  /** Footer actions that must render inside DialogFooter, not the panel. */
  actions: HTMLElement[];
}) {
  const panels = document.body.querySelectorAll<HTMLElement>('[data-slot="dialog-panel"]');
  const footers = document.body.querySelectorAll<HTMLElement>('[data-slot="dialog-footer"]');
  expect(panels, "dialog body must be wrapped in exactly one DialogPanel").toHaveLength(1);
  expect(footers, "dialog actions must be in exactly one DialogFooter").toHaveLength(1);
  const [panel] = panels;
  const [footer] = footers;

  for (const field of fields) expect(panel).toContainElement(field);
  for (const action of actions) {
    expect(footer).toContainElement(action);
    expect(panel).not.toContainElement(action);
  }
}

/**
 * The body fields and the submit button must belong to the same <form>, so Enter
 * in a field and the footer submit button both submit it.
 */
export function expectSameForm(submit: HTMLElement, fields: HTMLElement[]) {
  expect(submit).toHaveAttribute("type", "submit");
  const form = (submit as HTMLButtonElement).form;
  expect(form, "submit button must sit inside the form").not.toBeNull();
  for (const field of fields) expect((field as HTMLInputElement).form).toBe(form);
}
