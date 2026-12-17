<?php

use App\Services\Game\WorldContent;
use Carbon\CarbonImmutable;

test('sitemap lists the public pages and not the hidden shop', function () {
    config(['site.shop.guest_visible' => false]);

    $this->get('/sitemap.xml')
        ->assertOk()
        ->assertHeader('Content-Type', 'application/xml')
        ->assertSee(url('/lore'))
        ->assertSee(url('/achievements'))
        ->assertSee(url('/legal/terms'))
        ->assertDontSee(url('/shop'))
        ->assertDontSee(url('/account'));
});

test('robots.txt points to the sitemap with a full address', function () {
    $this->get('/robots.txt')->assertOk()->assertSee('Sitemap: '.url('/sitemap.xml'));
});

test('daily missions are the same for everyone on a day and change with the date', function () {
    $content = app(WorldContent::class);
    $day = CarbonImmutable::parse('2026-12-02', 'UTC');

    $a = array_column($content->dailyMissions($day), 'key');
    expect($a)->toHaveCount(3)
        ->and(array_column($content->dailyMissions($day->setTime(23, 59)), 'key'))->toBe($a)
        ->and(array_column($content->weeklyMissions($day), 'key'))->toHaveCount(2);

    $changed = collect(range(1, 7))->contains(fn ($i) => array_column($content->dailyMissions($day->addDays($i)), 'key') !== $a);
    expect($changed)->toBeTrue();
});

test('achievement tiers resolve "all" to the total number of upgrade levels', function () {
    $list = app(WorldContent::class)->achievements()['list'];
    $hangar = collect($list)->firstWhere('key', 'full_hangar');

    expect(end($hangar['tiers'])['target'])->toBe(31)
        ->and($hangar['tiers'][1]['reward_label'])->toContain('Title: Rigger');
});

test('achievement badges and the season picture point to files that exist', function () {
    $content = app(App\Services\Game\WorldContent::class);
    $badges = array_column($content->achievements()['list'], 'badge');

    expect($badges)->each->toStartWith('/img/achievements/ach-')
        ->and(array_filter($badges, fn ($b) => ! is_file(public_path(ltrim($b, '/')))))->toBeEmpty()
        ->and($content->season()['image'])->toBe('/img/season-1.webp');

    foreach ((require base_path('content/lore.php'))['figures'] as $figure) {
        expect(public_path(ltrim($figure['src'], '/')))->toBeFile()
            ->and(public_path(ltrim(str_replace('.webp', '-960.webp', $figure['src']), '/')))->toBeFile();
    }
});
