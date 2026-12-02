import { expect, test, type Locator } from "@playwright/test";

async function sampleToggle(question: Locator) {
  return question.evaluate(async element => {
    const summary = element.querySelector("summary")!;
    const before = element.getBoundingClientRect().height;
    summary.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
    const animation = element.getAnimations().find(item =>
      (item.effect as KeyframeEffect).getKeyframes().some(frame => frame.height !== undefined),
    );
    if (!animation) return { animated: false, before, midway: before, from: before, to: before };
    const effect = animation.effect as KeyframeEffect;
    const frames = effect.getKeyframes();
    animation.pause();
    animation.currentTime = Number(effect.getTiming().duration) / 2;
    await new Promise(requestAnimationFrame);
    const midway = element.getBoundingClientRect().height;
    animation.finish();
    await animation.finished;
    return {
      animated: true, before, midway,
      from: parseFloat(String(frames[0].height)),
      to: parseFloat(String(frames[frames.length - 1].height)),
    };
  });
}

for (const width of [390, 1440]) {
  test(`all tracking questions animate open and closed at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/track");
    const questions = page.locator(".question-list details");
    await expect(questions).toHaveCount(4);
    for (const question of await questions.all()) {
      await question.scrollIntoViewIfNeeded();
      const opening = await sampleToggle(question);
      expect(opening.animated, "opening must have visible intermediate heights").toBe(true);
      expect(opening.midway).toBeGreaterThan(opening.from);
      expect(opening.midway).toBeLessThan(opening.to);
      await expect(question).toHaveAttribute("open", "");
      const closing = await sampleToggle(question);
      expect(closing.animated, "closing must animate instead of snapping shut").toBe(true);
      expect(closing.midway).toBeLessThan(closing.from);
      expect(closing.midway).toBeGreaterThan(closing.to);
      await expect(question).not.toHaveAttribute("open");
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("tracking question press feedback is visible and keyboard focus stays native", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/track");
  const summary = page.locator(".question-list summary").first();
  // Hydration can restore scroll after hover. Retry the whole physical gesture,
  // so a press above the question cannot masquerade as missing motion.
  await expect(async () => {
    await summary.hover();
    await page.mouse.down();
    try {
      await expect.poll(() => summary.evaluate(element => {
        const transform = getComputedStyle(element).transform;
        return transform !== "none" && !new DOMMatrixReadOnly(transform).isIdentity;
      }), { timeout: 1500 }).toBe(true);
    } finally {
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
  }).toPass({ timeout: 15000 });
  await summary.focus();
  const question = page.locator(".question-list details").first();
  await summary.press("Enter");
  const afterEnter = await question.evaluate(element => (element as HTMLDetailsElement).open);
  await summary.press("Space");
  await expect.poll(() => question.evaluate(element => (element as HTMLDetailsElement).open)).toBe(!afterEnter);
  await expect(summary).toBeFocused();
  await expect(summary).toHaveCSS("outline-style", "solid");
});

test("reduced motion toggles tracking answers immediately without movement", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/track");
  const questions = page.locator(".question-list details");
  for (const question of await questions.all()) {
    const summary = question.locator("summary");
    await summary.click();
    await expect(question).toHaveAttribute("open", "");
    expect(await question.evaluate(element => element.getAnimations({ subtree: true }).length)).toBe(0);
    await summary.click();
    await expect(question).not.toHaveAttribute("open");
  }
});

test("a second press reverses a tracking answer from its current height", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/track");
  const question = page.locator(".question-list details").first();
  await question.scrollIntoViewIfNeeded();
  const result = await question.evaluate(async element => {
    const summary = element.querySelector("summary")!;
    const press = () => summary.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail: 1 }));
    press();
    const opening = element.getAnimations()[0];
    if (!opening) return { reversed: false, current: 0, restart: 0 };
    opening.pause();
    opening.currentTime = Number(opening.effect!.getTiming().duration) / 2;
    await new Promise(requestAnimationFrame);
    const current = element.getBoundingClientRect().height;
    press();
    const closing = element.getAnimations()[0];
    if (!closing) return { reversed: false, current, restart: 0 };
    const frames = (closing.effect as KeyframeEffect).getKeyframes();
    const restart = parseFloat(String(frames[0].height));
    closing.finish();
    await closing.finished;
    return { reversed: true, current, restart };
  });
  expect(result.reversed).toBe(true);
  expect(Math.abs(result.current - result.restart)).toBeLessThan(1);
  await expect(question).not.toHaveAttribute("open");
});
