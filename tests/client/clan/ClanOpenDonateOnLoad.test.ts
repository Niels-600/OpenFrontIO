import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { ClanInfo } from "../../../src/client/ClanApi";
import {
  apiMockFactory,
  clanApiMockFactory,
  cosmeticsMockFactory,
  utilsMockFactory,
} from "./ClanModalTestUtils";

vi.mock("../../../src/client/Api", () => apiMockFactory());
vi.mock("../../../src/client/ClanApi", () => clanApiMockFactory());
vi.mock("../../../src/client/Cosmetics", () => cosmeticsMockFactory());
vi.mock("../../../src/client/Utils", () => utilsMockFactory());

import { ClanDetailView } from "../../../src/client/components/clan/ClanDetailView";

describe("ClanDetailView openDonateOnLoad", () => {
  const clan: ClanInfo = {
    name: "Test Clan",
    tag: "TST",
    description: "A test clan",
    isOpen: true,
    createdAt: "2024-01-01T00:00:00.000Z",
    memberCount: 3,
  };

  const mount = async (role: string | null, openDonateOnLoad: boolean) => {
    const view = new ClanDetailView();
    view.clanTag = clan.tag;
    view.cachedClan = clan;
    view.cachedDetail = {
      tag: clan.tag,
      members: [],
      membersTotal: 0,
      pendingRequestCount: 0,
    };
    view.myClanRoles = new Map(role ? [[clan.tag, role]] : []) as never;
    view.detailTab = "overview";
    view.openDonateOnLoad = openDonateOnLoad;
    const opened = vi.fn();
    view.addEventListener("donate-opened", opened);
    document.body.appendChild(view);
    for (let i = 0; i < 4; i++) {
      await Promise.resolve();
      await view.updateComplete;
    }
    return { view, opened };
  };
  const donateOpen = (v: ClanDetailView) =>
    (v as unknown as { donateOpen: boolean }).donateOpen;

  beforeEach(() => vi.clearAllMocks());
  afterEach(() => document.body.replaceChildren());

  it("opens the donate dialog for a member and signals it was consumed", async () => {
    const { view, opened } = await mount("member", true);
    expect(donateOpen(view)).toBe(true);
    expect(view.openDonateOnLoad).toBe(false);
    expect(opened).toHaveBeenCalledTimes(1);
  });

  it("does nothing when not requested", async () => {
    const { view, opened } = await mount("member", false);
    expect(donateOpen(view)).toBe(false);
    expect(opened).not.toHaveBeenCalled();
  });

  it("does not open for a non-member", async () => {
    const { view } = await mount(null, true);
    expect(donateOpen(view)).toBe(false);
  });
});
