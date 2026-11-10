import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import type { NetworkOccupancyResponse } from "@khanect/data-layer";
import { NetworkOccupancyChart } from "./NetworkOccupancyChart";

const data: NetworkOccupancyResponse = {
  hospitals: [
    {
      hospital_id: "h1",
      hospital_name: "Banjara Hills",
      total_beds: 200,
      occupied_beds: 170,
      occupancy_rate: 0.85,
      available_beds: 30,
    },
    {
      hospital_id: "h2",
      hospital_name: "Gachibowli",
      total_beds: 100,
      occupied_beds: 40,
      occupancy_rate: 0.4,
      available_beds: 60,
    },
  ],
  network_total_beds: 300,
  network_occupied_beds: 210,
  network_occupancy_rate: 0.7,
};

describe("NetworkOccupancyChart", () => {
  it("shows each hospital's occupancy as a labelled coss meter", () => {
    render(<NetworkOccupancyChart data={data} />);

    const banjara = screen.getByRole("meter", { name: "Banjara Hills" });
    expect(banjara).toHaveAttribute("aria-valuenow", "85");
    expect(screen.getByRole("meter", { name: "Gachibowli" })).toHaveAttribute("aria-valuenow", "40");
    expect(screen.getByText("85%")).toHaveAttribute("data-slot", "meter-value");
    expect(screen.getByText("170/200 beds")).toBeInTheDocument();
  });

  it("puts the network average in a header badge and the totals in a description list", () => {
    render(<NetworkOccupancyChart data={data} />);

    expect(screen.getByText("70.0% avg")).toHaveAttribute("data-slot", "badge");
    const terms = screen.getAllByRole("term").map((term) => term.textContent);
    expect(terms).toEqual(["Network Total", "Occupied", "Available"]);
    expect(screen.getAllByRole("definition").map((value) => value.textContent)).toEqual([
      "300",
      "210",
      "90",
    ]);
  });
});
