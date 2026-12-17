<?php

/*
|--------------------------------------------------------------------------
| Site configuration
|--------------------------------------------------------------------------
| Everything that differs from one site to another lives here and only here:
| name, domain, company details, support contacts, currency, packages, prices,
| descriptor, forbidden countries and legal document versions.
| Code, pages and legal templates read these values through config('site.*').
|
| Placeholders (COMPANY NAME, COMPANY ADDRESS, COMPANY NUMBER, ...) are allowed
| until the real company details are known.
*/

return [

    // Public name of the site and the game. new-site.ps1 replaces it.
    'name' => 'Shardline',

    // Short line under the name (header, meta description, emails).
    'tagline' => 'Drone arena shooter in the storm skies',

    // Domain without protocol. new-site.ps1 replaces it.
    'domain' => 'shardline-arena.com',

    // Seller. Must match the acquirer application letter for letter.
    'company' => [
        'name' => 'HARTWICK VENTURES LTD',
        'number' => '17206399',
        'address' => 'Dept 6789, 196 High Road, Wood Green, London, N22 8HH',
        'country' => 'United Kingdom',
        'vat' => null, // VAT number, null if the company has none
    ],

    // Support contacts. The email must be on the site domain.
    'support' => [
        'email' => 'info@shardline-arena.com',
        'hours' => 'Monday to Friday, 09:00 to 18:00 (CET)',
        'reply_within' => '2 business days',
    ],

    // Address the emails are sent from (domain of the site).
    'mail_from' => [
        'address' => 'no-reply@shardline-arena.com',
        'name' => 'Shardline',
    ],

    // Law and supervision. Fill in together with the company details.
    'legal' => [
        'governing_law' => 'England and Wales',
        'courts' => 'the courts of England and Wales',
        'supervisory_authority' => 'Information Commissioner\'s Office (ICO), United Kingdom',
        'min_age' => 18,
        // Data retention, shown in the Privacy Policy. Check with a lawyer.
        'retention' => [
            'account' => 'while the account is open and up to 30 days after it is closed',
            'payments' => 'for the period required by accounting and tax law of England and Wales',
            'support' => 'up to 24 months after the request is resolved',
            'logs' => 'up to 90 days',
            'consents' => 'while the account is open and afterwards for as long as claims related to it can be brought',
        ],
    ],

    // Price currency. Payments are one-time, there are no subscriptions.
    'currency' => [
        'code' => 'EUR',
        'symbol' => '€',
        'taxes_note' => 'Taxes included',
    ],

    // In-game currency. Virtual, no monetary value, cannot be withdrawn or transferred.
    'coin' => [
        'name' => 'Shards',
        'singular' => 'Shard',
    ],

    // Fixed packages. price is in cents of currency.code.
    // Shop for guests. false: prices, packages and the item catalog are shown only after login,
    // /shop and /checkout send guests to the login page (owner's decision 2026-12-02).
    // Note: the acquirer checklist wants prices visible; re-check before the review.
    'shop' => [
        'guest_visible' => false,
    ],

    // Home page hero: looping muted video with a poster (the poster alone until the video exists,
    // and for visitors who prefer reduced motion).
    'hero' => [
        'video' => '/video/hero.mp4',
        'video_webm' => '/video/hero.webm',
        // Poster = first frame of the video and the LCP element of the home page. Responsive copies
        // <poster_set>-<width>.avif/.webp are pre-built responsive images.
        'poster' => '/img/hero/hero-poster-1920.webp',
        'poster_set' => '/img/hero/hero-poster',
        'poster_widths' => [480, 768, 1280, 1920],
        'poster_size' => [1920, 1080],
        // Phones in portrait: a tall crop around the floating mine (task 11), 840x1080.
        'poster_mobile_set' => '/img/hero/hero-poster-m',
        'poster_mobile_widths' => [480, 768],
        'poster_mobile_size' => [840, 1080],
        'poster_alt' => 'A prospector drone flies past a floating crystal mine in a lightning storm',
        // "30 seconds of a run" block: a recording of a real run (tests/record-gameplay.mjs).
        'gameplay' => [
            'mp4' => '/video/gameplay.mp4',
            'webm' => '/video/gameplay.webm',
            'poster' => '/img/landing/gameplay-poster-806',
            'size' => [806, 504],
        ],
    ],

    // Home page FAQ: groups of questions with {placeholders} filled from this config.
    'faq' => require __DIR__.'/content/faq.php',

    'packages' => [
        ['key' => 'starter', 'title' => 'Starter', 'coins' => 500, 'price' => 499],
        ['key' => 'fighter', 'title' => 'Fighter', 'coins' => 1100, 'price' => 999, 'badge' => '+10% Shards'],
        ['key' => 'veteran', 'title' => 'Veteran', 'coins' => 2400, 'price' => 1999, 'badge' => 'Popular'],
        ['key' => 'champion', 'title' => 'Champion', 'coins' => 6500, 'price' => 4999, 'badge' => 'Best value'],
    ],

    // Custom amount top-up. min and max are in cents, rate is coins per 1 unit of currency.
    'custom_amount' => [
        'enabled' => true,
        'min' => 500,
        'max' => 50000,
        'coins_per_unit' => 100,
    ],

    // Text on the cardholder statement.
    'descriptor' => 'SHARDLINE-ARENA.COM',

    // Payment driver: demo (test page, no real money) or the provider driver later.
    'payment' => [
        'driver' => env('PAYMENT_DRIVER', 'demo'),
        'methods' => ['Visa', 'Mastercard'],
    ],

    // Invoices: sequential numbers PREFIX-000001.
    'invoice' => [
        'prefix' => 'INV',
        'pad' => 6,
        'vat_rate' => null, // null means "taxes included" note instead of a VAT line
    ],

    // ISO 3166-1 alpha-2 codes. Removed from country lists and rejected by the server.
    'forbidden_countries' => [
        'SD', // Sudan
        'CD', // DR Congo
        'IR', // Iran
        'ML', // Mali
        'MM', // Myanmar
        'KP', // North Korea
        'SS', // South Sudan
        'SY', // Syria
        'YE', // Yemen
        'AF', // Afghanistan
        'BY', // Belarus
        'CF', // Central African Republic
        'CU', // Cuba
        'HT', // Haiti
        'IQ', // Iraq
        'RU', // Russia
        'SO', // Somalia
        'VE', // Venezuela
        'ZW', // Zimbabwe
    ],

    // Versions of the legal documents. A change of version is stored with each consent.
    'documents' => [
        'terms' => ['version' => '1.0', 'date' => '2026-12-02'],
        'privacy' => ['version' => '1.0', 'date' => '2026-12-02'],
        'cookies' => ['version' => '1.0', 'date' => '2026-12-02'],
        'refund' => ['version' => '1.0', 'date' => '2026-12-02'],
        'delivery' => ['version' => '1.0', 'date' => '2026-12-02'],
    ],

    // Game: catalog of items bought with the virtual currency. Every item has a fixed price
    // and a known effect. No random rewards. Prices are in currency units of the game (coin.name).
    'game' => [
        // false: /play only after login (no guest demo).
        'guest_demo' => false,

        // Task 07: missions, achievements (with honours skins) and the current season, see content/.
        'missions' => require __DIR__.'/content/missions.php',
        'achievements' => require __DIR__.'/content/achievements.php',
        'season' => require __DIR__.'/content/season.php',

        'title' => 'Shardline',
        'run' => [
            'min_seconds' => 20,          // shorter runs are not saved
            'max_seconds' => 1200,        // longer runs are rejected
            'max_score_per_second' => 400, // plausibility limit for a run result
            'max_extra_lives_per_run' => 3,
            'max_crystals_per_second' => 3, // plausibility limit for crystals collected in a run
            'score_per_crystal' => 5,       // every crystal adds this much to the score (RULES.shardScore in defs.ts)
            // Task 07 per-run stats (missions, achievements, season). Numbers above these limits
            // mark the run as forged: it is saved, but not counted for progress.
            'min_seconds_per_wave' => 5,    // a wave takes at least the 3 s break plus its spawn queue
            'max_kills_per_second' => 5,    // Stormborn destroyed by the player, averaged over the run
            'kits_from_wave' => 4,          // repair kits drop from Geode Bulwarks (wave 4+) and Storm Clusters
        ],
        // Shards earned in play. The server computes them from the checked run result (crystals
        // collected, clipped by duration and score), only for ranked runs of signed-in players.
        // Earned Shards are stored with source "earned"; they never appear on invoices.
        // Tuning: an average new player collects about 60-80 crystals in a 2-4 minute run, i.e.
        // 30-40 Shards, so the cheapest upgrade (100-150) comes after 3-4 runs. Everything in the
        // hangar costs 27,600 (25,650 after level rewards): about 12 weeks at the daily cap,
        // half a year at 4 runs a day, without buying anything.
        'earn' => [
            'shards_per_crystal' => 0.5, // collected crystals -> Shards, rounded down
            'per_run_max' => 60,         // at most this much per run
            'per_day_max' => 300,        // at most this much per UTC day (sum of run rewards)
        ],
        // Ship level = sum of all upgrade levels. Each milestone gives a fixed reward once
        // (granted by the server, never random): coins => Shards, or item => a skin. If the
        // skin is already owned, its price is credited in Shards instead.
        'ship_levels' => [
            5 => ['coins' => 150],
            10 => ['item' => 'bonewhite'],
            15 => ['coins' => 400],
            20 => ['coins' => 800],
        ],
        'items' => [
            // Permanent upgrades: price per level, effect per level. placeholder: icon recoloured from
            // another item's icon until art/raw/icon-<key>.png exists (php artisan game:placeholder-art).
            ['key' => 'hull', 'type' => 'upgrade', 'title' => 'Hull Plating', 'description' => '+20 max hull per level', 'stat' => 'max_hp', 'per_level' => 20, 'prices' => [150, 300, 500, 800, 1200]],
            ['key' => 'thrusters', 'type' => 'upgrade', 'title' => 'Ion Thrusters', 'description' => '+6% move speed per level', 'stat' => 'speed_pct', 'per_level' => 6, 'prices' => [150, 300, 500, 800, 1200]],
            ['key' => 'capacitor', 'type' => 'upgrade', 'title' => 'Capacitor Bank', 'description' => '+8% fire rate per level', 'stat' => 'fire_rate_pct', 'per_level' => 8, 'prices' => [200, 400, 650, 950, 1400]],
            ['key' => 'magnet', 'type' => 'upgrade', 'title' => 'Shard Magnet', 'description' => '+25% pickup radius per level', 'stat' => 'pickup_pct', 'per_level' => 25, 'prices' => [100, 200, 350, 550, 800]],
            ['key' => 'plating_regen', 'type' => 'upgrade', 'title' => 'Nano Repair', 'description' => 'Repairs 1 hull every 4 s per level', 'stat' => 'regen', 'per_level' => 1, 'prices' => [300, 600, 1000]],
            ['key' => 'reactor', 'type' => 'upgrade', 'title' => 'Reactor Core', 'description' => '+5% damage per level', 'stat' => 'damage_pct', 'per_level' => 5, 'prices' => [200, 400, 650, 950, 1400], 'placeholder' => ['from' => 'capacitor', 'color' => '#b91c1c', 'accent' => '#fde68a']],
            ['key' => 'salvage', 'type' => 'upgrade', 'title' => 'Salvage Rig', 'description' => '+10% crystals from enemies you destroy per level', 'stat' => 'salvage_pct', 'per_level' => 10, 'prices' => [250, 500, 850], 'placeholder' => ['from' => 'magnet', 'color' => '#0e7490', 'accent' => '#a5f3fc']],
            // Weapons: unlock once, then choose one before a run.
            ['key' => 'blaster', 'type' => 'weapon', 'title' => 'Twin Blaster', 'description' => 'Two fast parallel bolts. Free starting weapon.', 'price' => 0],
            ['key' => 'scatter', 'type' => 'weapon', 'title' => 'Scatter Cannon', 'description' => 'Five-bolt fan, strong at close range.', 'price' => 600],
            ['key' => 'lance', 'type' => 'weapon', 'title' => 'Arc Lance', 'description' => 'Slow piercing beam that passes through enemies.', 'price' => 900],
            ['key' => 'seekers', 'type' => 'weapon', 'title' => 'Seeker Pods', 'description' => 'Homing micro-missiles that find the nearest enemy.', 'price' => 1200],
            // Perks: unlock once, always active.
            ['key' => 'overcharge', 'type' => 'perk', 'title' => 'Overcharge', 'description' => 'Every 10th shot deals triple damage.', 'price' => 500],
            ['key' => 'shield', 'type' => 'perk', 'title' => 'Spark Shield', 'description' => 'Blocks one hit at the start of every wave.', 'price' => 700],
            ['key' => 'dash', 'type' => 'perk', 'title' => 'Phase Dash', 'description' => 'Press Space to dash through enemies (6 s cooldown).', 'price' => 800],
            // Skins: look only. color = hull, accent = highlights (used to recolour the base sprite
            // while a skin has no art of its own), trail = engine trail, flash = muzzle flash.
            ['key' => 'prospector', 'type' => 'skin', 'title' => 'Prospector', 'description' => 'Standard amber hull.', 'price' => 0, 'color' => '#f59e0b', 'accent' => '#fde68a', 'trail' => '#fbbf24', 'flash' => '#fde68a'],
            ['key' => 'ember', 'type' => 'skin', 'title' => 'Ember', 'description' => 'Molten red hull with a hot trail.', 'price' => 250, 'color' => '#ef4444', 'accent' => '#fdba74', 'trail' => '#f97316', 'flash' => '#fdba74'],
            ['key' => 'glacier', 'type' => 'skin', 'title' => 'Glacier', 'description' => 'Ice-blue hull with a frost trail.', 'price' => 250, 'color' => '#38bdf8', 'accent' => '#e0f2fe', 'trail' => '#7dd3fc', 'flash' => '#e0f2fe'],
            ['key' => 'voidglass', 'type' => 'skin', 'title' => 'Voidglass', 'description' => 'Violet crystal hull with a prism trail.', 'price' => 400, 'color' => '#a78bfa', 'accent' => '#f5d0fe', 'trail' => '#c4b5fd', 'flash' => '#f5d0fe'],
            ['key' => 'rustbelt', 'type' => 'skin', 'title' => 'Rustbelt', 'description' => 'Rusty hull with yellow hazard stripes.', 'price' => 300, 'color' => '#6b2410', 'accent' => '#facc15', 'trail' => '#fb923c', 'flash' => '#fde047'],
            ['key' => 'verdant', 'type' => 'skin', 'title' => 'Verdant', 'description' => 'Moss-green plates with copper trim.', 'price' => 400, 'color' => '#4d7c0f', 'accent' => '#e7a467', 'trail' => '#84cc16', 'flash' => '#fcd34d'],
            ['key' => 'stormcell', 'type' => 'skin', 'title' => 'Stormcell', 'description' => 'Dark blue hull with lightning seams.', 'price' => 450, 'color' => '#1e3a8a', 'accent' => '#bfdbfe', 'trail' => '#60a5fa', 'flash' => '#e0f2fe'],
            ['key' => 'bonewhite', 'type' => 'skin', 'title' => 'Bonewhite', 'description' => 'White ceramic hull. Free at ship level 10.', 'price' => 600, 'color' => '#d6d3d1', 'accent' => '#ffffff', 'trail' => '#f5f5f4', 'flash' => '#fef3c7'],
            ['key' => 'nightshift', 'type' => 'skin', 'title' => 'Nightshift', 'description' => 'Black hull with neon edges.', 'price' => 750, 'color' => '#1f2937', 'accent' => '#22d3ee', 'trail' => '#22d3ee', 'flash' => '#f0abfc'],
            ['key' => 'goldrush', 'type' => 'skin', 'title' => 'Goldrush', 'description' => 'Polished gold hull with a bright trail.', 'price' => 900, 'color' => '#ca8a04', 'accent' => '#fef08a', 'trail' => '#facc15', 'flash' => '#fef9c3'],
            // Consumable: one extra life, used automatically when the hull breaks.
            ['key' => 'extra_life', 'type' => 'life', 'title' => 'Extra Life', 'description' => 'Revive once with full hull. Kept until used.', 'price' => 120, 'max_stock' => 9],
        ],
        // Rivals on the arena. Shardline is single-player: the rivals are controlled by the game
        // and are never presented as people (no "online", "real players" or "multiplayer").
        // Rivals are called rivals everywhere, without an AI marker (task 11).
        'bots' => [
            ['key' => 'vex', 'name' => 'Vex-7', 'style' => 'aggressive', 'color' => '#e879f9', 'sprite' => 'rival-3', 'skill' => 1.05],
            ['key' => 'moth', 'name' => 'Moth', 'style' => 'sniper', 'color' => '#2dd4bf', 'sprite' => 'rival', 'skill' => 0.9],
            ['key' => 'rook', 'name' => 'Rook', 'style' => 'tank', 'color' => '#a3b357', 'sprite' => 'rival-2', 'skill' => 0.8],
            ['key' => 'kestrel', 'name' => 'Kestrel', 'style' => 'collector', 'color' => '#60a5fa', 'sprite' => 'rival-4', 'skill' => 0.95],
        ],
        // Leaderboard rivals (task 11): the best run of each rival call sign, so the board always
        // shows a top 10. The four arena rivals (bots above) start here and move up when they score
        // more in a player's run; the other call signs are rivals of the dock that only appear on
        // the board. Scores only: no dates, no history, never presented as people.
        // sprite/color/hue: the board avatar of a dock rival (a rival drone render turned by hue).
        'ladder' => [
            ['key' => 'vex', 'name' => 'Vex-7', 'score' => 14850],
            ['key' => 'wren', 'name' => 'Wren', 'score' => 13120, 'sprite' => 'rival-4', 'color' => '#f472b6', 'hue' => 120],
            ['key' => 'kestrel', 'name' => 'Kestrel', 'score' => 11460],
            ['key' => 'halyard', 'name' => 'Halyard', 'score' => 9930, 'sprite' => 'rival-2', 'color' => '#93c5fd', 'hue' => 150],
            ['key' => 'moth', 'name' => 'Moth', 'score' => 8700],
            ['key' => 'cinder', 'name' => 'Cinder-2', 'score' => 7240, 'sprite' => 'rival-3', 'color' => '#fb923c', 'hue' => 60],
            ['key' => 'rook', 'name' => 'Rook', 'score' => 6080],
            ['key' => 'pike', 'name' => 'Pike', 'score' => 4810, 'sprite' => 'rival', 'color' => '#a78bfa', 'hue' => 100],
            ['key' => 'juno', 'name' => 'Juno', 'score' => 3560, 'sprite' => 'rival-4', 'color' => '#facc15', 'hue' => 190],
            ['key' => 'ash', 'name' => 'Ash-9', 'score' => 2290, 'sprite' => 'rival-3', 'color' => '#4ade80', 'hue' => 200],
        ],
    ],

    // Test account for the acquirer reviewer (created by the seeder).
    'reviewer' => [
        'email' => env('REVIEWER_EMAIL', 'reviewer@shardline-arena.com'),
        'password' => env('REVIEWER_PASSWORD'), // only in .env
    ],
];
