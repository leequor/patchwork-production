import { expect, test, type Locator } from "@playwright/test";

type DropdownSample = { duration: number; from: number; to: number; midwayHeight: number } | null;

async function clickAndSampleDropdown(summary: Locator, sampleIndex: number) {
  await summary.evaluate(element => {
    type SamplesWindow = Window & { __dropdownSamples?: DropdownSample[] };
    const samplesWindow = window as SamplesWindow;
    const samples = samplesWindow.__dropdownSamples ??= [];
    const row = element.parentElement!;

    element.addEventListener("click", () => requestAnimationFrame(() => {
      const animation = row.getAnimations().find(item =>
        (item.effect as KeyframeEffect).getKeyframes().some(frame => frame.height !== undefined),
      );
      if (!animation) {
        samples.push(null);
        return;
      }

      const duration = Number(animation.effect!.getTiming().duration);
      const frames = (animation.effect as KeyframeEffect).getKeyframes();
      animation.pause();
      animation.currentTime = duration / 2;
      requestAnimationFrame(() => {
        const midwayHeight = row.getBoundingClientRect().height;
        samples.push({
          duration,
          from: parseFloat(String(frames[0].height)),
          to: parseFloat(String(frames[frames.length - 1].height)),
          midwayHeight,
        });
        animation.finish();
      });
    }), { once: true });
  });

  await summary.click();
  await expect.poll(() => summary.evaluate(() =>
    (window as Window & { __dropdownSamples?: DropdownSample[] }).__dropdownSamples?.length ?? 0,
  )).toBe(sampleIndex + 1);
  return summary.evaluate((element, index) =>
    (window as Window & { __dropdownSamples?: DropdownSample[] }).__dropdownSamples![index],
    sampleIndex,
  );
}

test("clicking a tracking question smoothly expands and collapses its dropdown", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/track");

  const row = page.locator(".question-list details").first();
  const summary = row.locator("summary");
  await row.scrollIntoViewIfNeeded();
  const opening = await clickAndSampleDropdown(summary, 0);
  expect(opening, "opening should animate, not snap open").not.toBeNull();
  expect(opening!.duration).toBeGreaterThanOrEqual(150);
  expect(opening!.duration).toBeLessThanOrEqual(250);
  expect(opening!.midwayHeight).toBeGreaterThan(opening!.from);
  expect(opening!.midwayHeight).toBeLessThan(opening!.to);
  await expect(row).toHaveAttribute("open", "");

  const closing = await clickAndSampleDropdown(summary, 1);
  expect(closing, "closing should animate, not snap shut").not.toBeNull();
  expect(closing!.duration).toBeGreaterThanOrEqual(150);
  expect(closing!.duration).toBeLessThanOrEqual(250);
  expect(closing!.midwayHeight).toBeLessThan(closing!.from);
  expect(closing!.midwayHeight).toBeGreaterThan(closing!.to);
  await expect(row).not.toHaveAttribute("open");
});
