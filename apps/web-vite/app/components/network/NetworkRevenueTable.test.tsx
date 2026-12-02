import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vite-plus/test";
import type { NetworkRevenueResponse } from "@khanect/data-layer";
import { NetworkRevenueTable } from "./NetworkRevenueTable";

const data: NetworkRevenueResponse = {
  hospitals: [
    {
      hospital_id: "h1",
      hospital_name: "Banjara Hills",
      total_revenue_paisa: 500000,
      invoice_count: 10,
      avg_invoice_value_paisa: 50000,
    },
    {
      hospital_id: "h2",
      hospital_name: "Gachibowli",
      total_revenue_paisa: 900000,
      invoice_count: 4,
      avg_invoice_value_paisa: 225000,
    },
    {
      hospital_id: "h3",
      hospital_name: "Ameerpet",
      total_revenue_paisa: 100000,
      invoice_count: 30,
      avg_invoice_value_paisa: 3333,
    },
  ],
  network_total_revenue_paisa: 1500000,
  network_total_invoices: 44,
};

function hospitalOrder() {
  const rows = within(screen.getByRole("table")).getAllByRole("row").slice(1);
  return rows.map((row) => within(row).getAllByRole("cell")[0].textContent);
}

function header(name: string) {
  return screen.getByRole("columnheader", { name: new RegExp(`^${name}`) });
}

describe("NetworkRevenueTable", () => {
  it("renders the hospitals in a coss card table inside a card frame", () => {
    const { container } = render(<NetworkRevenueTable data={data} />);

    const tableContainer = container.querySelector('[data-slot="table-container"]');
    expect(tableContainer).toHaveAttribute("data-variant", "card");
    expect(tableContainer?.closest('[data-slot="card-frame"]')).not.toBeNull();
    expect(screen.getByText("₹15,000.00 total")).toHaveAttribute("data-slot", "badge");
  });

  it("sorts by revenue, highest first, by default", () => {
    render(<NetworkRevenueTable data={data} />);

    expect(hospitalOrder()).toEqual(["Gachibowli", "Banjara Hills", "Ameerpet"]);
    expect(header("Revenue")).toHaveAttribute("aria-sort", "descending");
  });

  it("sorts from the column headers with the keyboard and the mouse", async () => {
    const user = userEvent.setup({ delay: null });
    render(<NetworkRevenueTable data={data} />);

    within(header("Hospital")).getByRole("button").focus();
    await user.keyboard("{Enter}");
    expect(hospitalOrder()).toEqual(["Ameerpet", "Banjara Hills", "Gachibowli"]);
    expect(header("Hospital")).toHaveAttribute("aria-sort", "ascending");
    expect(header("Revenue")).not.toHaveAttribute("aria-sort");

    await user.click(within(header("Invoices")).getByRole("button"));
    expect(hospitalOrder()).toEqual(["Ameerpet", "Banjara Hills", "Gachibowli"]);
    expect(header("Invoices")).toHaveAttribute("aria-sort", "descending");

    await user.click(within(header("Invoices")).getByRole("button"));
    expect(hospitalOrder()).toEqual(["Gachibowli", "Banjara Hills", "Ameerpet"]);
    expect(header("Invoices")).toHaveAttribute("aria-sort", "ascending");
  });
});
