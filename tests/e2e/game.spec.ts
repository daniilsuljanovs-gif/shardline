import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

// Reviewer credentials come from site.config.php, like the seeder uses them.
const config = readFileSync('site.config.php', 'utf8');
const reviewerEmail = /'reviewer'\s*=>\s*\[\s*'email'\s*=>\s*'([^']+)'/.exec(
    config,
)![1];
const reviewerPassword = process.env.REVIEWER_PASSWORD!;

function collectErrors(page: Page): string[] {
    const errors: string[] = [];
    page.on('console', (msg) => {
        if (msg.type() === 'error') {
            errors.push(msg.text());
        }
    });
    page.on('pageerror', (error) => errors.push(error.message));

    return errors;
}

async function endRun(page: Page): Promise<void> {
    await page.waitForFunction(() => window.__shardline?.phase() === 'running');
    await page.evaluate(() => window.__shardline?.endRun());
}

test.beforeEach(async ({ context, baseURL }) => {
    await context.addCookies([
        {
            name: 'cookie_consent',
            value: encodeURIComponent(
                JSON.stringify({
                    necessary: true,
                    preferences: false,
                    analytics: false,
                    v: 1,
                    at: '',
                }),
            ),
            url: baseURL!,
        },
    ]);
});

async function login(page: Page): Promise<void> {
    await page.goto('/login');
    await page.getByLabel('Email address').fill(reviewerEmail);
    await page.getByLabel('Password', { exact: true }).fill(reviewerPassword);
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/\/account$/);
}

async function buyStarter(page: Page): Promise<void> {
    await page.goto('/checkout?package=starter');
    await page.locator('#accept_terms').click();
    await page.locator('#accept_delivery').click();
    await page.getByTestId('pay-button').click();
    await page.getByTestId('demo-pay').click();
    await expect(page.getByTestId('payment-status')).toHaveText(
        'Payment successful',
    );
}

test('guest is sent to login from the game and comes back after login', async ({
    page,
}) => {
    await page.goto('/play');
    await expect(page).toHaveURL(/\/login$/);

    await page.getByLabel('Email address').fill(reviewerEmail);
    await page.getByLabel('Password', { exact: true }).fill(reviewerPassword);
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/\/play$/);
    await expect(page.getByTestId('hangar')).toBeVisible();
    await expect(page.locator('body')).not.toContainText(/demo/i);
});

test('reviewer opens the hangar, starts and ends a run', async ({ page }) => {
    const errors = collectErrors(page);

    await login(page);
    await page.goto('/play?test=1');
    await expect(page.getByTestId('hangar')).toBeVisible();
    await expect(page.getByTestId('balance')).toBeVisible();
    await expect(page.getByTestId('item-blaster')).toContainText('Equipped');
    await expect(page.getByTestId('ship-level')).toContainText('Ship level');
    await expect(page.getByTestId('milestone-10')).toContainText('Bonewhite');
    await expect(page.getByTestId('leaderboard')).toContainText('Vex-7');
    await expect(page.getByTestId('leaderboard')).not.toContainText(/\bAI\b/);

    await page.getByTestId('start-run').click();
    await expect(
        page.locator('[data-test="game-canvas"] canvas'),
    ).toBeVisible();
    await expect(page.getByTestId('game-hud')).toBeVisible();
    await expect(page.getByTestId('hud-crystals')).toBeVisible();
    await expect(page.getByTestId('run-board')).toContainText('Vex-7');
    await expect(page.getByTestId('run-board')).not.toContainText(/\bAI\b/);
    await page.waitForTimeout(2000);

    await endRun(page);
    await expect(page.getByTestId('game-end')).toBeVisible();
    await expect(page.getByTestId('game-note')).toContainText(
        'Runs shorter than 20 seconds are not ranked',
    );

    await page.getByTestId('game-hangar').click();
    await expect(page.getByTestId('hangar')).toBeVisible();

    expect(errors, errors.join('\n')).toEqual([]);
});

