import { test, expect, type Page } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import groups from "../src/layers/groups.json" with { type: "json" };
async function choose(p: Page, name: string) {
  await p.getByTitle("Map layers").click();
  await p.locator(".themes").getByRole("button", { name, exact: true }).click();
}
async function year(p: Page, n: number) {
  await p
    .getByLabel("Show " + n, { exact: true })
    .evaluate((e: HTMLElement) => e.click());
}
async function scan(p: Page) {
  const result = await new AxeBuilder({ page: p })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
    .analyze();
  expect(
    result.violations.map((r) => [r.id, r.nodes.map((n) => n.target)]),
  ).toEqual([]);
}
test("layer families and all measurement selectors load real data", async ({
  page,
}) => {
  test.setTimeout(180000);
  await page.goto("/");
  const checked = new Set<string>();
  for (const name of [
    "Population",
    "Economy",
    "Trade",
    "Infrastructure",
    "Technology",
    "Environment",
    "Energy",
    "Agriculture",
    "Cities",
  ]) {
    await choose(page, name);
    const select = page.getByLabel("Layer metric");
    await expect(page.locator("canvas.political")).toBeVisible();
    const choices = await select
      .locator("option")
      .evaluateAll((options) =>
        options.map((e) => (e as HTMLOptionElement).value),
      );
    for (const id of choices) {
      if (checked.has(id)) continue;
      if ((await select.inputValue()) !== id)
        await select.selectOption(id, { timeout: 7000 });
      await expect(select).toHaveValue(id);
      if (["markets","ancientRoads","waterways"].includes(id)) {await expect(page.locator(".mapKey strong")).toContainText("No coverage"); await year(page,id==="markets"?1200:117)}
      await expect(page.locator(".mapKey strong")).not.toContainText(
        "No coverage",
      );
      await expect(page.locator("canvas.political")).toBeVisible();
      await expect(page.locator(".mapKey a").first()).toHaveAttribute(
        "href",
        /^https:/,
      );
      if (id === "plants") {
        await expect(page.locator(".mapKey")).toContainText("US reports only");
        await page.getByText("View US plants →").click();
        await page.getByTitle("Reset world view").click();
      }
      if (["markets","ancientRoads","waterways"].includes(id)) await page.getByRole("button",{name:"Present",exact:true}).click();
      checked.add(id);
    }
  }
  expect([...checked].sort()).toEqual(
    Object.keys(groups)
      .filter((k) => k !== "events")
      .sort(),
  );
  await expect(page.locator(".marker").first()).toBeVisible();
  await choose(page, "Political");
  await expect(page.locator(".reference")).toContainText("5.1.1");
});
test("events and political gaps, playback, controls and evidence", async ({
  page,
}) => {
  await page.goto("/");
  await choose(page, "Events");
  await expect(page.locator(".mapKey")).toContainText("No coverage");
  await page.locator(".jumps").getByText("1324").click();
  await expect(page.locator(".mapKey")).toContainText("1324 CE");
  await page.getByTitle("Browse layer features").press("Enter");
  await page.locator(".featureRow").press("Enter");
  await expect(page.locator(".reading")).toContainText("Approximate city");
  await expect(
    page.locator(".reading").getByRole("link", { name: "Read profile →" }),
  ).toHaveAttribute("href", "#/profile/mali");
  await page.keyboard.press("Escape");
  await page.getByLabel("Playback speed").selectOption("4");
  await page.getByTitle("Play snapshots").click();
  await expect(page.locator(".mapKey")).toContainText("1453 CE");
  await page.getByTitle("Pause").click();
  await choose(page, "Infrastructure");
  await expect(page.locator(".mapKey")).toContainText("No coverage");
  await expect(page.locator(".political")).toHaveCount(0);
  await page.locator(".jumps button").click();
  await expect(page.locator(".mapKey")).toContainText("10029");
});
test("modern area hit, hover, opacity and series navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await choose(page, "Population");
  await expect(page.locator(".mapKey")).toContainText("212 units");
  const box = (await page.locator(".viewport").boundingBox())!;
  const x = box.width / 2 + (78 * box.width * 1.09) / 360,
    y = box.y + box.height / 2 - (22 * box.width * 1.09) / 1.7 / 180;
  await page.mouse.move(x, y);
  await expect(page.locator(".featureTip")).toContainText("India");
  await page.mouse.click(x, y);
  await expect(page.locator(".featurePanel")).toContainText("people");
  await expect(page.locator(".featurePanel .plot")).toBeVisible();
  await page.getByText("Explore series →").click();
  await page.getByText("Map this indicator →").click();
  await page.locator(".mapKey summary").click();
  await page.getByLabel("Layer opacity").press("ArrowLeft");
  await expect(page.getByLabel("Layer opacity")).toHaveValue("82");
  await scan(page);
});
test("aborted and corrupt loads, BCE reconstruction and no silent fallback", async ({
  page,
}) => {
  await page.goto("/");
  await page.route(
    "**/layers/roads-*.bin",
    (r) => r.fulfill({ body: "corrupt" }),
    { times: 1 },
  );
  await choose(page, "Infrastructure");
  await page.getByText("Layer unavailable · Retry").click();
  await expect(page.locator(".mapKey")).toContainText("10029");
  await page.route(
    "**/series/*.bin",
    async (r) => {
      await new Promise((done) => setTimeout(done, 600));
      await r.continue();
    },
    { times: 1 },
  );
  await choose(page, "Economy");
  await choose(page, "Population");
  await page.getByLabel("Layer metric").selectOption("density");
  await year(page, -1000);
  await expect(page.locator(".mapKey")).toContainText("1000 BCE");
  await year(page, 2019);
  await year(page, 1500);
  await year(page, 500);
  await expect(page.locator(".mapKey")).toContainText("500 CE");
  await expect(page.locator(".mapKey")).toContainText("Reconstructed");
  await choose(page, "Economy");
  await expect(page.locator(".mapKey")).toContainText("No coverage");
  await expect(page.locator(".political")).toHaveCount(0);
});
test.describe("touch layer index", () => {
  test.use({ hasTouch: true, reducedMotion: "reduce" });
  for (const width of [360, 820])
    test("inspect, collapse and close at " + width, async ({ page }) => {
      await page.setViewportSize({ width, height: width === 360 ? 800 : 1024 });
      await page.goto("/");
      await choose(page, "Trade");
      await page.getByLabel("Layer metric").selectOption("ports");
      await expect(page.locator(".mapKey")).toContainText("1081");
      await page.getByTitle("Browse layer features").tap();
      await page.locator(".featureRow").first().tap();
      const rect = (await page.locator(".featurePanel").boundingBox())!;
      expect(rect.x).toBeGreaterThanOrEqual(0);
      expect(rect.x + rect.width).toBeLessThanOrEqual(width);
      await page.getByTitle("Collapse layer information").tap();
      await expect(page.locator(".reading")).toHaveCount(0);
      await page.getByTitle("Expand layer information").tap();
      await expect(page.locator(".reading")).toContainText("Port");
      await page.getByTitle("Close layer information").tap();
      await scan(page);
    });
});
test("point cluster and city evidence remain independent from area coverage", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await choose(page, "Trade");
  await page.getByLabel("Layer metric").selectOption("ports");
  const canvas = page.locator(".political");
  await expect(canvas).toBeVisible();
  const [x, y] = await canvas.evaluate((el: HTMLCanvasElement) => {
    const ctx = el.getContext("2d")!,
      r = el.getBoundingClientRect();
    const pixels = ctx.getImageData(0, 0, el.width, el.height).data;
    for (let y = 130; y < el.height - 210; y++)
      for (let x = 120; x < el.width - 80; x++) {
        const i = (y * el.width + x) * 4;
        if (
          pixels[i] === 41 &&
          pixels[i + 1] === 75 &&
          pixels[i + 2] === 70 &&
          pixels[i + 3] === 255
        )
          return [r.left + x, r.top + y + 9];
      }
    throw Error("No cluster rendered");
  });
  await page.mouse.click(x, y);
  await expect(page.locator(".featureHead")).toContainText("Nearby features");
  await page.getByTitle("Close layer information").click();
  await choose(page, "Cities");
  await year(page, 1200);
  await expect(page.locator(".mapKey")).toContainText("No urban series");
  await expect(page.locator(".marker").first()).toBeVisible();
  await expect(page.locator("canvas.political")).toHaveCount(0);
});
