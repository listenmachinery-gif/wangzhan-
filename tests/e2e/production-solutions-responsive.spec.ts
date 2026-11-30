import { expect, test } from "@playwright/test";

test("keeps every production solution image fully inside the mobile carousel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products", { waitUntil: "domcontentloaded" });

  const section = page.getByTestId("production-solutions");
  await expect(section).toBeVisible();
  const carousel = section.locator("[class*='carousel']");
  const tabs = section.getByRole("tab");
  const previous = section.getByRole("button", { name: "Previous production solution" });
  const next = section.getByRole("button", { name: "Next production solution" });
  await expect(tabs).toHaveCount(6);

  for (let index = 0; index < await tabs.count(); index += 1) {
    await tabs.nth(index).click();
    const panel = section.getByRole("tabpanel").filter({ visible: true });
    const stage = panel.locator("[class*='imageStage']");
    const image = stage.locator("img");
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate((element) => element instanceof HTMLImageElement ? element.naturalWidth : 0)).toBeGreaterThan(0);

    const carouselBox = await carousel.boundingBox();
    const stageBox = await stage.boundingBox();
    const titleBox = await stage.locator("[data-placement='bottom-left']").boundingBox();
    const previousBox = await previous.boundingBox();
    const nextBox = await next.boundingBox();
    const natural = await image.evaluate((element) => element instanceof HTMLImageElement
      ? { width: element.naturalWidth, height: element.naturalHeight }
      : { width: 0, height: 0 });
    expect(carouselBox && stageBox && titleBox && previousBox && nextBox).toBeTruthy();
    expect(stageBox!.x).toBeGreaterThanOrEqual(carouselBox!.x - 1);
    expect(stageBox!.x + stageBox!.width).toBeLessThanOrEqual(carouselBox!.x + carouselBox!.width + 1);
    expect(await image.evaluate((element) => getComputedStyle(element).objectFit)).toBe("contain");
    const renderedImageBottom = stageBox!.y + (stageBox!.width * natural.height / natural.width);
    expect(titleBox!.y).toBeGreaterThanOrEqual(renderedImageBottom - 1);
    expect(previousBox!.y).toBeGreaterThanOrEqual(renderedImageBottom - 1);
    expect(nextBox!.y).toBeGreaterThanOrEqual(renderedImageBottom - 1);
    expect(titleBox!.x + titleBox!.width).toBeLessThanOrEqual(previousBox!.x - 1);
  }
});
