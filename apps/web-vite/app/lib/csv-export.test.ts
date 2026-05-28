import { describe, it, expect, vi } from "vite-plus/test";
import { buildCsv, downloadCsv, exportToCsv } from "./csv-export";

describe("csv-export", () => {
  describe("buildCsv", () => {
    it("builds header-only CSV when rows are empty", () => {
      const csv = buildCsv(
        [],
        [
          { key: "name", label: "Name" },
          { key: "age", label: "Age" },
        ],
      );
      expect(csv).toBe("Name,Age");
    });

    it("builds CSV with rows", () => {
      const csv = buildCsv(
        [
          { name: "Alice", age: 30 },
          { name: "Bob", age: 25 },
        ],
        [
          { key: "name", label: "Name" },
          { key: "age", label: "Age" },
        ],
      );
      expect(csv).toBe("Name,Age\nAlice,30\nBob,25");
    });

    it("escapes commas and quotes", () => {
      const csv = buildCsv(
        [{ note: 'Contains, comma and "quotes"' }],
        [{ key: "note", label: "Note" }],
      );
      expect(csv).toBe('Note\n"Contains, comma and ""quotes"""');
    });

    it("handles null and undefined values", () => {
      const csv = buildCsv(
        [
          { name: "Alice", email: null },
          { name: "Bob", email: undefined },
        ],
        [
          { key: "name", label: "Name" },
          { key: "email", label: "Email" },
        ],
      );
      expect(csv).toBe("Name,Email\nAlice,\nBob,");
    });
  });

  describe("downloadCsv", () => {
    it("creates a download link and clicks it", () => {
      const originalCreateElement = document.createElement.bind(document);
      const createElementSpy = vi.spyOn(document, "createElement");
      const appendChildSpy = vi.spyOn(document.body, "appendChild");
      const removeChildSpy = vi.spyOn(document.body, "removeChild");
      const clickSpy = vi.fn();
      const revokeSpy = vi.fn();

      const originalCreateObjectURL = URL.createObjectURL;
      const originalRevokeObjectURL = URL.revokeObjectURL;
      URL.createObjectURL = () => "blob:test";
      URL.revokeObjectURL = revokeSpy;

      createElementSpy.mockImplementation((tagName: string) => {
        const el = originalCreateElement(tagName);
        el.click = clickSpy;
        return el;
      });

      downloadCsv("test.csv", "a,b\n1,2");

      expect(clickSpy).toHaveBeenCalled();
      expect(revokeSpy).toHaveBeenCalledWith("blob:test");

      createElementSpy.mockRestore();
      appendChildSpy.mockRestore();
      removeChildSpy.mockRestore();
      URL.createObjectURL = originalCreateObjectURL;
      URL.revokeObjectURL = originalRevokeObjectURL;
    });
  });

  describe("exportToCsv", () => {
    it("combines buildCsv and downloadCsv", () => {
      const originalCreateElement = document.createElement.bind(document);
      const createElementSpy = vi.spyOn(document, "createElement");
      const clickSpy = vi.fn();
      const revokeSpy = vi.fn();

      const originalCreateObjectURL = URL.createObjectURL;
      const originalRevokeObjectURL = URL.revokeObjectURL;
      URL.createObjectURL = () => "blob:test";
      URL.revokeObjectURL = revokeSpy;

      createElementSpy.mockImplementation((tagName: string) => {
        const el = originalCreateElement(tagName);
        el.click = clickSpy;
        return el;
      });

      exportToCsv("patients.csv", [{ name: "Alice" }], [{ key: "name", label: "Name" }]);

      expect(clickSpy).toHaveBeenCalled();

      createElementSpy.mockRestore();
      URL.createObjectURL = originalCreateObjectURL;
      URL.revokeObjectURL = originalRevokeObjectURL;
    });
  });
});
