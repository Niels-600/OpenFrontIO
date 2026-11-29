import { describe, expect, it, vi } from "vitest";

import {
  apiMockFactory,
  authMockFactory,
  flushAsync,
  utilsMockFactory,
} from "./ClanModalTestUtils";

vi.mock("../../../src/client/Api", () => apiMockFactory());
vi.mock("../../../src/client/Auth", () => authMockFactory());
vi.mock("../../../src/client/Utils", () => utilsMockFactory());
vi.mock("../../../src/client/ClanApi", () => ({
  fetchClanDonations: vi.fn(async () => ({
    results: [],
    total: 0,
    page: 1,
    limit: 10,
  })),
  fetchClanDonationLeaderboard: vi.fn(async () => ({
    results: [],
    total: 0,
    page: 1,
    limit: 10,
  })),
  fetchClanFundTransfers: vi.fn(async () => ({ error: "unavailable" })),
}));

import { ClanDonationsView } from "../../../src/client/components/clan/ClanDonationsView";

describe("ClanDonationsView donate button", () => {
  it("fires a bubbling donate event when clicked", async () => {
    if (!customElements.get("clan-donations-view")) {
      customElements.define("clan-donations-view", ClanDonationsView);
    }
    const el = document.createElement(
      "clan-donations-view",
    ) as ClanDonationsView;
    el.clanTag = "TST";
    document.body.appendChild(el);
    await flushAsync(el);

    const onDonate = vi.fn();
    document.body.addEventListener("donate", onDonate);

    const button = Array.from(el.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("clan_modal.donate"),
    );
    expect(button).toBeDefined();
    button!.click();

    expect(onDonate).toHaveBeenCalledTimes(1);
    document.body.removeEventListener("donate", onDonate);
    el.remove();
  });
});
