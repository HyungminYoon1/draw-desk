// Playwright checks. Supply a fresh page at the app root for each case.
import assert from "node:assert/strict";

export const checks = {
  async W17(page) {
    for (const width of [320,390]) {
      await page.setViewportSize({width,height:780});
      const targets = await page.locator('#zoom-in,#zoom-out,button[aria-label^="색 #"]').evaluateAll(els=>els.map(e=>e.getBoundingClientRect()).map(b=>[b.width,b.height]));
      assert.ok(targets.length>=2);
      assert.ok(targets.every(([w,h])=>Math.min(w,h)>=32), JSON.stringify(targets[0]));
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
  }
};
