<?php

use App\Models\Game\GameLevelReward;
use App\Models\Game\GameRun;
use App\Models\Invoice;
use App\Models\User;
use App\Models\WalletTransaction;
use App\Services\Game\GameService;
use App\Support\Site;

// Task 07 rewards (missions, achievements, season track) are tested in GameProgressTest. Here they
// are switched off, so the balances show only run rewards and ship level rewards.
beforeEach(function () {
    config([
        'site.game.missions.daily' => [],
        'site.game.missions.weekly' => [],
        'site.game.missions.career' => [],
        'site.game.achievements.list' => [],
        'site.game.season.track' => [],
    ]);
});

function richUser(int $balance = 5000): User
{
    return User::factory()->create(['balance' => $balance]);
}

test('play page opens for guests only when the guest switch is on', function () {
    config(['site.game.guest_demo' => true]);

    $this->get('/play')->assertOk()->assertInertia(fn ($page) => $page
        ->component('play')->where('guest', true)->where('state', null)->has('bots', 4));
});

test('play page text has no demo wording for signed-in players', function () {
    $html = $this->actingAs(richUser())->get('/play')->assertOk()->getContent();

    expect(strtolower($html))->not->toContain('demo');
});

test('game api needs login', function () {
    $this->getJson('/api/game/state')->assertUnauthorized();
    $this->postJson('/api/game/purchase', ['item' => 'hull'])->assertUnauthorized();
});

test('state lists catalog with free items owned', function () {
    $user = richUser();
    $state = $this->actingAs($user)->getJson('/api/game/state')->assertOk()->json();

    $items = collect($state['items'])->keyBy('key');
    expect($state['balance'])->toBe(5000)
        ->and($items['blaster']['level'])->toBe(1)
        ->and($items['scatter']['level'])->toBe(0)
        ->and($items['hull']['next_price'])->toBe(150)
        ->and($state['loadout']['weapon'])->toBe('blaster');
});

test('buying an upgrade debits the wallet with a row and raises the level', function () {
    $user = richUser();

    $state = $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'hull'])->assertOk()->json();
    expect($state['balance'])->toBe(4850)
        ->and(collect($state['items'])->firstWhere('key', 'hull')['level'])->toBe(1)
        ->and(collect($state['items'])->firstWhere('key', 'hull')['next_price'])->toBe(300);

    $tx = $user->walletTransactions()->latest('id')->first();
    expect($tx->amount)->toBe(-150)->and($tx->type)->toBe('spend')->and($tx->description)->toContain('Hull Plating level 1');
});

test('upgrade stops at max level', function () {
    $user = richUser(100000);
    foreach (range(1, 5) as $i) {
        $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'hull'])->assertOk();
    }
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'hull'])->assertUnprocessable();
});

test('weapon can be bought once and equipped only when owned', function () {
    $user = richUser();

    $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'weapon', 'item' => 'scatter'])->assertUnprocessable();
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'scatter'])->assertOk();
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'scatter'])->assertUnprocessable();
    $state = $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'weapon', 'item' => 'scatter'])->assertOk()->json();

    expect($state['loadout']['weapon'])->toBe('scatter')->and($state['balance'])->toBe(4400);
});

test('skin cannot be equipped into the weapon slot', function () {
    $user = richUser();
    $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'weapon', 'item' => 'prospector'])->assertUnprocessable();
});

test('not enough balance is refused and nothing changes', function () {
    $user = richUser(100);

    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'seekers'])
        ->assertUnprocessable()->assertJsonValidationErrors('item');
    expect($user->fresh()->balance)->toBe(100)->and($user->walletTransactions()->count())->toBe(0);
});

test('extra lives are bought, limited and spent by the server', function () {
    $user = richUser();
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'extra_life'])->assertOk();
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'extra_life'])->assertOk();

    $runId = $this->actingAs($user)->postJson('/api/game/runs')->assertOk()->json('run_id');
    $this->actingAs($user)->postJson("/api/game/runs/{$runId}/life")->assertOk()->assertJson(['extra_lives' => 1]);
    $this->actingAs($user)->postJson("/api/game/runs/{$runId}/life")->assertOk()->assertJson(['extra_lives' => 0]);
    $this->actingAs($user)->postJson("/api/game/runs/{$runId}/life")->assertUnprocessable();
});

