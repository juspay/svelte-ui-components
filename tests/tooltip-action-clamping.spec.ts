import { expect, test } from '@playwright/test';
import { fixtureBaseURL } from './support/fixture-server';
import { gotoHydrated } from './support/hydrated';

// The use:tooltip action used to centre its bubble on the trigger with a bare
// translate(-50%) and no edge handling: a trigger near the viewport edge
// spilled its bubble off-screen, and a trigger near the bottom pushed the
// bubble out of view. The bubble now clamps to the viewport (8px margin),
// flips to the opposite side when the preferred side lacks room, and keeps
// its arrow anchored over the trigger.
test.describe('tooltip action — viewport clamping', () => {
  test('left-edge trigger keeps its bubble inside the viewport with the arrow on the trigger', async ({
    page
  }) => {
    await gotoHydrated(page, '/components/tooltip');

    const trigger = page.getByTestId('tooltip-edge-left');
    // Pin the trigger to the exact viewport edge so the test is independent of
    // the demo page's own gutters.
    await trigger.evaluate((el) => {
      el.style.position = 'fixed';
      el.style.left = '4px';
      el.style.top = '300px';
    });
    await trigger.hover();
    const bubble = page.locator('[role="tooltip"]');
    await expect(bubble).toBeVisible();

    const bubbleBox = await bubble.boundingBox();
    const triggerBox = await trigger.boundingBox();
    if (bubbleBox === null || triggerBox === null) {
      throw new Error('boundingBox is null');
    }
    expect(bubbleBox.x).toBeGreaterThanOrEqual(0);

    // The arrow (first child div) must still point at the trigger.
    const arrowBox = await bubble.locator('div').first().boundingBox();
    if (arrowBox === null) {
      throw new Error('arrow boundingBox is null');
    }
    const arrowCenter = arrowBox.x + arrowBox.width / 2;
    expect(arrowCenter).toBeGreaterThanOrEqual(triggerBox.x - 1);
    expect(arrowCenter).toBeLessThanOrEqual(triggerBox.x + triggerBox.width + 1);
  });

  test('right-edge trigger keeps its bubble inside the viewport', async ({ page }) => {
    await gotoHydrated(page, '/components/tooltip');

    const trigger = page.getByTestId('tooltip-edge-right');
    await trigger.evaluate((el) => {
      el.style.position = 'fixed';
      el.style.left = 'auto';
      el.style.right = '4px';
      el.style.top = '300px';
    });
    await trigger.hover();
    const bubble = page.locator('[role="tooltip"]');
    await expect(bubble).toBeVisible();

    const bubbleBox = await bubble.boundingBox();
    const viewport = page.viewportSize();
    if (bubbleBox === null || viewport === null) {
      throw new Error('boundingBox or viewport is null');
    }
    expect(Math.round(bubbleBox.x + bubbleBox.width)).toBeLessThanOrEqual(viewport.width);
    // The old code shrank-to-fit against the viewport's right edge instead of
    // shifting left — a degenerate ~60px-wide, 200px-tall text column. The
    // clamped bubble keeps its natural max-width shape.
    expect(bubbleBox.width).toBeGreaterThan(150);
    expect(bubbleBox.height).toBeLessThan(120);
  });

  test('bottom-positioned tooltip flips above a trigger sitting at the viewport bottom', async ({
    page
  }) => {
    await gotoHydrated(page, '/components/tooltip');

    const trigger = page.getByTestId('tooltip-edge-left');
    // Scroll so the trigger sits ~30px above the viewport bottom — no room below.
    await trigger.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      window.scrollBy(0, rect.bottom - window.innerHeight + 30);
    });
    await trigger.hover();
    const bubble = page.locator('[role="tooltip"]');
    await expect(bubble).toBeVisible();

    const bubbleBox = await bubble.boundingBox();
    const triggerBox = await trigger.boundingBox();
    if (bubbleBox === null || triggerBox === null) {
      throw new Error('boundingBox is null');
    }
    // Flipped: the bubble sits fully above the trigger instead of below it.
    expect(bubbleBox.y + bubbleBox.height).toBeLessThanOrEqual(triggerBox.y + 1);
  });
});

test.describe('tooltip action — bubble width', () => {
  test.use({ viewport: { width: 360, height: 640 } });

  test.beforeEach(async ({ page }) => {
    await page.goto(`${fixtureBaseURL}/tooltip-action/`);
  });

  // Side placements are never shifted horizontally, so wrapping is all that
  // keeps them on screen when neither side has room.
  test('a side bubble with no room on either side wraps inside the viewport', async ({ page }) => {
    await page.getByRole('button', { name: 'Side' }).hover();
    const box = await page.getByRole('tooltip').boundingBox();
    if (box === null) {
      throw new Error('boundingBox is null');
    }
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(360);
  });

  test('a left bubble with no room on either side wraps between the edge and its trigger', async ({
    page
  }) => {
    const trigger = page.getByRole('button', { name: 'Left' });
    // Focus, not hover: the trigger moves below, and a pointer left behind would hide the bubble.
    await trigger.focus();
    const tip = page.getByRole('tooltip');
    const expectBesideTrigger = async () => {
      const box = await tip.boundingBox();
      const triggerBox = await trigger.boundingBox();
      if (box === null || triggerBox === null) {
        throw new Error('boundingBox is null');
      }
      expect(box.x).toBeGreaterThanOrEqual(7.5);
      expect(box.x + box.width).toBeLessThanOrEqual(triggerBox.x);
    };
    await expectBesideTrigger();

    // A scroll repositions the visible bubble, which has to keep the same limit.
    await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
    await expectBesideTrigger();
    const squeezedWidth = (await tip.boundingBox())?.width ?? 0;

    // Once the trigger has room on its left, the limit must not linger.
    await trigger.evaluate((el) => {
      el.style.left = '300px';
    });
    await page.evaluate(() => window.dispatchEvent(new Event('scroll')));
    await expectBesideTrigger();
    expect((await tip.boundingBox())?.width ?? 0).toBeGreaterThan(squeezedWidth + 20);
  });

  test('a squeezed left bubble breaks a word that is wider than the space', async ({ page }) => {
    const trigger = page.getByRole('button', { name: 'Unbroken' });
    await trigger.hover();
    const box = await page.getByRole('tooltip').boundingBox();
    const triggerBox = await trigger.boundingBox();
    if (box === null || triggerBox === null) {
      throw new Error('boundingBox is null');
    }
    expect(box.x).toBeGreaterThanOrEqual(7.5);
    expect(box.x + box.width).toBeLessThanOrEqual(triggerBox.x);
  });

  test('a width set through classes applies to the bubble', async ({ page }) => {
    await page.getByRole('button', { name: 'Sized' }).hover();
    // 120px of content plus the default 10px of padding on each side.
    await expect(page.getByRole('tooltip')).toHaveCSS('width', '120px');
    expect((await page.getByRole('tooltip').boundingBox())?.width).toBeCloseTo(140, 0);
  });

  test('a bubble allowed to be wider than the viewport stays inside it', async ({ page }) => {
    await page.getByRole('button', { name: 'Wide' }).hover();
    const box = await page.getByRole('tooltip').boundingBox();
    if (box === null) {
      throw new Error('boundingBox is null');
    }
    expect(box.x).toBeGreaterThanOrEqual(7.5);
    expect(box.x + box.width).toBeLessThanOrEqual(352.5);
  });
});
