import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const w = (p: { viewportSize(): { width: number } | null }) => p.viewportSize()?.width ?? 0;

for (const lang of ["en", "es"]) {
  test(`brand ${lang}: logo, contact, axe, screenshots`, async ({ page }, info) => {
    const width = w(page);
    await page.goto(`/${lang}/contact`);
    const logos = page.locator('header img[src*="brand"], footer img[src*="brand"]');
    expect(await logos.count()).toBeGreaterThanOrEqual(2);
    for (const l of await logos.all()) {
      await l.scrollIntoViewIfNeeded();
      await expect.poll(() => l.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth > 0)).toBe(true);
    }
    const body = await page.locator("body").innerText();
    expect(body).toContain("Buena Taza");
    expect(body).toContain("contacto@buenataza.co");
    expect(body).toContain("+57 321 783 7227");
    expect(body).not.toContain("Colombian Coffee Origins");
    await expect(page.locator('a[href*="wa.me/573217837227"]').first()).toBeVisible();
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => ["serious", "critical"].includes(v.impact ?? ""))).toEqual([]);
    if (info.project.name !== "reduced-motion") {
      const base = `artifacts/screenshots/brand/contact-${lang}-${width >= 1000 ? 1440 : 390}`;
      await page.screenshot({ path: `${base}-full.png`, fullPage: true });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${base}-header.png`, clip: { x: 0, y: 0, width, height: 140 } });
      const f = await page.locator("footer:has(img[src*=\"brand\"])").first().evaluate((e) => {
        const r = e.getBoundingClientRect();
        return { x: 0, y: r.top + scrollY, width: innerWidth, height: Math.max(r.height, e.scrollHeight) };
      });
      await page.screenshot({ path: `${base}-footer.png`, fullPage: true, clip: f });
    }
  });
}
