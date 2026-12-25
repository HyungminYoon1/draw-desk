// Run each check on a freshly loaded app in an isolated Playwright context.
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

export const checks = {
  async H02(page) {
    await page.click('[data-tool="select"]');
    const box = page.locator("#canvas");
    const r = await box.boundingBox();
    // The sample sun is the only ellipse and is clear of the wave paths.
    const scale = Number(await page.inputValue("#zoom")) / 100;
    await box.click({position:{ x:r.width / 2 + 625 * scale, y:r.height / 2 - 435 * scale }});
    const field = page.locator("#select-x");
    await field.waitFor({state:"visible"});
    const savedX = async action => {
      const [file] = await Promise.all([page.waitForEvent("download"), action()]);
      const doc = JSON.parse(await readFile(await file.path(), "utf8"));
      const sun = doc.layers.flatMap(l => l.items).find(x => x.type === "ellipse");
      return sun.x + sun.width / 2 + sun.transform.x;
    };
    const guard = () => page.evaluate(() => !window.dispatchEvent(new Event("beforeunload", { cancelable: true })));
    await field.fill("485");
    await field.press("Tab");
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    await field.fill("620");
    assert.equal(await guard(), true);
    assert.doesNotMatch(await page.textContent("#save-state"), /저장됨/);
    for (const key of ["Control+s", "Meta+s"]) {
      await field.fill("620");
      assert.equal(await savedX(() => field.press(key)), 620);
    }
    for (const invalid of ["", "90000"]) {
      await field.fill(invalid);
      await field.press("Tab");
      assert.equal(await field.inputValue(), "620");
    }
    await field.fill("0");
    assert.equal(await savedX(() => field.press("Control+s")), 0);
    await field.fill("620");
    assert.equal(await savedX(() => field.press("Control+s")), 620);
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    await page.reload();
    assert.equal(await savedX(() => page.click("#save-file")), 620);
  },
  async I02(page) {
    page.removeAllListeners("dialog");
    page.once("dialog", d => d.accept("저장된 문구"));
    await page.click('[data-tool="text"]');
    const canvas = page.locator("#canvas"), box = await canvas.boundingBox();
    await canvas.click({position:{x:box.width * .35, y:box.height * .46}});
    const value = doc => doc.layers.flatMap(l => l.items).find(i => i.type === "text").text;
    const field = page.locator("#selected-text");
    const expected = "변경한 문구";
    const downloads = [];
    page.on("download", d => downloads.push(d));
    const read = async action => {
      const [file] = await Promise.all([page.waitForEvent("download"), action()]);
      return value(JSON.parse(await readFile(await file.path(), "utf8")));
    };
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    await field.fill(String(expected));
    assert.doesNotMatch(await page.innerText("#save-state"), /저장됨/);
    assert(await page.evaluate(() => !dispatchEvent(new Event("beforeunload",{cancelable:true}))));
    await field.dispatchEvent("keydown", {key:"s",ctrlKey:true,isComposing:true});
    assert.equal(await field.inputValue(), expected);
    for (const key of ["Control+s", "Meta+s"]) {
      assert.equal(await read(() => field.press(key)), expected);
    }
    assert.equal(downloads.length, 2);
    await page.waitForFunction(() => document.querySelector("#save-state").textContent.includes("저장됨"));
    await page.reload();
    assert.equal(await read(() => page.click("#save-file")), expected);
  },
};
