import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@/composables/useGetToken", () => ({
  useGetToken: vi.fn(() => Promise.resolve("token")),
}));
vi.mock("@/mixins/request/request_composable", () => ({
  useHandleXhrError: vi.fn(),
}));

import { actions } from "./workspaceLogoModule";

const ORG_ID = "N:organization:abc";

const context = () => ({
  commit: vi.fn(),
  state: { logosByOrgId: {} },
  rootState: { config: { api2Url: "https://api2.test" } },
});

describe("fetchLogo", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("caches a logo", async () => {
    const logo = { url: "https://cdn.test/logo.png", urls: {} };
    fetch.mockResolvedValue({ ok: true, status: 200, json: () => Promise.resolve(logo) });
    const ctx = context();

    await expect(actions.fetchLogo(ctx, { orgId: ORG_ID })).resolves.toEqual(logo);
    expect(ctx.commit).toHaveBeenCalledWith("SET_LOGO", { orgId: ORG_ID, logo });
  });

  it("caches a 404 as no logo", async () => {
    fetch.mockResolvedValue({ ok: false, status: 404 });
    const ctx = context();

    await expect(actions.fetchLogo(ctx, { orgId: ORG_ID })).resolves.toBeNull();
    expect(ctx.commit).toHaveBeenCalledWith("SET_LOGO", { orgId: ORG_ID, logo: null });
  });

  it("does not cache a server error, so the next fetch retries", async () => {
    fetch.mockResolvedValue({ ok: false, status: 500, statusText: "Server Error" });
    const ctx = context();

    await expect(actions.fetchLogo(ctx, { orgId: ORG_ID })).resolves.toBeNull();
    expect(ctx.commit).not.toHaveBeenCalled();
  });

  it("does not cache a network failure", async () => {
    fetch.mockRejectedValue(new TypeError("Failed to fetch"));
    const ctx = context();

    await expect(actions.fetchLogo(ctx, { orgId: ORG_ID })).resolves.toBeNull();
    expect(ctx.commit).not.toHaveBeenCalled();
  });
});