test('coins bought with a test payment are spent in the hangar', async ({
    page,
}) => {
    const errors = collectErrors(page);

    await login(page);
    await buyStarter(page);

    await page.goto('/play?test=1');
    const balance = page.getByTestId('balance');
    const before = Number((await balance.innerText()).replace(/\D/g, ''));
    expect(before).toBeGreaterThanOrEqual(500);

    await page.getByTestId('buy-hull').click();
    await expect(balance).toContainText(String(before - 150));
    await expect(page.getByTestId('header-balance')).toContainText(
        String(before - 150),
    );
    await expect(page.getByTestId('item-hull')).toContainText('1');

    await page.getByTestId('buy-extra_life').click();
    await expect(balance).toContainText(String(before - 270));

    await page.goto('/account/wallet');
    await expect(page.getByText('Hangar: Hull Plating level 1')).toBeVisible();
    await expect(page.getByText('Hangar: Extra Life')).toBeVisible();
    await expect(page.getByTestId('source-purchased').first()).toBeVisible();
    await expect(page.getByTestId('source-spent').first()).toBeVisible();

    expect(errors, errors.join('\n')).toEqual([]);
});

test('a skin is previewed on the drone, bought and equipped', async ({
    page,
}) => {
    const errors = collectErrors(page);

    await login(page);
    await buyStarter(page);
    await page.goto('/play?test=1');

    await page.getByTestId('preview-stormcell').click();
    await expect(page.getByTestId('skin-preview-title')).toHaveText(
        'Stormcell',
    );
    await page.getByTestId('preview-rustbelt').click();
    await expect(page.getByTestId('skin-preview-title')).toHaveText('Rustbelt');
    await page.getByTestId('buy-rustbelt-preview').click();
    await page.getByTestId('equip-rustbelt-preview').click();
    await expect(page.getByTestId('item-rustbelt')).toContainText('Equipped');

    // The arena draws the new skin without errors
    await page.getByTestId('start-run').click();
    await expect(page.getByTestId('game-hud')).toBeVisible();
    await endRun(page);
    await expect(page.getByTestId('game-end')).toBeVisible();

    expect(errors, errors.join('\n')).toEqual([]);
});

test('a ranked run shows the Shards earned and the ship level', async ({
    page,
}) => {
    test.setTimeout(90_000);
    const errors = collectErrors(page);

    await login(page);
    await page.goto('/play?test=1');
    await page.getByTestId('start-run').click();
    await page.waitForFunction(() => window.__shardline?.phase() === 'running');
    await page.locator('[data-test="game-canvas"] canvas').click();
    await page.keyboard.press('f');
    // Ranked runs last at least 20 seconds
    await page.waitForTimeout(22_000);

    // The drone may already be down; otherwise end the run now
    await page.evaluate(() => {
        if (window.__shardline?.phase() === 'running') {
            window.__shardline.endRun();
        }
    });
    await expect(page.getByTestId('game-end')).toBeVisible();
    await expect(page.getByTestId('game-earned')).toContainText('Shards');
    await expect(page.getByTestId('afford')).toBeVisible();
    await expect(
        page.getByTestId('game-end').getByTestId('ship-level'),
    ).toBeVisible();
    // Missions, achievements and season progress of this run (counted by the server)
    await expect(page.getByTestId('run-progress')).toBeVisible();
    await expect(page.getByTestId('run-progress')).toContainText(
        'First launch',
    );

    expect(errors, errors.join('\n')).toEqual([]);
});

test('the hangar shows the Honours shelf, titles and trails, honours are not for sale', async ({
    page,
}) => {
    const errors = collectErrors(page);

    await login(page);
    await page.goto('/play?test=1');
    const honours = page.getByTestId('shelf-honours');
    await expect(honours).toBeVisible();
    await expect(honours.getByTestId('locked-leviathan_gold')).toContainText(
        'Leviathan Hunter at Gold',
    );
    await expect(honours.getByTestId('locked-dawnbreaker')).toContainText(
        'track step 10',
    );
    await expect(honours.getByText(/^Buy/)).toHaveCount(0);
    await expect(page.getByTestId('titles')).toContainText('No titles yet');
    await expect(page.getByTestId('trail-locked-first_light')).toBeVisible();

    // The purchase API refuses honours skins too
    const status = await page.evaluate(async () => {
        const token = decodeURIComponent(
            /XSRF-TOKEN=([^;]*)/.exec(document.cookie)?.[1] ?? '',
        );
        const response = await fetch('/api/game/purchase', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Accept: 'application/json',
                'X-XSRF-TOKEN': token,
            },
            body: JSON.stringify({ item: 'gilded_prospector' }),
        });

        return response.status;
    });
    expect(status).toBe(422);

    const unexpected = errors.filter((e) => !e.includes('422'));
    expect(unexpected, unexpected.join('\n')).toEqual([]);
});
