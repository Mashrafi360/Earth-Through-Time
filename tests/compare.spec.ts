import { test, expect } from "@playwright/test";
import { AxeBuilder } from "@axe-core/playwright";
import { camera, difference, yearOf } from "../src/compare/model.ts";
test("civil dates, safe cameras, differences and absent observations", () => {
  expect(yearOf("0", 1914)).toBe(1914);
  expect(yearOf("-10", 1914)).toBe(-10);
  expect(camera("45,99,999").zoom).toBe(6);
  expect(difference(undefined, 0)).toBeUndefined();
  expect(difference(0, 2)).toEqual({ delta: 2, percent: undefined });
  expect(difference(-5, 3)?.percent).toBeUndefined();
  expect(difference(20, 30)?.percent).toBe(50);
});
test("map cameras, independent dates, swap, missing data, layers and state", async ({
  page: p,
}) => {
  await p.goto("/");
  await p.getByRole("link", { name: "Compare", exact: true }).click();
  await expect(p.locator(".cpPane canvas")).toHaveCount(2);
  const positions = () =>
    p
      .locator(".cpRelief")
      .evaluateAll((els) => els.map((el) => el.getAttribute("style")));
  const prior = await positions();
  await p.getByTitle("Left zoom in").click();
  await p.locator(".cpWindow").first().press("ArrowRight");
  const linked = await positions();
  expect(linked[0]).toEqual(linked[1]);
  expect(linked).not.toEqual(prior);
  await p.getByText("Linked", { exact: true }).click();
  await p.getByTitle("Right zoom out").click();
  expect((await positions())[0]).not.toBe((await positions())[1]);
  const left = p.getByLabel("Left year");
  await left.fill("0");
  await left.press("Enter");
  await expect(p.getByText(/Enter a valid year/)).toBeVisible();
  await left.fill("100 BCE");
  await left.press("Enter");
  await expect(p.locator(".cpStamp").first()).toContainText(
    "No political record",
  );
  await left.fill("1915");
  await left.press("Enter");
  await expect(p.locator(".cpStamp").first()).toContainText("1914");
  await p.getByTitle("Swap sides").click();
  await p.reload();
  await expect(p.getByLabel("Right year")).toHaveValue("1915 CE");
  await p.getByLabel("Comparison layer").selectOption("SP.POP.TOTL");
  await expect(p.locator(".cpStamp").first()).toContainText("No observations");
  await p.getByText("Reset", { exact: true }).click();
  await p.getByText("Swipe", { exact: true }).click();
  await p.getByLabel("Map divider").press("ArrowRight");
  await expect(p.getByLabel("Map divider")).toHaveValue("51");
});
test("one fetch for identical maps and rapid changes", async ({ page: p }) => {
  const history: string[] = [];
  p.on("request", (r) => {
    if (r.url().includes("/history/")) history.push(r.url());
  });
  await p.goto("/#/compare?tab=maps&x=1914&y=1914");
  await expect(p.locator(".cpPane canvas")).toHaveCount(2);
  expect(history.length).toBe(1);
  for (const year of [1925, 1960, 1975, 2000])
    await p.evaluate(
      (y) => (location.hash = "/compare?tab=maps&x=" + y + "&y=1914"),
      year,
    );
  await expect(p.locator(".cpStamp").first()).toContainText("2000");
  await expect(p.locator(".cpStamp").last()).toContainText("1914");
});
test("metric alignment, missing and incompatible data", async ({ page: p }) => {
  await p.goto("/#/compare?tab=stats&a=IND&b=IND&x=2019&y=2019");
  await expect(p.locator(".cpDelta")).toContainText("0 people");
  await p.getByLabel("Right year").fill("1800");
  await p.getByLabel("Right year").press("Enter");
  await expect(p.locator(".cpDelta")).toContainText("missing");
  await p.getByLabel("Compare indicator").selectOption("NY.GDP.MKTP.CD");
  await expect(p.locator(".cpDelta")).toContainText("Separate observations");
});
test("illustrated comparisons and fallback", async ({ page: p }) => {
  await p.goto("/#/compare?tab=photos");
  await p.getByLabel("Image divider").press("ArrowRight");
  await expect(p.getByLabel("Image divider")).toHaveValue("51");
  await p.getByLabel("Image pair").selectOption("london");
  await expect(p.locator(".cpPhoto img")).toHaveCount(2);
  await expect(p.getByLabel("Image divider")).toHaveCount(0);
  await expect(p.locator(".cpCaptions")).toContainText("Fuzzypiggy");
  await p.route("**/pairs/aral-sea1.webp", (r) => r.abort());
  await p.getByLabel("Image pair").selectOption("aral-sea");
  await expect(p.locator(".cpPhoto").last()).toContainText("Image unavailable");
});
test("societies, transformations, place history and imperial playback", async ({
  page: p,
}) => {
  await p.goto("/#/compare?tab=societies");
  await p.getByLabel("First society", { exact: true }).selectOption("mali");
  await expect(p.locator(".cpTwo h2").first()).toHaveText("Mali Empire");
  await p.getByText(/One city, many names/).click();
  await expect(p.locator(".cpHistory h2").last()).toHaveText("Byzantium");
  await p.getByText("1914 CE", { exact: true }).click();
  await expect(p.locator(".cpHistory")).toContainText("Ottoman Empire");
  await p.locator(".pageTabs").getByText("Empires").click();
  await p.locator(".cpRail").getByText("1886",{exact:true}).click();
  await p.getByTitle("Play empire").click();
  await expect(p.getByTitle("Play empire")).toBeVisible({ timeout: 8500 });
  await expect(p.locator(".cpStamp")).toContainText("1914");
  await p.getByLabel("Empire", { exact: true }).selectOption("mongol");
  await expect(p.locator(".cpEvents")).toBeVisible();
  await expect(p.locator(".cpPane canvas")).toHaveCount(1);
  await expect(p.locator(".cpStamp")).toContainText("1220");
  await p.goBack();
  await expect(p.locator(".cpStamp")).toContainText("1914");
});
for (const width of [360, 820, 1440])
  test(
    "comparison overflow and accessibility " + width,
    async ({ page: p }) => {
      test.setTimeout(90000);
      await p.setViewportSize({ width, height: 844 });
      await p.goto("/#/compare");
      for (const tab of [
        "Maps",
        "Then & now",
        "Indicators",
        "Places",
        "Empires",
        "Societies",
      ]) {
        await p.locator(".pageTabs").getByText(tab, { exact: true }).click();
        await p.waitForTimeout(420);
        expect(
          await p
            .locator(".compare.reader")
            .evaluate((e) => e.scrollWidth - e.clientWidth),
          tab,
        ).toBeLessThan(2);
        if (width === 820 || tab === "Maps") {
          const r = await new AxeBuilder({ page: p })
            .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
            .analyze();
          expect(
            r.violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
            tab,
          ).toEqual([]);
        }
      }
    },
  );
