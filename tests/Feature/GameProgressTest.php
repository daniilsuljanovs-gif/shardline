<?php

use App\Models\Game\GameCounter;
use App\Models\Game\GameItem;
use App\Models\Game\GameReward;
use App\Models\Game\GameRun;
use App\Models\User;
use App\Models\WalletTransaction;
use App\Services\Game\GameProgress;

/**
 * Task 07: missions, achievements, season track and honours from checked runs.
 */
beforeEach(function () {
    // No crystal reward, so balances show only the progress rewards.
    config(['site.game.earn' => ['shards_per_crystal' => 0, 'per_run_max' => 60, 'per_day_max' => 300]]);
    config([
        'site.game.missions.daily_count' => 1,
        'site.game.missions.daily' => [
            ['key' => 'kills_50', 'title' => 'Destroy 50 Stormborn today', 'metric' => 'kills', 'scope' => 'period', 'target' => 50, 'reward' => ['coins' => 20, 'season_points' => 30]],
        ],
        'site.game.missions.weekly' => [],
        'site.game.missions.career' => [],
    ]);
});

/**
 * @param  array<string, mixed>  $result
 */
function playRun(User $user, array $result, int $seconds = 240): array
{
    $runId = test()->actingAs($user)->postJson('/api/game/runs')->json('run_id');
    GameRun::whereKey($runId)->update(['started_at' => now()->subSeconds($seconds)]);

    return test()->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 9000, 'wave' => 5, 'waves_cleared' => 4, 'kills' => 600, 'duration' => $seconds, 'crystals' => 0,
        'bots' => [['key' => 'vex', 'score' => 100], ['key' => 'moth', 'score' => 100], ['key' => 'rook', 'score' => 100], ['key' => 'kestrel', 'score' => 100]],
        ...$result,
    ])->assertOk()->json();
}

function lifeStat(User $user, string $metric): int
{
    return (int) GameCounter::query()->where(['user_id' => $user->id, 'bucket' => GameProgress::LIFE, 'metric' => $metric])->value('value');
}

test('a checked run advances a mission, an achievement and season points', function () {
    $user = User::factory()->create(['balance' => 0]);

    $progress = playRun($user, [])['progress'];

    expect($progress['counted'])->toBeTrue()
        ->and($progress['missions'][0])->toMatchArray(['key' => 'kills_50', 'value' => 50, 'target' => 50, 'done' => true])
        ->and(collect($progress['achievements'])->firstWhere('key', 'stormbreaker'))->toMatchArray(['value' => 600, 'new_rank' => 'bronze', 'next_target' => 5000])
        ->and($progress['season'])->toMatchArray(['gained' => 30, 'points' => 30, 'step' => 1])
        ->and(collect($progress['notices'])->pluck('kind')->all())->toContain('mission', 'rank', 'season');

    // 20 (mission) + 50 (Stormbreaker Bronze) + 100 (season step 1)
    expect($user->fresh()->balance)->toBe(170)
        ->and($user->walletTransactions()->pluck('type')->sort()->values()->all())->toBe(['achievement_reward', 'mission_reward', 'season_reward'])
        ->and($user->walletTransactions()->where('source', '!=', WalletTransaction::EARNED)->count())->toBe(0)
        ->and(lifeStat($user, 'kills'))->toBe(600)
        ->and(lifeStat($user, 'top_runs'))->toBe(1);
});

test('every reward is granted once', function () {
    $user = User::factory()->create(['balance' => 0]);

    playRun($user, []);
    $second = playRun($user, [])['progress'];

    expect($second['missions'])->toBe([])
        ->and($second['season']['gained'])->toBe(0)
        ->and($second['notices'])->toBe([])
        ->and($user->fresh()->balance)->toBe(170)
        ->and(GameReward::query()->where('user_id', $user->id)->count())->toBe(3)
        ->and(lifeStat($user, 'kills'))->toBe(1200);

    // A new UTC day brings the daily mission back, the achievement and season step stay paid.
    $this->travel(1)->days();
    playRun($user, []);
    expect($user->fresh()->balance)->toBe(190);
});

test('a forged result is saved but not counted', function (array $forged) {
    $user = User::factory()->create(['balance' => 0]);

    $result = playRun($user, $forged);

    expect($result['saved'])->toBeTrue()
        ->and($result['progress']['counted'])->toBeFalse()
        ->and($user->fresh()->balance)->toBe(0)
        ->and(GameCounter::query()->where('user_id', $user->id)->count())->toBe(0)
        ->and(GameReward::query()->where('user_id', $user->id)->count())->toBe(0)
        ->and(GameRun::latest('id')->first()->counted)->toBeFalse();
})->with([
    'kills faster than possible' => [['kills' => 5000]],
    'more chargers than kills' => [['kills_charger' => 700]],
    'a Leviathan per wave' => [['boss_kills' => 3]],
    'more waves than the time allows' => [['wave' => 60, 'waves_cleared' => 59]],
    'clean streak above cleared waves' => [['clean_waves' => 9]],
    'repair kits before wave 4' => [['wave' => 3, 'waves_cleared' => 2, 'repair_kits' => 2]],
    'crystals above the score' => [['crystals' => 5000]],
]);

test('the server decides top run and no extra life used', function () {
    $user = User::factory()->create(['balance' => 0]);

    playRun($user, ['bots' => [['key' => 'vex', 'score' => 100]]]);
    expect(lifeStat($user, 'top_runs'))->toBe(0);

    playRun($user, ['bots' => [['key' => 'vex', 'score' => 9500], ['key' => 'moth', 'score' => 1], ['key' => 'rook', 'score' => 1], ['key' => 'kestrel', 'score' => 1]]]);
    expect(lifeStat($user, 'top_runs'))->toBe(0);

    playRun($user, []);
    expect(lifeStat($user, 'top_runs'))->toBe(1)
        ->and(GameRun::latest('id')->first()->stats['no_life_used'])->toBe(1);
});

