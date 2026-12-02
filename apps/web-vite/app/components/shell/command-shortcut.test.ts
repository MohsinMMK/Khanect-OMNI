/**
 * Cmd/Ctrl+K opens exactly one command palette per shell.
 *
 * Renders the real AppShell (real CommandPaletteProvider, AppSidebar and
 * palettes) for a non-admin persona, once on an ordinary page and once with the
 * real PatientWorkspace as the routed page, and counts the dialogs that open.
 * The sidebar Search button (which advertises ⌘K) must open the same palette.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vite-plus/test";

const routed = vi.hoisted(() => ({
  pathname: "/provider/schedule",
  page: null as null | (() => ReactNode),
  navigate: (() => {}) as (...args: unknown[]) => void,
}));

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  const { createElement: h } = await import("react");
  return {
    ...actual,
    useRouterState: () => ({ location: { pathname: routed.pathname }, matches: [] }),
    useRouter: () => ({ navigate: routed.navigate }),
    useNavigate: () => routed.navigate,
    Link: ({ to, children, ...props }: { to: string; children?: ReactNode }) =>
      h("a", { href: to, ...props }, children),
    Outlet: () => routed.page?.() ?? null,
  };
});

vi.mock("recharts", async () => (await import("@/test/mocks/recharts")).createRechartsMock());

vi.mock("@khanect/data-layer", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@khanect/data-layer")>();
  const { workspaceDataLayerHooks } = await import(
    "../patient/workspace/PatientWorkspace.fixtures"
  );
  return { ...actual, ...workspaceDataLayerHooks() };
});

// Chrome that is irrelevant to the palette and needs a backend.
vi.mock("./TopNav", () => ({ TopNav: () => null }));
vi.mock("./RightSidebarDrawer", () => ({
  RightSidebarDrawer: () => null,
  RightSidebarDrawerProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock("@/lib/supabase/client", () => ({ createSupabaseBrowserClient: () => ({}) }));

import { AppShell } from "./AppShell";
import { PatientWorkspace } from "../patient/workspace/PatientWorkspace";
import {
  workspaceMedications,
  workspaceRecord,
  workspaceRuntime,
} from "../patient/workspace/PatientWorkspace.fixtures";

function renderShell(page: (() => ReactNode) | null) {
  routed.page = page;
  routed.navigate = vi.fn();
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const tree = () =>
    createElement(QueryClientProvider, { client }, createElement(AppShell, { persona: "provider" }));
  const result = render(tree());
  return {
    /** Swap the routed page and re-render the same shell (simulates navigation). */
    rerender: (next: (() => ReactNode) | null) => {
      routed.page = next;
      result.rerender(tree());
    },
  };
}

const renderPatientWorkspace = () =>
  createElement(PatientWorkspace, {
    record: workspaceRecord,
    medications: workspaceMedications,
    runtime: workspaceRuntime,
  });

const dialogs = () => screen.queryAllByRole("dialog");
/** The sidebar's Search button: the one that advertises the ⌘K shortcut. */
const searchButton = () => {
  const button = screen.getByText("⌘K").closest("button");
  if (!button) throw new Error("sidebar Search button not found");
  return button;
};

async function pressCmdK(user: ReturnType<typeof userEvent.setup>, modifier = "Control") {
  await user.keyboard(`{${modifier}>}k{/${modifier}}`);
}

afterEach(() => {
  routed.page = null;
  routed.pathname = "/provider/schedule";
});

