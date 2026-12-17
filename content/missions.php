<?php

/**
 * Missions (task 07). Numbers live here, page texts too; the server counts progress from
 * validated runs. Rewards: 'coins' = Shards (earned), 'season_points' = Season track points.
 *
 * metric: what a run reports and the server checks (see GameService):
 *   crystals      crystals banked in one run          wave        highest wave reached in one run
 *   waves_cleared highest wave cleared in one run
 *   kills         Stormborn destroyed                 kills_charger  Chargers destroyed
 *   no_life_used  run finished without an Extra Life  top_run     outscored every rival in one run
 *   repair_kits   repair kits picked up in one run    boss_kills  Leviathans defeated
 *   runs          finished runs                       upgrade_bought / skin_equipped / weapons_owned (hangar events)
 * scope: 'run' = must happen inside one run; 'period' = summed over the day or week.
 */
return [
    'daily_count' => 3,      // missions per UTC day, picked from the pool by date (same for everyone)
    'weekly_count' => 2,     // missions per ISO week (Monday 00:00 UTC)

    'daily' => [
        ['key' => 'bank_150', 'title' => 'Bank 150 shards in one run', 'metric' => 'crystals', 'scope' => 'run', 'target' => 150, 'reward' => ['coins' => 20, 'season_points' => 10]],
        ['key' => 'clear_wave_8', 'title' => 'Clear wave 8', 'metric' => 'waves_cleared', 'scope' => 'run', 'target' => 8, 'reward' => ['coins' => 25, 'season_points' => 10]],
        ['key' => 'destroy_120', 'title' => 'Destroy 120 Stormborn today', 'metric' => 'kills', 'scope' => 'period', 'target' => 120, 'reward' => ['coins' => 20, 'season_points' => 10]],
        ['key' => 'no_life', 'title' => 'Finish a run without using an Extra Life', 'metric' => 'no_life_used', 'scope' => 'run', 'target' => 1, 'reward' => ['coins' => 30, 'season_points' => 15]],
        ['key' => 'outscore_all', 'title' => 'Outscore every rival in one run', 'metric' => 'top_run', 'scope' => 'run', 'target' => 1, 'reward' => ['coins' => 40, 'season_points' => 20]],
        ['key' => 'chargers_10', 'title' => 'Destroy 10 Chargers', 'metric' => 'kills_charger', 'scope' => 'period', 'target' => 10, 'reward' => ['coins' => 20, 'season_points' => 10]],
        ['key' => 'repair_3', 'title' => 'Collect 3 repair kits in one run', 'metric' => 'repair_kits', 'scope' => 'run', 'target' => 3, 'reward' => ['coins' => 15, 'season_points' => 10]],
    ],

    'weekly' => [
        ['key' => 'leviathan_2', 'title' => 'Defeat the Leviathan twice', 'metric' => 'boss_kills', 'scope' => 'period', 'target' => 2, 'reward' => ['coins' => 150, 'season_points' => 60]],
        ['key' => 'bank_3000', 'title' => 'Bank 3,000 shards this week', 'metric' => 'crystals', 'scope' => 'period', 'target' => 3000, 'reward' => ['coins' => 120, 'season_points' => 50]],
        ['key' => 'wave_15', 'title' => 'Reach wave 15', 'metric' => 'wave', 'scope' => 'run', 'target' => 15, 'reward' => ['coins' => 150, 'season_points' => 60]],
        ['key' => 'runs_10', 'title' => 'Finish 10 runs', 'metric' => 'runs', 'scope' => 'period', 'target' => 10, 'reward' => ['coins' => 100, 'season_points' => 40]],
    ],

    // One-time, in this order (the next one opens when the previous is done).
    'career' => [
        ['key' => 'first_launch', 'title' => 'First launch', 'description' => 'Finish your first run.', 'metric' => 'runs', 'scope' => 'period', 'target' => 1, 'reward' => ['coins' => 50]],
        ['key' => 'kit_out', 'title' => 'Kit out', 'description' => 'Buy any upgrade in the hangar.', 'metric' => 'upgrade_bought', 'scope' => 'period', 'target' => 1, 'reward' => ['coins' => 50]],
        ['key' => 'new_paint', 'title' => 'New paint', 'description' => 'Equip any skin other than Prospector.', 'metric' => 'skin_equipped', 'scope' => 'period', 'target' => 1, 'reward' => ['coins' => 50]],
        ['key' => 'second_gun', 'title' => 'Second gun', 'description' => 'Unlock a second weapon.', 'metric' => 'weapons_owned', 'scope' => 'period', 'target' => 2, 'reward' => ['coins' => 100]],
        ['key' => 'twenty_down', 'title' => 'Twenty down', 'description' => 'Reach wave 20.', 'metric' => 'wave', 'scope' => 'run', 'target' => 20, 'reward' => ['coins' => 300]],
    ],
];