test('finished run goes to the leaderboard next to the rival ladder', function () {
    $user = richUser();
    $runId = $this->actingAs($user)->postJson('/api/game/runs')->json('run_id');
    GameRun::whereKey($runId)->update(['started_at' => now()->subMinutes(4)]);

    $result = $this->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 12000, 'wave' => 8, 'kills' => 140, 'duration' => 240,
        'bots' => [['key' => 'vex', 'score' => 15000], ['key' => 'rook', 'score' => 5000], ['key' => 'fake', 'score' => 1]],
    ])->assertOk()->json();

    // Vex-7 raised to 15000 by this run, Wren 13120 from the ladder; Rook keeps its ladder score.
    expect($result['saved'])->toBeTrue()->and($result['best_score'])->toBe(12000)->and($result['rank'])->toBe(3);

    $board = $this->getJson('/api/game/leaderboard')->assertOk()->json();
    expect($board)->toHaveCount(count(Site::get('game.ladder')) + 1)
        ->and($board[0])->toMatchArray(['name' => 'Vex-7', 'score' => 15000, 'is_bot' => true])
        ->and($board[1])->toMatchArray(['name' => 'Wren', 'is_bot' => true])
        ->and($board[2])->toMatchArray(['score' => 12000, 'is_bot' => false])
        ->and(collect($board)->firstWhere('name', 'Rook')['score'])->toBe(6080);
});

test('the leaderboard shows the rival ladder before anyone has played', function () {
    $board = $this->getJson('/api/game/leaderboard')->assertOk()->json();

    expect($board)->toHaveCount(10)
        ->and(collect($board)->every(fn (array $entry) => $entry['is_bot']))->toBeTrue()
        ->and(collect($board)->pluck('score')->all())->toBe(collect($board)->pluck('score')->sortDesc()->values()->all());
});

test('implausible score and double finish are rejected', function () {
    $user = richUser();
    $runId = $this->actingAs($user)->postJson('/api/game/runs')->json('run_id');
    GameRun::whereKey($runId)->update(['started_at' => now()->subSeconds(30)]);

    $this->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 10_000_000, 'wave' => 3, 'kills' => 10, 'duration' => 30,
    ])->assertUnprocessable();

    $this->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 900, 'wave' => 2, 'kills' => 10, 'duration' => 3000,
    ])->assertOk();
    expect(GameRun::find($runId)->duration)->toBeLessThanOrEqual(36);

    $this->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 900, 'wave' => 2, 'kills' => 10, 'duration' => 30,
    ])->assertUnprocessable();
});

test('very short runs are not ranked', function () {
    $user = richUser();
    $runId = $this->actingAs($user)->postJson('/api/game/runs')->json('run_id');

    $result = $this->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 100, 'wave' => 1, 'kills' => 1, 'duration' => 3,
    ])->assertOk()->json();

    expect($result['saved'])->toBeFalse()->and($result['best_score'])->toBe(0);
});

test('runs of other users are not accessible', function () {
    $owner = richUser();
    $runId = $this->actingAs($owner)->postJson('/api/game/runs')->json('run_id');

    $this->actingAs(richUser())->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 1, 'wave' => 1, 'kills' => 1, 'duration' => 30,
    ])->assertNotFound();
});

/**
 * Start a run that began $seconds ago and finish it with the given result.
 *
 * @param  array<string, mixed>  $result
 */
function finishRun(User $user, array $result, int $seconds = 240): array
{
    $runId = test()->actingAs($user)->postJson('/api/game/runs')->json('run_id');
    GameRun::whereKey($runId)->update(['started_at' => now()->subSeconds($seconds)]);

    return test()->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'wave' => 5, 'kills' => 80, 'duration' => $seconds, ...$result,
    ])->assertOk()->json();
}

function earnConfig(float $rate = 0.4, int $perRun = 60, int $perDay = 300): void
{
    config(['site.game.earn' => ['shards_per_crystal' => $rate, 'per_run_max' => $perRun, 'per_day_max' => $perDay]]);
}

