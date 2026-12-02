// ABOUTME: End-to-end tests verifying the feedspec.org site renders correctly.
// ABOUTME: Checks homepage content, OPE landing page, and spec page structure.

import { test, expect } from "@playwright/test";

test.describe("Homepage", () => {
  test("renders hero headline", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.locator("h1", { hasText: "Open specifications for the feed ecosystem" })
    ).toBeVisible();
  });

  test("shows OPE spec card with link", async ({ page }) => {
    await page.goto("/");
    const card = page.locator("a", {
      hasText: "Open Portable Entitlement",
    });
    await expect(card).toBeVisible();
    await expect(card).toHaveAttribute("href", /\/ope\//);
  });

  test("shows principles section", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.locator("text=Extend, don't replace")
    ).toBeVisible();
    await expect(
      page.locator("text=Graceful degradation")
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Built on standards" })
    ).toBeVisible();
  });

  test("nav has feedspec.org link and GitHub button", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("nav a", { hasText: "feedspec.org" })).toBeVisible();
    await expect(page.locator("nav a", { hasText: "GitHub" })).toBeVisible();
  });
});

test.describe("OPE Landing Page", () => {
  test("renders hero with title", async ({ page }) => {
    await page.goto("/ope/");
    await expect(
      page.locator("h1", { hasText: "Your access, in every app" })
    ).toBeVisible();
    await expect(page.locator("text=Specification v0.2").first()).toBeVisible();
  });

  test("has link to spec", async ({ page }) => {
    await page.goto("/ope/");
    const specLink = page.getByRole("link", { name: "Read the v0.2 Spec" }).first();
    await expect(specLink).toBeVisible();
    await expect(specLink).toHaveAttribute("href", /\/ope\/spec\/$/);
  });

  test("shows all five principles", async ({ page }) => {
    await page.goto("/ope/");
    await expect(page.locator("text=Entitlement, not payments")).toBeVisible();
    await expect(page.locator("text=Truly portable")).toBeVisible();
    await expect(page.locator("text=Works with any feed")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Built on OAuth" })).toBeVisible();
    await expect(page.locator("text=Publisher-controlled")).toBeVisible();
  });

  test("tells four stories, each a working carousel", async ({ page }) => {
    await page.goto("/ope/");
    const tabs = page.locator("#story-tabs").getByRole("tab");
    await expect(tabs).toHaveCount(4);
    for (const id of ["alice", "priya", "bob", "school"]) {
      await page.locator(`#tab-${id}`).click();
      const deck = page.locator(`#story-${id}`);
      await expect(deck).toBeVisible();
      const cards = deck.locator(".deck-card");
      const dots = deck.locator(".deck-dot");
      expect(await dots.count()).toBe(await cards.count());
    }
  });

  test("uses v0.2 vocabulary, not v0.1", async ({ page }) => {
    await page.goto("/ope/");
    const body = page.locator("body");
    await expect(body).toContainText("oauth-protected-resource");
    for (const stale of ["/.well-known/ope", "grant token", "PASETO", "Macaroon", "Brokers"]) {
      await expect(body).not.toContainText(stale);
    }
  });
});

test.describe("Entitlement Builder", () => {
  const output = (page) => page.getByRole("region", { name: "Entitlement claim JSON" }).locator("pre");

  test("offers the 14 named aliases and v0.2 types", async ({ page }) => {
    await page.goto("/ope/");
    const builder = page.locator("#entitlement-builder");
    await builder.getByRole("tab", { name: "All 14 Presets" }).click();
    await expect(builder.getByRole("button", { name: /^Load .* preset$/ })).toHaveCount(14);
    await builder.getByRole("tab", { name: "Builder" }).click();
    for (const t of ["access", "limit", "status"]) {
      await expect(builder.getByRole("button", { name: t, exact: true })).toBeVisible();
    }
    await expect(builder).not.toContainText("signal");
  });

  test("emits an entitlement claim with coverage", async ({ page }) => {
    await page.goto("/ope/");
    const json = JSON.parse(await output(page).innerText());
    expect(json).toEqual({
      entitlement: { type: "access", coverage: "collection", duration: "recurring", source: "direct" },
    });
  });

  test("rentals carry a rental_expires_at timestamp", async ({ page }) => {
    await page.goto("/ope/");
    await page.locator("#entitlement-builder").getByRole("button", { name: "Rental", exact: true }).click();
    const { entitlement } = JSON.parse(await output(page).innerText());
    expect(entitlement.duration).toBe("rental");
    const now = Math.floor(Date.now() / 1000);
    expect(entitlement.rental_expires_at).toBeGreaterThan(now + 71 * 3600);
    expect(entitlement.rental_expires_at).toBeLessThan(now + 73 * 3600);
  });

  test("metered limits use an ISO 8601 period", async ({ page }) => {
    await page.goto("/ope/");
    await page.locator("#entitlement-builder").getByRole("button", { name: "Metered", exact: true }).click();
    const { entitlement } = JSON.parse(await output(page).innerText());
    expect(entitlement).toMatchObject({ type: "limit", kind: "metered", quota: 5, period: "P1M" });
  });
});

test.describe("Namespaces", () => {
  test("ns/0.2 documents the v0.2 elements", async ({ page }) => {
    await page.goto("/ope/ns/0.2/");
    await expect(page.locator("h1")).toHaveText("OPE Namespace 0.2");
    const body = page.locator("body");
    await expect(body).toContainText('xmlns:ope="https://feedspec.org/ope/ns/0.2"');
    for (const el of ["ope:offer", "ope:asset", "ope:payment", "ope:terms"]) {
      await expect(body).toContainText(el);
    }
  });

  test("ns/1.0 is marked withdrawn and points to 0.2", async ({ page }) => {
    await page.goto("/ope/ns/1.0/");
    const notice = page.getByRole("note");
    await expect(notice).toContainText("Withdrawn in v0.2");
    await expect(notice.getByRole("link")).toHaveAttribute("href", /\/ope\/ns\/0\.2\//);
  });
});

test.describe("Spec Page", () => {
  test("renders spec content from markdown", async ({ page }) => {
    await page.goto("/ope/spec/");
    await expect(
      page.locator("h1", { hasText: "Open Portable Entitlement" })
    ).toBeVisible();
  });

  test("has sidebar navigation", async ({ page }) => {
    await page.goto("/ope/spec/");
    // Sidebar should have nav links on desktop
    const sidebar = page.locator("#sidebar");
    await expect(sidebar).toBeAttached();
    // Should have section links
    const navLinks = sidebar.locator(".nav-link");
    const count = await navLinks.count();
    expect(count).toBeGreaterThan(10);
  });

  test("headings have anchor IDs", async ({ page }) => {
    await page.goto("/ope/spec/");
    const h2WithId = page.locator("article h2[id]");
    const count = await h2WithId.count();
    expect(count).toBeGreaterThan(5);
  });

  test("code blocks are present", async ({ page }) => {
    await page.goto("/ope/spec/");
    const codeBlocks = page.locator("article pre");
    const count = await codeBlocks.count();
    expect(count).toBeGreaterThan(3);
  });
});

test.describe("Spec Versions", () => {
  test("/ope/spec/ is the current v0.2", async ({ page }) => {
    await page.goto("/ope/spec/");
    await expect(page.locator("article")).toContainText("Specification v0.2");
    const notice = page.getByRole("note");
    await expect(notice).toContainText("Current version");
    await expect(notice).toContainText("adopted on December 2, 2026");
    await expect(notice).not.toContainText(/comment/i);
  });

  test("/ope/spec/0.2/ serves the same current version", async ({ page }) => {
    await page.goto("/ope/spec/0.2/");
    await expect(page.locator("article")).toContainText("Specification v0.2");
    await expect(page.getByRole("note")).toContainText("Current version");
  });

  test("/ope/spec/0.1/ is marked superseded and points to v0.2", async ({ page }) => {
    await page.goto("/ope/spec/0.1/");
    const notice = page.getByRole("note");
    await expect(notice).toContainText("Superseded");
    await expect(notice).toContainText("superseded by v0.2 on December 2, 2026");
    await notice.getByRole("link", { name: "v0.2" }).click();
    await expect(page).toHaveURL(/\/ope\/spec\/$/);
  });

  test("v0.2 Part headings appear as sidebar group labels", async ({ page }) => {
    await page.goto("/ope/spec/0.2/");
    const parts = page.locator("#sidebar .nav-part");
    await expect(parts).toHaveCount(3);
    await expect(parts.first()).toHaveText("Part I: Core");
  });

  test("key/value tables have no empty header row", async ({ page }) => {
    await page.goto("/ope/spec/0.2/");
    await expect(page.locator("article thead th:empty")).toHaveCount(0);
  });

  test("v0.1 keeps its permanent URL, sidebar, and anchors", async ({ page }) => {
    await page.goto("/ope/spec/0.1/");
    await expect(page.locator("article")).toContainText("Draft Specification v0.1");
    await expect(page.locator("#sidebar .nav-link").first()).toBeAttached();
    await expect(page.locator('article h2[id="8-grant-tokens"]')).toBeAttached();
  });

  test("toolbars link to the other version", async ({ page }) => {
    await page.goto("/ope/spec/");
    await expect(page.getByRole("link", { name: "v0.1 (superseded)" })).toHaveAttribute("href", /\/ope\/spec\/0\.1\/$/);
    await page.goto("/ope/spec/0.1/");
    await expect(page.getByRole("link", { name: "v0.2 (current)" })).toHaveAttribute("href", /\/ope\/spec\/0\.2\/$/);
  });

  test("markdown is served for every version", async ({ request }) => {
    const current = await request.get("/ope/spec.md");
    expect(await current.text()).toContain("**Specification v0.2**");
    const v01 = await request.get("/ope/spec/0.1.md");
    const v01text = await v01.text();
    expect(v01text).toContain("Draft Specification v0.1");
    expect(v01text.startsWith("> **Superseded.**")).toBe(true);
    const v02 = await request.get("/ope/spec/0.2.md");
    expect(await v02.text()).toContain("**Specification v0.2**");
  });
});

test.describe("Demo walkthrough", () => {
  test("shows the reading paths and the space app with their screenshots", async ({ page }) => {
    const broken = [];
    page.on("response", (r) => { if (r.url().includes("/ope/demo/img/") && r.status() !== 200) broken.push(r.url()); });
    await page.goto("/ope/demo/");
    await expect(page.locator("h1")).toContainText("Subscribe once");
    await expect(page.locator("#on-blog")).toBeVisible();
    await expect(page.locator("#in-app")).toBeVisible();
    await expect(page.locator("#many-users")).toBeVisible();
    await expect(page.locator("a[href$='/space-app/']").first()).toBeVisible();
    const images = page.locator("main img, img[src*='/ope/demo/img/']");
    expect(await images.count()).toBe(12);
    for (const img of await images.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el) => el.complete && el.naturalWidth > 0)).toBe(true);
    }
    expect(broken).toEqual([]);
  });

  test("is linked from the OPE page and the v0.2 spec", async ({ page }) => {
    await page.goto("/ope/");
    await expect(page.locator("a[href$='/ope/demo/']").first()).toBeVisible();
    await page.goto("/ope/spec/0.2/");
    await expect(page.locator("a[href$='/ope/demo/']").first()).toBeVisible();
  });
});
