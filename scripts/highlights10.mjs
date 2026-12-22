import { chromium } from "@playwright/test";
import assert from "node:assert/strict";

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
});
try {
  for (const [width, height] of [
    [1440, 900],
    [820, 1024],
    [390, 844],
  ]) {
    const page = await browser.newPage({
      viewport: { width, height },
      hasTouch: width < 1000,
      reducedMotion: "reduce",
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    const open = (path) =>
      page.goto(
        (process.env.ATLAS_URL ?? "http://localhost:4190") + "/" + path,
        { waitUntil: "networkidle" },
      );
    const capture = async (name, image) => {
      if (image)
        await page
          .locator(image)
          .first()
          .evaluate((el) => el.decode());
      await page.waitForLoadState("networkidle");
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all(
          Array.from(document.images)
            .filter(
              (i) =>
                i.clientWidth && i.getBoundingClientRect().top < innerHeight,
            )
            .map((i) => i.decode()),
        );
        await new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done(true))),
        );
      });
      await page.screenshot({
        path: "screenshots/phase10/" + width + "-" + name + ".png",
      });
      console.log(width, name);
    };
    await open("");
    if (width === 1440) {
      await page.getByLabel("Show -3000", { exact: true }).click();
      await page
        .locator(".territories")
        .getByText("Indus Valley Civilization", { exact: true })
        .click();
      await page
        .locator("aside")
        .getByText(/Cultural extent/)
        .first()
        .waitFor();
      await capture("selection", "aside img");
      await open("");
    }
    await page.getByRole('link', { name: 'Library', exact: true }).click();
    await page.getByLabel("region", { exact: true }).selectOption("Africa");
    await capture("directory");
    await open("#/archive");
    await page.locator(".plateItem").first().press("Enter");
    await page.locator(".mount img").waitFor();
    await page.keyboard.press("ArrowRight");
    await page
      .locator(".exhibit h2")
      .filter({ hasText: "Mansa Musa" })
      .waitFor();
    await capture("viewer", ".mount img");
    await page.keyboard.press("Escape");
    await open("#/discover");
    await page.getByLabel("Region", { exact: true }).selectOption("Africa");
    await page.getByLabel("Era", { exact: true }).selectOption("Ancient");
    await page
      .getByLabel("Subject", { exact: true })
      .selectOption("Food & farming");
    await page.getByRole("button", { name: "Surprise me" }).click();
    await capture("surprise", ".dsFrame img");
    assert.deepEqual(errors, []);
    await page.close();
  }
} finally {
  await browser.close();
}
