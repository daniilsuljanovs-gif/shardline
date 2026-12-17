<?php

/*
|--------------------------------------------------------------------------
| FAQ on the home page
|--------------------------------------------------------------------------
| Groups of questions. Loaded into site.config.php as 'faq'.
|
| Placeholders are filled when the page renders, from site.config.php:
|   {name} {coin} {coin_singular} {descriptor} {support_email} {reply_within}
|   {support_hours} {min_age} {methods} {currency} {taxes} {rivals}
| Only when prices may be shown (shop.guest_visible or a signed-in visitor):
|   {packages} {custom_min} {custom_max}
|
| 'a'      answer for everyone, no prices in it.
| 'a_shop' optional answer with prices, used instead of 'a' when prices may be shown.
| Links: [text](/path), internal paths only.
|
| Tone: short sentences, concrete, no exclamation marks. Rivals are flown by the game;
| never say they are people and never show live player counts.
*/

return [
    [
        'title' => 'Gameplay',
        'items' => [
            [
                'q' => 'Is {name} free? What do I get without paying?',
                'a' => 'Yes. You need a free account and nothing else. Every run, the rivals, the leaderboard and the hangar are open without paying. Finished runs also earn {coin}, a capped amount per run and per day, and you spend them in the hangar like bought ones.',
            ],
            [
                'q' => 'How long is a run and how does scoring work?',
                'a' => 'A run lasts until your hull breaks and no extra lives are left, usually a few minutes. You score for every Stormborn you break, 5 points for each crystal you pick up and a clear bonus of 100 points times the wave number. Your best finished run is the one that goes on the leaderboard.',
            ],
            [
                'q' => 'When does the boss come?',
                'a' => 'Every fifth wave: 5, 10, 15 and on. It is a Leviathan, a crown of crystals around a lightning core, and it takes far more hits than anything else on the platform. Waves also get harder as you go: more Stormborn, more hull and more damage each time.',
            ],
            [
                'q' => 'What do upgrades, weapons, perks and skins do?',
                'a' => 'Upgrades are permanent and go level by level: more hull, speed, fire rate, pickup radius or self-repair. Weapons change how you shoot, and you pick one before each run. Perks stay active once unlocked. Skins change the look of your drone and nothing else. Your upgrade levels add up to a ship level, and set levels give a fixed reward.',
            ],
            [
                'q' => 'Do purchases give random results?',
                'a' => 'No. Every item has a fixed price in {coin} and a fixed effect, and you see both before you buy. There are no loot boxes, spins, bets or prize draws. Ship level rewards are fixed too, so you know what each one gives before you reach it.',
            ],
            [
                'q' => 'What are seasons?',
                'a' => 'A season is a stretch of play with its own reward track. Daily and weekly missions give season points, and the points open the steps of the track one by one. The track is free for everyone, there is no paid version, and every reward is listed in advance on the [Seasons](/seasons) page. When a new season starts, only season points and the season table reset. {coin}, items, skins and achievements stay.',
            ],
            [
                'q' => 'Do missions cost anything?',
                'a' => 'No. Missions are free and need nothing from the shop. New daily and weekly missions come up on a fixed schedule, the same for every player, and progress counts from your finished runs. Each one pays a fixed amount of {coin}, and daily and weekly ones add season points. The list is on the [Missions](/missions) page.',
            ],
            [
                'q' => 'Can I buy Gold or Diamond skins?',
                'a' => 'No. The Gold and Diamond skins on the Honours shelf come only from achievements: you get each one when you reach its condition, for example Long Haul at Gold. They cannot be bought for {coin} or money, and they cannot be sold, traded or transferred. The conditions are on the [Achievements](/achievements) page.',
            ],
            [
                'q' => 'Do I keep items after a run? What is an extra life?',
                'a' => 'Upgrades, weapons, perks and skins stay on your account for good. An extra life is the one thing that gets used up: when your hull breaks, it brings you back once with a full hull. Extra lives you do not use stay in stock for later runs.',
            ],
        ],
    ],
    [
        'title' => 'Account',
        'items' => [
            [
                'q' => 'Is there an age limit? Which countries are not served?',
                'a' => 'Accounts and purchases are for people aged {min_age} and over, and registration checks your date of birth. We do not serve some countries because of sanctions rules, and they are not offered at registration. The full list is in the [Terms & Conditions](/legal/terms).',
            ],
            [
                'q' => 'How do I close my account and what happens to my data?',
                'a' => 'Open your account page, choose Close account and confirm. Your profile data are removed, and any {coin} left on the account are lost. Payment records and invoices are kept for as long as accounting law requires. The [Privacy Policy](/legal/privacy) has the details.',
            ],
            [
                'q' => 'How do I reach support and how fast do you answer?',
                'a' => 'Write to {support_email} or use the [contact form](/contact). We answer within {reply_within}. Support works {support_hours}.',
            ],
        ],
    ],
    [
        'title' => '{coin} and payments',
        'items' => [
            [
                'q' => 'How do I buy {coin}? Is it a subscription?',
                'a' => 'Sign in and open the shop. You pay once by card ({methods}) on the secure page of our payment provider, with 3-D Secure where your bank uses it. It is never a subscription: nothing renews and nothing is charged again. Card details never reach this site.',
                'a_shop' => 'Open the [shop](/shop) and pick a package: {packages}. You can also enter your own amount from {custom_min} to {custom_max}. Prices are in {currency}, {taxes}. You pay once by card ({methods}) on the secure page of our payment provider, and it is never a subscription.',
            ],
            [
                'q' => 'Where is my invoice? What shows on my card statement?',
                'a' => 'After each purchase we email you an invoice, and every invoice is also in your account under Payments as a PDF. The charge shows on your card statement as {descriptor}. Invoices cover purchases only, so {coin} earned in runs have none.',
            ],
            [
                'q' => 'Can I get a refund? Can {coin} be cashed out or transferred?',
                'a' => '{coin} are credited right after payment, so a purchase cannot be cancelled once delivered. Duplicate charges, failed deliveries and cases where the law requires it are refunded, as the [Refund & Cancellation Policy](/legal/refund) explains. {coin} have no money value: they cannot be cashed out, exchanged or sent to another player, and that includes {coin} earned in runs.',
            ],
        ],
    ],
    [
        'title' => 'Technical',
        'items' => [
            [
                'q' => 'Which browsers and devices work? How do the controls work?',
                'a' => 'Current Chrome, Edge, Firefox and Safari, on a computer, phone or tablet. There is nothing to install. On a keyboard you move with WASD or the arrows, aim with the mouse and hold the button to fire; F turns auto-fire on and off, Space dashes with the Phase Dash perk and Esc pauses. On a touch screen you drag on the left side to move, and aiming and firing are automatic.',
            ],
            [
                'q' => 'Is {name} multiplayer?',
                'a' => 'No. {name} is a single-player game. The rivals on the arena, {rivals}, are flown by the game, each with its own way to fight. The leaderboard compares your best run with theirs.',
            ],
        ],
    ],
];
