import { expect, test } from "@playwright/test";

test.describe("Theme toggle", () => {
  test("Anbab heading switches colors with theme toggle", async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.removeItem("theme");
    });

    await page.goto("/");
    await page.waitForFunction(() => {
      const classList = document.documentElement.classList;
      return classList.contains("dark") || classList.contains("light");
    });

    const heading = page.getByRole("heading", { name: "Anbab" });
    const html = page.locator("html");
    const toggleButton = page.getByRole("button", { name: /Switch to/i });

    await expect(heading).toBeVisible();

    const initialIsDark = await html.evaluate((element) =>
      element.classList.contains("dark"),
    );
    const initialColor = await heading.evaluate((el) => {
      const element = el as HTMLElement;
      return window.getComputedStyle(element).color;
    });
    test.info().annotations.push({ type: "initialColor", description: initialColor });

    await toggleButton.click();

    await expect
      .poll(async () => html.evaluate((element) => element.classList.contains("dark")))
      .not.toBe(initialIsDark);

    const toggledColor = await heading.evaluate((el) => {
      const element = el as HTMLElement;
      return window.getComputedStyle(element).color;
    });
    test.info().annotations.push({ type: "toggledColor", description: toggledColor });
    expect(toggledColor).not.toBe(initialColor);

    await toggleButton.click();

    await expect
      .poll(async () => html.evaluate((element) => element.classList.contains("dark")))
      .toBe(initialIsDark);

    const revertedColor = await heading.evaluate((el) => {
      const element = el as HTMLElement;
      return window.getComputedStyle(element).color;
    });
    test.info().annotations.push({ type: "revertedColor", description: revertedColor });
    expect(revertedColor).toBe(initialColor);
  });
});