describe("Cmd/Ctrl+K opens exactly one command palette", () => {
  it.each(["Control", "Meta"])(
    "%s+K on an ordinary provider page opens only the persona palette the sidebar builds",
    async (modifier) => {
      const user = userEvent.setup();
      renderShell(() => createElement("p", null, "Schedule page"));

      await pressCmdK(user, modifier);

      await waitFor(() => expect(dialogs()).toHaveLength(1));
      const palette = screen.getByRole("dialog", { name: "Command palette" });
      expect(within(palette).getByRole("option", { name: "My Patients" })).toBeInTheDocument();
      expect(within(palette).getByRole("group", { name: "Personas" })).toBeInTheDocument();
      // The old hard-coded admin palette is gone from non-admin shells.
      expect(within(palette).queryByRole("option", { name: /^Staff/ })).not.toBeInTheDocument();
    },
  );

  it("the sidebar Search button (⌘K hint) opens that same single palette", async () => {
    const user = userEvent.setup();
    renderShell(null);

    expect(searchButton()).toHaveTextContent(/Search/);
    await user.click(searchButton());

    await waitFor(() => expect(dialogs()).toHaveLength(1));
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();

    // A second Cmd/Ctrl+K closes it rather than stacking another palette.
    await pressCmdK(user);
    await waitFor(() => expect(dialogs()).toHaveLength(0));
  });

  it("selecting a persona-palette entry navigates and closes the palette", async () => {
    const user = userEvent.setup();
    renderShell(null);

    await pressCmdK(user);
    await user.click(await screen.findByRole("option", { name: "My Patients" }));

    expect(routed.navigate).toHaveBeenCalledWith({ to: "/provider/patients" });
    await waitFor(() => expect(dialogs()).toHaveLength(0));
  });

  describe("on the patient workspace", () => {
    it.each(["Control", "Meta"])(
      "%s+K opens only the patient palette",
      async (modifier) => {
        const user = userEvent.setup();
        routed.pathname = `/provider/patients/${workspaceRecord.patient.id}`;
        renderShell(renderPatientWorkspace);
        await screen.findAllByText("Arjun Reddy");

        await pressCmdK(user, modifier);

        await waitFor(() => expect(dialogs()).toHaveLength(1));
        expect(screen.getByRole("dialog", { name: "Patient command palette" })).toBeInTheDocument();
      },
    );

    it("Cmd/Ctrl+K from inside the patient palette closes it instead of opening another", async () => {
      const user = userEvent.setup();
      routed.pathname = `/provider/patients/${workspaceRecord.patient.id}`;
      renderShell(renderPatientWorkspace);
      await screen.findAllByText("Arjun Reddy");

      await pressCmdK(user);
      const input = await screen.findByPlaceholderText(/Arjun Reddy's record/);
      expect(input).toHaveFocus();
      await pressCmdK(user);

      await waitFor(() => expect(dialogs()).toHaveLength(0));
    });

    it("the sidebar Search button opens the patient palette, the one ⌘K opens", async () => {
      const user = userEvent.setup();
      routed.pathname = `/provider/patients/${workspaceRecord.patient.id}`;
      renderShell(renderPatientWorkspace);
      await screen.findAllByText("Arjun Reddy");

      await user.click(searchButton());

      await waitFor(() => expect(dialogs()).toHaveLength(1));
      expect(screen.getByRole("dialog", { name: "Patient command palette" })).toBeInTheDocument();
    });

    it("hands Cmd/Ctrl+K back to the persona palette once the workspace unmounts", async () => {
      const user = userEvent.setup();
      routed.pathname = `/provider/patients/${workspaceRecord.patient.id}`;
      const { rerender } = renderShell(renderPatientWorkspace);
      await screen.findAllByText("Arjun Reddy");

      routed.pathname = "/provider/patients";
      rerender(() => createElement("p", null, "Patient list"));
      await screen.findByText("Patient list");

      await pressCmdK(user);
      await waitFor(() => expect(dialogs()).toHaveLength(1));
      expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
    });
  });
});

describe("Cmd/Ctrl+K has a single binding in the app", () => {
  const appDir = resolve(import.meta.dirname, "../..");
  const sources = (dir: string): string[] =>
    readdirSync(dir).flatMap((name) => {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) return sources(full);
      return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [full] : [];
    });
  const bindsCmdK = (source: string) =>
    /addEventListener\(\s*["']keydown["']/.test(source) &&
    /(metaKey|ctrlKey)[\s\S]{0,120}["'][kK]["']/.test(source);

  it("only CommandPaletteProvider listens for it", () => {
    const binders = sources(appDir)
      .filter((file) => bindsCmdK(readFileSync(file, "utf8")))
      .map((file) => relative(appDir, file).replaceAll("\\", "/"))
      // Vendored kloq has its own ⌘K; ScheduleCalendar, its only door, switches it off (next test).
      .filter((rel) => !rel.startsWith("components/kloq/"));

    expect(binders).toEqual(["components/command-palette/CommandPaletteProvider.tsx"]);
  });

  it("the kloq calendar never binds it: ScheduleCalendar turns kloq's command palette off", () => {
    const wrapper = readFileSync(join(appDir, "components/schedule/ScheduleCalendar.tsx"), "utf8");
    expect(wrapper).toMatch(/<Kloq\b[\s\S]*?commandPalette=\{false\}/);
  });
});