test('a ranked run credits earned shards from the collected crystals', function () {
    earnConfig();
    $user = richUser(0);

    $result = finishRun($user, ['score' => 6000, 'crystals' => 80]);

    expect($result['crystals'])->toBe(80)
        ->and($result['earned'])->toBe(32)
        ->and($result['earn_capped'])->toBeNull()
        ->and($result['state']['balance'])->toBe(32)
        ->and($user->fresh()->balance)->toBe(32);

    $row = $user->walletTransactions()->latest('id')->first();
    expect($row->source)->toBe(WalletTransaction::EARNED)
        ->and($row->type)->toBe('run_reward')
        ->and($row->order_id)->toBeNull()
        ->and(GameRun::latest('id')->first()->earned)->toBe(32);
});

test('earned shards are capped per run', function () {
    earnConfig(perRun: 60);
    $user = richUser(0);

    $result = finishRun($user, ['score' => 20000, 'crystals' => 400], 600);

    expect($result['earned'])->toBe(60)->and($result['earn_capped'])->toBe('run');
});

test('earned shards are capped per UTC day and the cap resets the next day', function () {
    earnConfig(perRun: 60, perDay: 100);
    $user = richUser(0);

    expect(finishRun($user, ['score' => 20000, 'crystals' => 400], 600)['earned'])->toBe(60);
    $second = finishRun($user, ['score' => 20000, 'crystals' => 400], 600);
    expect($second['earned'])->toBe(40)->and($second['earn_capped'])->toBe('day');
    $third = finishRun($user, ['score' => 20000, 'crystals' => 400], 600);
    expect($third['earned'])->toBe(0)->and($third['earn_capped'])->toBe('day');
    expect($user->fresh()->balance)->toBe(100);

    $this->travel(1)->days();
    expect(finishRun($user, ['score' => 20000, 'crystals' => 400], 600)['earned'])->toBe(60);
});

test('forged crystal counts are clipped by duration and score', function () {
    earnConfig(rate: 1, perRun: 10000, perDay: 100000);
    config(['site.game.run.max_crystals_per_second' => 3, 'site.game.run.score_per_crystal' => 5]);
    $user = richUser(0);

    // Score allows 200 crystals, 100 seconds allow 300: 200 are kept.
    expect(finishRun($user, ['score' => 1000, 'crystals' => 99999], 100)['crystals'])->toBe(200);
    // Score allows 2000 crystals, 30 seconds allow 90.
    expect(finishRun($user, ['score' => 10000, 'crystals' => 99999], 30)['crystals'])->toBe(90);
    // Negative values are refused.
    $runId = $this->actingAs($user)->postJson('/api/game/runs')->json('run_id');
    $this->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 100, 'wave' => 1, 'kills' => 1, 'duration' => 30, 'crystals' => -5,
    ])->assertUnprocessable();

    expect($user->fresh()->balance)->toBe(290);
});

test('a forged score is rejected and earns nothing', function () {
    earnConfig();
    $user = richUser(0);
    $runId = $this->actingAs($user)->postJson('/api/game/runs')->json('run_id');
    GameRun::whereKey($runId)->update(['started_at' => now()->subSeconds(30)]);

    $this->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 10_000_000, 'wave' => 3, 'kills' => 10, 'duration' => 30, 'crystals' => 1000,
    ])->assertUnprocessable();

    expect($user->fresh()->balance)->toBe(0)->and($user->walletTransactions()->count())->toBe(0);
});

test('short unranked runs and guests earn nothing', function () {
    earnConfig();
    $user = richUser(0);
    $runId = $this->actingAs($user)->postJson('/api/game/runs')->json('run_id');

    $result = $this->actingAs($user)->postJson("/api/game/runs/{$runId}/finish", [
        'score' => 100, 'wave' => 1, 'kills' => 3, 'duration' => 5, 'crystals' => 10,
    ])->assertOk()->json();
    expect($result['saved'])->toBeFalse()->and($result['earned'])->toBe(0);

    auth()->logout();
    $this->postJson("/api/game/runs/{$runId}/finish", ['score' => 1, 'wave' => 1, 'kills' => 1, 'duration' => 30, 'crystals' => 10])
        ->assertUnauthorized();
    expect(WalletTransaction::count())->toBe(0);
});

test('earned shards never touch orders or invoices', function () {
    earnConfig();
    $user = richUser(0);
    finishRun($user, ['score' => 6000, 'crystals' => 80]);

    expect(Invoice::count())->toBe(0)
        ->and($user->orders()->count())->toBe(0)
        ->and(WalletTransaction::where('source', WalletTransaction::PURCHASED)->count())->toBe(0);
});

