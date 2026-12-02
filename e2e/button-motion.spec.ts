import { expect, test, type Locator } from "@playwright/test";

function hasTransform(locator: Locator) {
  return locator.evaluate(element => {
    const transform = getComputedStyle(element).transform;
    return transform !== "none" && !new DOMMatrixReadOnly(transform).isIdentity;
  });
}

test.describe("Button motion", () => {
  test("a primary action responds during a pointer press and returns to rest", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/track");
    const action = page.getByRole("button", { name: "Check status", exact: true });
    await action.hover();
    const box = await action.boundingBox();
    if (!box) throw new Error("Tracking action has no bounds");
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    try {
      await expect.poll(() => hasTransform(action)).toBe(true);
      await expect(action).toHaveCSS("transition-property", /transform/);
    } finally {
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
    await expect.poll(() => hasTransform(action)).toBe(false);
  });

  test("reduced motion keeps tracking controls still and avoids the garden video", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const videos: string[] = [];
    page.on("request", request => { if (/\.mp4(?:\?|$)/.test(request.url())) videos.push(request.url()); });
    await page.goto("/track");
    await expect(page.locator("video")).toHaveCount(0);
    const action = page.getByRole("button", { name: "Check status", exact: true });
    await action.hover();
    await expect.poll(() => hasTransform(action)).toBe(false);
    await expect.poll(() => hasTransform(action.locator("svg"))).toBe(false);
    const box = await action.boundingBox();
    if (!box) throw new Error("Tracking action has no bounds");
    await page.mouse.down();
    try { await expect.poll(() => hasTransform(action)).toBe(false); } finally {
      await page.mouse.move(0, 0);
      await page.mouse.up();
    }
    expect(videos).toEqual([]);
  });

  test("password feedback retains its action and keyboard focus", async ({ page }) => {
    await page.goto("/login");
    const password = page.getByLabel("Password", { exact: true });
    await password.fill("motion-check");
    await password.press("Tab");
    const toggle = page.getByRole("button", { name: "Show password", exact: true });
    await expect(toggle).toBeFocused();
    await expect(toggle).toHaveCSS("outline-style", "solid");
    await page.keyboard.press("Enter");
    await expect(password).toHaveAttribute("type", "text");
    const hide = page.getByRole("button", { name: "Hide password", exact: true });
    await expect(hide).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(password).toHaveAttribute("type", "password");
  });
});

test("disabled and busy actions stop their press motion immediately", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/track");
  const action = page.getByRole("button", { name: "Check status", exact: true });
  for (const attribute of ["disabled", "aria-disabled", "aria-busy"]) {
    await action.hover();
    await page.mouse.down();
    try {
      await expect.poll(() => hasTransform(action)).toBe(true);
      await action.evaluate((button, name) => button.setAttribute(name, "true"), attribute);
      await expect.poll(() => hasTransform(action)).toBe(false);
      await expect.poll(() => hasTransform(action.locator("svg"))).toBe(false);
    } finally {
      await page.mouse.move(0, 0);
      await page.mouse.up();
      await action.evaluate((button, name) => button.removeAttribute(name), attribute);
    }
  }
});

test("garden playback labels agree with the video after hydration", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/login");
  const video = page.locator("video");
  const control = page.locator(".auth-playback");
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).paused)).toBe(false);
  await expect(control).toHaveAccessibleName("Pause garden film");
  await control.click();
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).paused)).toBe(true);
  await expect(control).toHaveAccessibleName("Play garden film");
  await control.click();
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).paused)).toBe(false);
  await expect(control).toHaveAccessibleName("Pause garden film");
});

test("the phone sign-in action remains above the fold with the garden visible", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/login");
  await expect(page.getByRole("heading", { name: "Repair workspace", exact: true })).toBeVisible();
  const action = page.getByRole("button", { name: "Sign in", exact: true });
  await expect(action).toBeInViewport({ ratio: 1 });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
