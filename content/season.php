<?php

/**
 * Current season (task 07). Season points come only from missions. The track is free for
 * everyone, there is no paid track. Rewards are fixed and shown in advance.
 * Reward types: coins (Shards), title, trail, lives (Extra Life), skin (season skin, not sold).
 */
return [
    'key' => 'season-1',
    'name' => 'Season 1: First Light',
    'ends' => 'Ends when Season 2 is announced',
    // Picture of the season (16:9, a -960 copy next to it), shown behind the season card.
    'image' => '/img/season-1.webp',
    'theme' => 'The first runs out to the Shardline after the long winter. The rigs are cold, the stores are low, and every pilot on the dock wants to be first back with a full hold.',

    // points = season points needed to reach the step (cumulative)
    'track' => [
        ['step' => 1, 'points' => 30, 'reward' => ['coins' => 100]],
        ['step' => 2, 'points' => 80, 'reward' => ['title' => 'Dockhand']],
        ['step' => 3, 'points' => 150, 'reward' => ['coins' => 150]],
        ['step' => 4, 'points' => 250, 'reward' => ['trail' => 'first_light']],
        ['step' => 5, 'points' => 380, 'reward' => ['lives' => 1]],
        ['step' => 6, 'points' => 540, 'reward' => ['coins' => 200]],
        ['step' => 7, 'points' => 730, 'reward' => ['title' => 'Charter Pilot']],
        ['step' => 8, 'points' => 950, 'reward' => ['coins' => 300]],
        ['step' => 9, 'points' => 1200, 'reward' => ['lives' => 2]],
        ['step' => 10, 'points' => 1500, 'reward' => ['skin' => 'dawnbreaker']],
    ],

    'trails' => [
        'first_light' => ['title' => 'First Light trail', 'description' => 'A pale gold trail.', 'color' => '#fcd34d'],
    ],
    'skins' => [
        ['key' => 'dawnbreaker', 'title' => 'Dawnbreaker', 'description' => 'Warm gold hull with a white edge.', 'color' => '#f2b544', 'accent' => '#ffffff', 'trail' => '#fde68a', 'flash' => '#ffffff'],
    ],

    'carries_over' => 'Purchases, upgrades, skins, Shards and achievements stay with you for good. Only season points and the season table reset.',

    'next' => [
        ['name' => 'Season 2: Deep Current', 'status' => 'Planned', 'text' => 'A new arena below the lower edge of the storm and a new kind of Stormborn.'],
        ['name' => 'Season 3: Leviathan Watch', 'status' => 'Planned', 'text' => 'A weekly hunt for the Leviathan.'],
    ],
];