test('honours and season skins cannot be bought and unlock only by their condition', function () {
    $user = User::factory()->create(['balance' => 100000]);

    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'leviathan_gold'])->assertUnprocessable()->assertJsonValidationErrors('item');
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'dawnbreaker'])->assertUnprocessable();
    $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'skin', 'item' => 'leviathan_gold'])->assertUnprocessable();

    $state = $this->actingAs($user)->getJson('/api/game/state')->json();
    $honour = collect($state['items'])->firstWhere('key', 'leviathan_gold');
    expect($honour)->toMatchArray(['type' => 'skin', 'award' => 'honour', 'level' => 0, 'next_price' => null, 'condition' => 'Leviathan Hunter at Gold'])
        ->and($user->fresh()->balance)->toBe(100000);

    // 49 Leviathans before, one more in this run: Leviathan Hunter Gold unlocks the skin.
    GameCounter::create(['user_id' => $user->id, 'bucket' => GameProgress::LIFE, 'metric' => 'boss_kills', 'value' => 49]);
    $progress = playRun($user, ['boss_kills' => 1])['progress'];

    expect(collect($progress['notices'])->where('kind', 'skin')->pluck('text')->implode(' '))->toContain('Leviathan Gold')
        ->and(GameItem::query()->where(['user_id' => $user->id, 'item_key' => 'leviathan_gold'])->exists())->toBeTrue();
    $state = $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'skin', 'item' => 'leviathan_gold'])->assertOk()->json();
    expect($state['loadout']['skin'])->toBe('leviathan_gold');
});

test('season track grants titles, the trail, extra lives and the season skin once', function () {
    $user = User::factory()->create(['balance' => 0]);
    GameCounter::create(['user_id' => $user->id, 'bucket' => 'season:'.config('site.game.season.key'), 'metric' => 'points', 'value' => 1480]);

    playRun($user, []);

    $state = $this->actingAs($user)->getJson('/api/game/state')->json();
    expect(collect($state['titles'])->pluck('label')->all())->toContain('Dockhand', 'Charter Pilot')
        ->and(collect($state['trails'])->firstWhere('key', 'first_light')['owned'])->toBeTrue()
        ->and($state['extra_lives'])->toBe(3)
        ->and(collect($state['items'])->firstWhere('key', 'dawnbreaker')['level'])->toBe(1)
        // 20 mission + 50 bronze + 100 + 150 + 200 + 300 season Shards
        ->and($state['balance'])->toBe(820);

    $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'title', 'item' => 'stormbreaker'])->assertUnprocessable();
    $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'title', 'item' => 'dockhand'])->assertOk();
    $state = $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'trail', 'item' => 'first_light'])->assertOk()->json();
    expect($state['loadout']['trail'])->toBe('#fcd34d')->and($state['loadout']['title'])->toBe('Dockhand');

    $board = $this->getJson('/api/game/leaderboard')->json();
    expect(collect($board)->firstWhere('is_bot', false)['title'])->toBe('Dockhand');

    $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'trail', 'item' => 'none'])->assertOk();
    expect($this->actingAs($user)->getJson('/api/game/state')->json('loadout.trail'))->toBeNull();

    playRun($user, []);
    expect($user->fresh()->balance)->toBe(820)->and($this->actingAs($user)->getJson('/api/game/state')->json('extra_lives'))->toBe(3);
});

test('career missions open in order and hangar events complete them', function () {
    config(['site.game.missions.career' => (require base_path('content/missions.php'))['career']]);
    $user = User::factory()->create(['balance' => 5000]);

    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'hull'])->assertOk();
    expect(GameReward::query()->where('user_id', $user->id)->where('kind', 'career')->count())->toBe(0);

    // The first run completes First launch, and Kit out (already met) right after it.
    $missions = collect(playRun($user, [])['progress']['missions'])->where('period', 'career');
    expect($missions->pluck('key')->all())->toBe(['first_launch', 'kit_out']);

    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'ember'])->assertOk();
    $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'skin', 'item' => 'ember'])->assertOk();

    $page = $this->actingAs($user)->get('/missions')->assertOk()->viewData('page')['props']['missions'];
    $career = collect($page['career'])->keyBy('key');
    expect($career['new_paint']['progress'])->toBe(['value' => 1, 'done' => true])
        ->and($career['second_gun']['locked'])->toBeFalse()
        ->and($career['second_gun']['progress']['done'])->toBeFalse()
        ->and($career['twenty_down']['locked'])->toBeTrue();
});

test('world pages show the player progress and nothing for guests', function () {
    $guest = $this->get('/achievements')->viewData('page')['props']['achievements'];
    expect($guest['list'][0]['progress'])->toBeNull()->and($guest['honours'][0]['owned'])->toBeNull();

    $user = User::factory()->create(['balance' => 0]);
    playRun($user, []);

    $mine = $this->actingAs($user)->get('/achievements')->viewData('page')['props']['achievements'];
    expect(collect($mine['list'])->firstWhere('key', 'stormbreaker')['progress'])->toBe(['value' => 600, 'rank' => 'bronze', 'next_target' => 5000])
        ->and($mine['honours'][0]['owned'])->toBeFalse();

    $season = $this->actingAs($user)->get('/seasons')->viewData('page')['props']['season'];
    expect($season['progress'])->toBe(['points' => 30, 'step' => 1, 'claimed_steps' => [1]]);

    $missions = $this->actingAs($user)->get('/missions')->viewData('page')['props']['missions'];
    expect($missions['daily'][0]['progress'])->toBe(['value' => 50, 'done' => true]);
});
