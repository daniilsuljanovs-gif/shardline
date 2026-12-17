<?php

/**
 * Achievements (task 07): four ranks each. Rewards: Bronze 50 Shards, Silver 150 Shards and a
 * title, Gold and Diamond count toward the honours skins below (they cannot be bought).
 * Badge picture: public/img/achievements/ach-<key>.webp (set 'badge' to use another path).
 * metric: lifetime counter kept by the server ('best' = best value in one run).
 */
return [
    'ranks' => ['bronze' => 'Bronze', 'silver' => 'Silver', 'gold' => 'Gold', 'diamond' => 'Diamond'],
    'rank_rewards' => [
        'bronze' => ['coins' => 50],
        'silver' => ['coins' => 150, 'title' => true], // the achievement's own title
    ],

    'list' => [
        ['key' => 'stormbreaker', 'group' => 'Combat', 'title' => 'Stormbreaker', 'silver_title' => 'Stormbreaker', 'metric' => 'kills', 'kind' => 'total', 'tiers' => [500, 5000, 25000, 100000],
            'description' => 'Every Stormborn you break is one less thing between a rig and its shards. Dock crews keep the tally on the wall.'],
        ['key' => 'deep_pockets', 'group' => 'Prospecting', 'title' => 'Deep Pockets', 'silver_title' => 'Hauler', 'metric' => 'crystals', 'kind' => 'total', 'tiers' => [2000, 20000, 100000, 500000],
            'description' => 'Shards keep the lift cores burning. Count every one you have brought home.'],
        ['key' => 'long_haul', 'group' => 'Prospecting', 'title' => 'Long Haul', 'silver_title' => 'Long Hauler', 'metric' => 'wave', 'kind' => 'best', 'tiers' => [10, 20, 35, 50],
            'description' => 'Most pilots turn back when the waves get heavy. Some stay out until the weather breaks them.'],
        ['key' => 'leviathan_hunter', 'group' => 'Combat', 'title' => 'Leviathan Hunter', 'silver_title' => 'Leviathan Hunter', 'metric' => 'boss_kills', 'kind' => 'total', 'tiers' => [1, 10, 50, 200],
            'description' => 'Pilots count the Leviathans they have seen. A few count the ones they have brought down.'],
        ['key' => 'top_of_the_dock', 'group' => 'Rivals', 'title' => 'Top of the Dock', 'silver_title' => 'Dock Champion', 'metric' => 'top_runs', 'kind' => 'total', 'tiers' => [5, 25, 100, 400],
            'description' => 'The scoreboard at the dock settles who flew better. Finish a run above every rival on the island.'],
        ['key' => 'untouched', 'group' => 'Skill', 'title' => 'Untouched', 'silver_title' => 'Untouchable', 'metric' => 'clean_waves', 'kind' => 'best', 'tiers' => [3, 6, 10, 15],
            'description' => 'Clear waves in a row without taking a single hit. The paint on your hull stays factory fresh.'],
        ['key' => 'full_hangar', 'group' => 'Hangar', 'title' => 'Full Hangar', 'silver_title' => 'Rigger', 'metric' => 'upgrade_levels', 'kind' => 'total', 'tiers' => [5, 12, 20, 'all'],
            'description' => 'A rookie drone and a veteran one leave the same dock. Only one of them comes back with a full hold.'],
        ['key' => 'regular', 'group' => 'Skill', 'title' => 'Regular', 'silver_title' => 'Regular', 'metric' => 'runs', 'kind' => 'total', 'tiers' => [10, 100, 500, 2000],
            'description' => 'The dock knows your callsign by now. Finish runs, morning after morning.'],
    ],

    // Honours shelf in the hangar: skins for achievements only, never sold, never transferred.
    'honours' => [
        ['key' => 'gilded_prospector', 'title' => 'Gilded Prospector', 'description' => 'Gold hull with an amber trail.', 'unlock' => ['any' => 'gold', 'count' => 3], 'color' => '#eab308', 'accent' => '#fde68a', 'trail' => '#f59e0b', 'flash' => '#fde68a'],
        ['key' => 'leviathan_gold', 'title' => 'Leviathan Gold', 'description' => 'Dark gold with violet veins.', 'unlock' => ['achievement' => 'leviathan_hunter', 'rank' => 'gold'], 'color' => '#a16207', 'accent' => '#a855f7', 'trail' => '#a855f7', 'flash' => '#e9d5ff'],
        ['key' => 'longhaul_gold', 'title' => 'Longhaul Gold', 'description' => 'Matte gold with white stripes.', 'unlock' => ['achievement' => 'long_haul', 'rank' => 'gold'], 'color' => '#b08d3c', 'accent' => '#f8fafc', 'trail' => '#f8fafc', 'flash' => '#fef3c7'],
        ['key' => 'diamond_prospector', 'title' => 'Diamond Prospector', 'description' => 'Clear crystal hull with an ice trail.', 'unlock' => ['any' => 'diamond', 'count' => 3], 'color' => '#cffafe', 'accent' => '#ffffff', 'trail' => '#67e8f9', 'flash' => '#ecfeff'],
        ['key' => 'stormglass_diamond', 'title' => 'Stormglass Diamond', 'description' => 'Crystal hull with lightning inside.', 'unlock' => ['achievement' => 'stormbreaker', 'rank' => 'diamond'], 'color' => '#a5f3fc', 'accent' => '#38bdf8', 'trail' => '#38bdf8', 'flash' => '#e0f2fe'],
        ['key' => 'charter_diamond', 'title' => 'Charter Diamond', 'description' => 'Crystal hull with an amber core.', 'unlock' => ['all' => 'gold'], 'color' => '#e0f2fe', 'accent' => '#f59e0b', 'trail' => '#f59e0b', 'flash' => '#fef3c7'],
    ],
];
