import { chromium, webkit, firefox, expect } from "@playwright/test";
import assert from "node:assert/strict";
const engine = process.argv[2] ?? "chromium";
const b = await { chromium, webkit, firefox }[engine].launch(
  engine === "chromium" ? { executablePath: process.env.CHROMIUM_PATH } : {},
);
try {
  console.log(engine, b.version());
  for (const [width, height] of [
    [1440, 900],
    [820, 1024],
    [390, 844],
  ]) {
    const p = await b.newPage({
      viewport: { width, height },
      hasTouch: true,
      reducedMotion: "reduce",
    });
    p.setDefaultTimeout(30000);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    await p.goto(process.env.ATLAS_URL ?? "http://localhost:4190", {
      waitUntil: "networkidle",
    });
    const shot = async (name) => {
      await p.waitForLoadState("networkidle");
      if (engine === "chromium")
        await p.screenshot({
          path: "screenshots/phase10/" + width + "-" + name + ".png",
        });
    };
    await p.getByLabel("Show -3000", { exact: true }).click();
    await p.locator("canvas.political").waitFor();
    await shot("ancient");
    await p.getByTitle("Zoom in").tap();
    await p.getByTitle("Zoom out").tap();
    await p.getByLabel("Show -2500", { exact: true }).press("Enter");
    await p.locator(".reference").filter({ hasText: "2500 BCE" }).waitFor();
    await p.getByTitle("Next snapshot").tap();
    await p.locator(".reference").filter({ hasText: "1500 BCE" }).waitFor();
    await p.keyboard.press("/");
    await p.locator("dialog input").first().fill("Shang dynasty");
    await p
      .locator("dialog")
      .getByText(/Shang dynasty/i)
      .first()
      .waitFor();
    await p.keyboard.press("Escape");
    await p.getByTitle("Map layers").tap();
    await p.locator(".themes").getByText("Population", { exact: true }).tap();
    await p.locator(".mapKey").waitFor();
    await p.getByLabel("Show 2019", { exact: true }).click();
    await p.locator("canvas.political").waitFor();
    await shot("population");
    await p.goto(
      (process.env.ATLAS_URL ?? "http://localhost:4190") +
        "/#/compare?tab=photos&pair=larsen-b",
    );
    await p.reload();
    const slider = p.getByLabel("Image divider");
    await slider.press("ArrowRight");
    assert.equal(await slider.inputValue(), "51");
    const previousTitle = await p.locator(".cpPhotos h2").innerText();
    await p.getByLabel("Image pair").selectOption("paris-tower");
    // Wait for both hash navigations to render, including slower mobile WebKit.
    await expect(p.locator(".cpPhotos h2")).not.toHaveText(previousTitle);
    await p.goBack();
    await expect(p.getByLabel("Image pair")).toHaveValue("larsen-b");
    await expect(slider).toHaveValue("51");
    await p
      .locator(".cpPhoto img")
      .first()
      .evaluate((el) => el.decode());
    assert.deepEqual(errors, []);
    console.log(
      width,
      "early maps, taps, keyboard, search, layer, slider and history passed",
    );
    await p.close();
  }
} finally {
  await b.close();
}
