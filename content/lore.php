<?php

/**
 * Lore page "The Long Storm" (task 07). Legend of the world, not real history.
 * Each chapter: anchor id, numeral, title, paragraphs; 'sprite' = a sprite for the margin.
 */
return [
    'title' => 'The Long Storm',
    'intro' => 'How the sky closed, why prospectors fly, and what waits for them on the Shardline.',
    'chapters' => [
        ['id' => 'the-day-the-sky-closed', 'numeral' => 'I', 'title' => 'The day the sky closed', 'sprite' => null, 'paragraphs' => [
            'Nobody alive remembers the ground. The archives call it the Lowering: a storm that formed over the equator and never broke. Within one generation it covered the planet. Cities went dark under a mile of cloud and lightning. The people who survived were the ones already in the air, on survey rigs, cargo platforms and weather stations held up by old lift cores.',
        ]],
        ['id' => 'the-shardline', 'numeral' => 'II', 'title' => 'The Shardline', 'sprite' => null, 'paragraphs' => [
            'Above the storm there is a thin band of calm air. Rock torn from the surface drifts there, held by the same charge that feeds the lightning. Inside that rock grows amber crystal. A single shard holds enough charge to keep a lift core running for a day. The band where shards grow is called the Shardline. Everything people have left runs on it.',
        ]],
        ['id' => 'prospectors', 'numeral' => 'III', 'title' => 'Prospectors', 'sprite' => 'hero-prospector', 'paragraphs' => [
            'Platforms cannot chase drifting rock, so they send drones. A prospector flies a one-seat mining drone out to a rock island, cuts shards loose, and brings them home before the weather turns. The work pays by weight. Good pilots are known by their callsigns. The best ones have their hull colours copied by rookies.',
        ]],
        ['id' => 'the-stormborn', 'numeral' => 'IV', 'title' => 'The Stormborn', 'sprite' => 'enemy-mite', 'paragraphs' => [
            'Shards are not the only thing that grows in the storm. Where lightning hits crystal often enough, the crystal starts to move. Prospectors call these things the Stormborn. They are not alive in any way the medics can measure, but they gather where shards are thickest and they break anything that takes them. Small ones swarm. Larger ones ram, shoot, or split when cracked. Once in a while the storm sends up something the size of a platform. Pilots call that a Leviathan and count the ones they have seen.',
        ]],
        ['id' => 'the-charter', 'numeral' => 'V', 'title' => 'The Charter', 'sprite' => 'rival', 'paragraphs' => [
            'Every platform signs the same Charter. A claim on a rock island lasts as long as the pilot holds it. Several prospectors may work the same island, and they often do, each one racing to bank more shards than the others before the waves get too heavy. Nobody fires on another prospector. The scoreboard at the dock settles who flew better.',
        ]],
        ['id' => 'why-we-fly', 'numeral' => 'VI', 'title' => 'Why we fly', 'sprite' => null, 'paragraphs' => [
            'Every lift core on every platform burns shards. When the stores run low, a platform sinks into the storm, slowly, over weeks, with everyone watching the altimeter. No platform has sunk in eleven years. That number is the reason prospectors launch every morning, and it is the only score that really matters.',
        ]],
    ],

    // Wide pictures between chapters: each is shown after the chapter with its id
    // (src has a -960 copy for phones).
    'figures' => [
        [
            'after' => 'the-day-the-sky-closed',
            'src' => '/img/lore-lowering.webp',
            'alt' => 'Lightning in a wall of violet storm cloud above dark city towers, small platforms rising above it',
            'caption' => 'The Lowering: the storm closes over the cities.',
        ],
        [
            'after' => 'the-shardline',
            'src' => '/img/lore-shardline.webp',
            'alt' => 'A band of calm golden air above a violet storm, rock islands with crystals and mining rigs drifting in it',
            'caption' => 'The Shardline: calm air above the storm, where the shards grow.',
        ],
        [
            'after' => 'why-we-fly',
            'src' => '/img/lore-platform.webp',
            'alt' => 'A platform city held up by four glowing amber lift cores above the storm',
            'caption' => 'A platform on its lift cores. Every core burns shards.',
        ],
    ],

    // Field guide at the end of the page. Names and numbers come from the game (resources/js/game/defs.ts);
    // here only two short lines per enemy kind.
    'field_guide' => [
        'title' => 'Field guide',
        'intro' => 'What a prospector meets on the platform, and the wave each one first shows up in. Numbers are for the first wave: hull and damage grow with every wave after it.',
        'notes' => [
            'mite' => 'The small ones that swarm. Fast, fragile, and never alone.',
            'driller' => 'A crystal spike that picks a target and rams it in a straight line. Step aside and it overshoots.',
            'spitter' => 'Hangs back and throws crystal splinters from range. Close the distance and it breaks fast.',
            'bulwark' => 'A slab of rock and crystal that walks into gunfire. It takes many hits and barely moves when struck.',
            'hive' => 'A slow knot of storm and boulders. It drifts across the platform and lets smaller Stormborn loose.',
            'overseer' => 'The size of a platform, with a lightning core inside a crown of crystal. It takes far more hits than anything else on the island.',
        ],
    ],
];