test("territory selection survives sharing, then clears on date change", async ({
  page,
}) => {
  await page.goto("/#/compare?tab=maps");
  const list = page.getByLabel("Left territory");
  await list.selectOption("640");
  await expect(page).toHaveURL(/left=640/);
  await page.reload();
  await expect(list).toHaveValue("640");
  await page.getByLabel("Left year").fill("1925");
  await page.getByLabel("Left year").press("Enter");
  await expect(list).toHaveValue("");
});
test("all twenty-five pairs decode on narrow screens with dated credits and a city link", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#/compare?tab=photos");
  const list = page.getByLabel("Image pair");
  await expect(list.locator("option")).toHaveCount(25);
  for (const id of await list
    .locator("option")
    .evaluateAll((nodes) => nodes.map((o) => (o as HTMLOptionElement).value))) {
    await list.selectOption(id);
    await expect(page.locator(".cpPhoto img").last()).toHaveAttribute(
      "src",
      "/pairs/" + id + "1.webp",
    );
    await page
      .locator(".cpPhoto img")
      .evaluateAll((nodes) =>
        Promise.all(nodes.map((el) => (el as HTMLImageElement).decode())),
      );
    await expect(page.locator(".cpCaptions a")).toHaveCount(4);
    expect(
      await page
        .locator(".compare.reader")
        .evaluate((e) => e.scrollWidth - e.clientWidth),
      id,
    ).toBeLessThan(2);
  }
  await list.selectOption("new-york");
  await expect(page.locator(".cpCaptions")).toContainText("MTA Archive");
  await expect(page.locator(".cpCaptions")).toContainText("Mholanzi");
  await page.getByText("Follow this place →").click();
  await expect(page).toHaveURL(/place=new-york/);
  await expect(page.locator(".cpHistory")).toContainText("New York");
});