test('hangar spending is stored with source spent', function () {
    $user = richUser();
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'magnet'])->assertOk();

    expect($user->walletTransactions()->first()->source)->toBe(WalletTransaction::SPENT);
});

test('ship level rewards are granted once at the milestones', function () {
    config(['site.game.ship_levels' => [5 => ['coins' => 150], 10 => ['item' => 'bonewhite']]]);
    $user = richUser(100000);

    foreach (['magnet', 'magnet', 'magnet', 'magnet'] as $key) {
        $this->actingAs($user)->postJson('/api/game/purchase', ['item' => $key])->assertOk();
    }
    $state = $this->actingAs($user)->getJson('/api/game/state')->json();
    expect($state['ship']['level'])->toBe(4)->and($state['ship']['milestones'][0]['claimed'])->toBeFalse();

    $before = $user->fresh()->balance;
    $state = $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'magnet'])->assertOk()->json();
    expect($state['ship']['level'])->toBe(5)
        ->and($state['ship']['milestones'][0])->toMatchArray(['level' => 5, 'claimed' => true])
        ->and($state['balance'])->toBe($before - 800 + 150);

    // Calling again never pays twice.
    $this->actingAs($user)->getJson('/api/game/state')->assertOk();
    app(GameService::class)->grantLevelRewards($user);
    expect(GameLevelReward::where('user_id', $user->id)->count())->toBe(1)
        ->and($user->walletTransactions()->where('type', 'level_reward')->count())->toBe(1)
        ->and($user->walletTransactions()->where('type', 'level_reward')->first()->source)->toBe(WalletTransaction::EARNED);

    foreach (range(1, 5) as $i) {
        $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'thrusters'])->assertOk();
    }
    $items = collect($this->actingAs($user)->getJson('/api/game/state')->json('items'))->keyBy('key');
    expect($items['bonewhite']['level'])->toBe(1)->and($items['bonewhite']['next_price'])->toBeNull();
});

test('a reward skin that is already owned is paid out at its price', function () {
    config(['site.game.ship_levels' => [1 => ['item' => 'bonewhite']]]);
    $user = richUser(10000);
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'bonewhite'])->assertOk();

    $state = $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'magnet'])->assertOk()->json();

    expect($state['balance'])->toBe(10000 - 600 - 100 + 600);
});

test('new skins are bought and equipped, with trail and flash colours', function (string $skin) {
    $user = richUser();

    $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'skin', 'item' => $skin])->assertUnprocessable();
    $state = $this->actingAs($user)->postJson('/api/game/purchase', ['item' => $skin])->assertOk()->json();
    $item = collect($state['items'])->firstWhere('key', $skin);
    expect($item['level'])->toBe(1)->and($item['trail'])->toStartWith('#')->and($item['flash'])->toStartWith('#')
        ->and($item['price'])->toBeGreaterThanOrEqual(300)->toBeLessThanOrEqual(900);

    $state = $this->actingAs($user)->postJson('/api/game/equip', ['slot' => 'skin', 'item' => $skin])->assertOk()->json();
    expect($state['loadout']['skin'])->toBe($skin)->and($state['balance'])->toBe(5000 - $item['price']);
})->with(['stormcell', 'verdant', 'bonewhite', 'goldrush', 'nightshift', 'rustbelt']);

test('reactor and salvage upgrades are bought by level', function () {
    $user = richUser(100000);

    foreach (range(1, 5) as $i) {
        $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'reactor'])->assertOk();
    }
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'reactor'])->assertUnprocessable();
    foreach (range(1, 3) as $i) {
        $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'salvage'])->assertOk();
    }
    $this->actingAs($user)->postJson('/api/game/purchase', ['item' => 'salvage'])->assertUnprocessable();

    $state = $this->actingAs($user)->getJson('/api/game/state')->json();
    expect($state['loadout']['upgrades'])->toMatchArray(['reactor' => 5, 'salvage' => 3])
        ->and(collect($state['items'])->firstWhere('key', 'reactor')['stat'])->toBe('damage_pct')
        ->and(collect($state['items'])->firstWhere('key', 'salvage')['stat'])->toBe('salvage_pct');
});
