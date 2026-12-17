<?php

namespace App\Services\Game;

use App\Models\Game\GameBotResult;
use App\Models\Game\GameItem;
use App\Models\Game\GameLevelReward;
use App\Models\Game\GameProfile;
use App\Models\Game\GameRun;
use App\Models\User;
use App\Models\WalletTransaction;
use App\Services\Wallet;
use App\Support\Site;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use RuntimeException;

/**
 * Server side of the game: catalog, purchases with the virtual currency, loadout,
 * runs, Shards earned in play, ship level rewards, extra lives and the leaderboard.
 * The client never decides prices, balances or rewards.
 */
class GameService
{
    private const PROFILE_DEFAULTS = ['weapon' => 'blaster', 'skin' => 'prospector', 'extra_lives' => 0, 'best_score' => 0];

    /** Wallet row types of Shards earned in play (source "earned"). */
    public const RUN_REWARD = 'run_reward';

    public const LEVEL_REWARD = 'level_reward';

    public function __construct(private readonly Wallet $wallet) {}

    public function progress(): GameProgress
    {
        return app(GameProgress::class);
    }

    /**
     * @return array<string, array<string, mixed>>
     */
    public function catalog(): array
    {
        $items = [];
        foreach (Site::get('game.items', []) as $item) {
            $items[$item['key']] = $item;
        }
        foreach ($this->awardSkins() as $item) {
            $items[$item['key']] ??= $item;
        }

        return $items;
    }

    /**
     * Skins that are never sold: honours skins (achievements) and season skins (season track).
     * They join the catalog as skins with `award` set and no price; the purchase API rejects them.
     *
     * @return list<array<string, mixed>>
     */
    public function awardSkins(): array
    {
        $achievements = (array) Site::get('game.achievements', []);
        $ranks = (array) ($achievements['ranks'] ?? []);
        $titles = collect($achievements['list'] ?? [])->pluck('title', 'key');
        $skins = [];
        foreach ($achievements['honours'] ?? [] as $h) {
            $unlock = $h['unlock'];
            $condition = match (true) {
                isset($unlock['achievement']) => ($titles[$unlock['achievement']] ?? $unlock['achievement']).' at '.($ranks[$unlock['rank']] ?? $unlock['rank']),
                isset($unlock['any']) => 'Any '.$unlock['count'].' achievements at '.($ranks[$unlock['any']] ?? $unlock['any']),
                default => 'All '.$titles->count().' achievements at '.($ranks[$unlock['all']] ?? $unlock['all']),
            };
            $skins[] = [...$h, 'type' => 'skin', 'award' => 'honour', 'condition' => $condition];
        }

        $season = (array) Site::get('game.season', []);
        foreach ($season['skins'] ?? [] as $skin) {
            $step = collect($season['track'] ?? [])->first(fn (array $s) => ($s['reward']['skin'] ?? null) === $skin['key']);
            $skins[] = [...$skin, 'type' => 'skin', 'award' => 'season',
                'condition' => ($season['name'] ?? 'Season').($step ? ', track step '.$step['step'] : '')];
        }

        return $skins;
    }

    /**
     * @return array<string, mixed>|null
     */
    public function item(string $key): ?array
    {
        return $this->catalog()[$key] ?? null;
    }

    public function profile(User $user): GameProfile
    {
        return GameProfile::query()->firstOrCreate(['user_id' => $user->id], self::PROFILE_DEFAULTS);
    }

    /**
     * Owned items: key => level. Free items are always owned.
     *
     * @return array<string, int>
     */
    public function owned(User $user): array
    {
        $owned = GameItem::query()->where('user_id', $user->id)->pluck('level', 'item_key')->map(fn ($l) => (int) $l)->all();
        foreach ($this->catalog() as $key => $item) {
            if (! isset($item['award']) && in_array($item['type'], ['weapon', 'skin', 'perk'], true) && (int) ($item['price'] ?? 0) === 0) {
                $owned[$key] = max(1, $owned[$key] ?? 0);
            }
        }

        return $owned;
    }

    /**
     * Price of the next purchase of an item, or null if it cannot be bought any more.
     */
    public function nextPrice(array $item, int $ownedLevel, int $extraLives): ?int
    {
        if (isset($item['award'])) {
            return null;
        }

        return match ($item['type']) {
            'upgrade' => $item['prices'][$ownedLevel] ?? null,
            'life' => $extraLives < (int) $item['max_stock'] ? (int) $item['price'] : null,
            default => $ownedLevel > 0 ? null : (int) $item['price'],
        };
    }

    /**
     * Everything the game and the hangar need.
     *
     * @return array<string, mixed>
     */
    public function state(User $user): array
    {
        $this->grantLevelRewards($user);
        $profile = $this->profile($user);
        $owned = $this->owned($user);

        $items = [];
        foreach ($this->catalog() as $key => $item) {
            $level = $owned[$key] ?? 0;
            $next = $this->nextPrice($item, $level, $profile->extra_lives);
            $items[] = [
                'key' => $key,
                'type' => $item['type'],
                'title' => $item['title'],
                'description' => $item['description'],
                'level' => $level,
                'max_level' => $item['type'] === 'upgrade' ? count($item['prices']) : 1,
                'next_price' => $next,
                'price' => $item['type'] === 'upgrade' ? (int) $item['prices'][0] : (int) ($item['price'] ?? 0),
                'color' => $item['color'] ?? null,
                'accent' => $item['accent'] ?? null,
                'trail' => $item['trail'] ?? null,
                'flash' => $item['flash'] ?? null,
                'stat' => $item['stat'] ?? null,
                'per_level' => $item['per_level'] ?? null,
                // honour / season: earned only, never sold; condition = how to get it
                'award' => $item['award'] ?? null,
                'condition' => $item['condition'] ?? null,
            ];
        }

        $progress = $this->progress();
        $titles = $progress->ownedTitles($user);
        $trails = $progress->trails($user);
        $trail = collect($trails)->first(fn (array $t) => $t['owned'] && $t['key'] === $profile->trail);

        return [
            'balance' => (int) $user->fresh()->balance,
            'items' => $items,
            'loadout' => [
                'weapon' => $profile->weapon,
                'skin' => $profile->skin,
                // equipped trail colour (null = the skin's own trail) and title label
                'trail' => $trail['color'] ?? null,
                'title' => $titles[$profile->title] ?? null,
                'perks' => array_values(array_filter(
                    array_keys($owned),
                    fn ($k) => ($this->catalog()[$k]['type'] ?? null) === 'perk',
                )),
                'upgrades' => array_filter(
                    $owned,
                    fn ($l, $k) => ($this->catalog()[$k]['type'] ?? null) === 'upgrade',
                    ARRAY_FILTER_USE_BOTH,
                ),
            ],
            'extra_lives' => $profile->extra_lives,
            'best_score' => $profile->best_score,
            'titles' => collect($titles)->map(fn (string $label, string $key) => ['key' => $key, 'label' => $label])->values()->all(),
            'title' => isset($titles[$profile->title]) ? $profile->title : null,
            'trails' => $trails,
            'trail' => $trail['key'] ?? null,
            'ship' => $this->ship($user, $owned),
            'earn' => [
                'per_run_max' => (int) Site::get('game.earn.per_run_max'),
                'per_day_max' => (int) Site::get('game.earn.per_day_max'),
                'today' => $this->earnedToday($user),
            ],
        ];
    }

    /**
     * Ship level = sum of the levels of all upgrades.
     *
     * @param  array<string, int>  $owned
     */
    public function shipLevel(array $owned): int
    {
        $level = 0;
        foreach ($this->catalog() as $key => $item) {
            if ($item['type'] === 'upgrade') {
                $level += $owned[$key] ?? 0;
            }
        }

        return $level;
    }

    /**
     * Ship level, its maximum and the milestones with their fixed rewards.
     *
     * @param  array<string, int>  $owned
     * @return array{level: int, max_level: int, milestones: list<array{level: int, reward: string, claimed: bool}>}
     */
    public function ship(User $user, array $owned): array
    {
        $max = 0;
        foreach ($this->catalog() as $item) {
            if ($item['type'] === 'upgrade') {
                $max += count($item['prices']);
            }
        }
        $claimed = GameLevelReward::query()->where('user_id', $user->id)->pluck('level')->map(fn ($l) => (int) $l)->all();

        $milestones = [];
        foreach (Site::get('game.ship_levels', []) as $at => $reward) {
            $milestones[] = ['level' => (int) $at, 'reward' => $this->rewardLabel($reward), 'claimed' => in_array((int) $at, $claimed, true)];
        }

        return ['level' => $this->shipLevel($owned), 'max_level' => $max, 'milestones' => $milestones];
    }

    /**
     * @param  array{coins?: int, item?: string}  $reward
     */
    private function rewardLabel(array $reward): string
    {
        if (isset($reward['item'])) {
            return ($this->item($reward['item'])['title'] ?? $reward['item']).' skin';
        }

        return number_format((int) ($reward['coins'] ?? 0)).' '.Site::get('coin.name');
    }

    /**
     * Grant every reached ship level reward that was not granted yet. Each milestone is stored
     * once per user (unique key), so calling this again never pays twice.
     *
     * @return list<int> milestones granted by this call
     */
    public function grantLevelRewards(User $user): array
    {
        $level = $this->shipLevel($this->owned($user));
        $claimed = GameLevelReward::query()->where('user_id', $user->id)->pluck('level')->map(fn ($l) => (int) $l)->all();
        $granted = [];

        foreach (Site::get('game.ship_levels', []) as $at => $reward) {
            $at = (int) $at;
            if ($level < $at || in_array($at, $claimed, true)) {
                continue;
            }

            try {
                DB::transaction(function () use ($user, $at, $reward) {
                    GameLevelReward::create(['user_id' => $user->id, 'level' => $at, 'reward' => $reward]);
                    $description = 'Ship level '.$at.' reward: '.$this->rewardLabel($reward);

                    $item = isset($reward['item']) ? $this->item($reward['item']) : null;
                    if ($item !== null && ($this->owned($user)[$item['key']] ?? 0) < 1) {
                        GameItem::query()->updateOrCreate(['user_id' => $user->id, 'item_key' => $item['key']], ['level' => 1]);

                        return;
                    }

                    // Shards, or the price of a skin the player already owns.
                    $coins = $item !== null ? (int) ($item['price'] ?? 0) : (int) ($reward['coins'] ?? 0);
                    if ($coins > 0) {
                        $this->wallet->earn($user, $coins, self::LEVEL_REWARD, $description, ['level' => $at]);
                    }
                });
                $granted[] = $at;
            } catch (UniqueConstraintViolationException) {
                // Granted by a parallel request.
            }
        }

        return $granted;
    }

    /**
     * Shards earned from runs today (UTC). Level rewards do not count against the daily cap.
     */
    public function earnedToday(User $user): int
    {
        return (int) WalletTransaction::query()
            ->where('user_id', $user->id)
            ->where('type', self::RUN_REWARD)
            ->where('created_at', '>=', now('UTC')->startOfDay())
            ->sum('amount');
    }

    /**
     * Crystals a run can plausibly have: each crystal adds score_per_crystal to the score, and
     * no more than max_crystals_per_second can be picked up. Forged values are clipped.
     */
    public function plausibleCrystals(int $crystals, int $duration, int $score): int
    {
        $limits = Site::get('game.run');

        return max(0, min(
            $crystals,
            $duration * (int) $limits['max_crystals_per_second'],
            intdiv($score, max(1, (int) $limits['score_per_crystal'])),
        ));
    }

    /**
     * Buy one item (or the next level of an upgrade) with the virtual currency.
     */
    public function purchase(User $user, string $key): void
    {
        $item = $this->item($key) ?? throw ValidationException::withMessages(['item' => 'Unknown item.']);
        if (isset($item['award'])) {
            throw ValidationException::withMessages(['item' => $item['award'] === 'honour'
                ? 'Honours skins cannot be bought. They are earned with achievements.'
                : 'Season skins cannot be bought. They are earned on the season track.']);
        }

        DB::transaction(function () use ($user, $key, $item) {
            $profile = GameProfile::query()->lockForUpdate()->firstOrCreate(['user_id' => $user->id], self::PROFILE_DEFAULTS);
            $level = $this->owned($user)[$key] ?? 0;
            $price = $this->nextPrice($item, $level, $profile->extra_lives);

            if ($price === null) {
                throw ValidationException::withMessages(['item' => $item['type'] === 'life'
                    ? 'You already hold the maximum number of extra lives.'
                    : 'You already own this item.']);
            }

            $label = $item['type'] === 'upgrade' ? $item['title'].' level '.($level + 1) : $item['title'];

            try {
                $this->wallet->debit($user, $price, 'spend', 'Hangar: '.$label, ['item' => $key, 'level' => $level + 1]);
            } catch (RuntimeException) {
                throw ValidationException::withMessages(['item' => 'Not enough '.Site::get('coin.name').'.']);
            }

            if ($item['type'] === 'life') {
                $profile->increment('extra_lives');

                return;
            }

            GameItem::query()->updateOrCreate(
                ['user_id' => $user->id, 'item_key' => $key],
                ['level' => $level + 1],
            );
        });

        if ($item['type'] === 'upgrade') {
            $this->grantLevelRewards($user);
        }
        if (in_array($item['type'], ['upgrade', 'weapon'], true)) {
            $this->progress()->afterHangar($user);
        }
    }

    /**
     * Equip a weapon or skin the player owns, an earned title or trail ('none' clears them).
     */
    public function equip(User $user, string $slot, string $key): void
    {
        if ($slot === 'title' || $slot === 'trail') {
            $this->equipCosmetic($user, $slot, $key);

            return;
        }

        $item = $this->item($key);
        if ($item === null || $item['type'] !== $slot || ! in_array($slot, ['weapon', 'skin'], true)) {
            throw ValidationException::withMessages(['item' => 'This item cannot be equipped here.']);
        }
        if (($this->owned($user)[$key] ?? 0) < 1) {
            throw ValidationException::withMessages(['item' => 'Unlock this item first.']);
        }

        $profile = $this->profile($user);
        $changed = $profile->{$slot} !== $key;
        $profile->update([$slot => $key]);

        if ($slot === 'skin' && $changed && $key !== self::PROFILE_DEFAULTS['skin']) {
            $this->progress()->afterHangar($user, skinEquipped: true);
        }
    }

    private function equipCosmetic(User $user, string $slot, string $key): void
    {
        if ($key !== 'none') {
            $owned = $slot === 'title'
                ? array_keys($this->progress()->ownedTitles($user))
                : collect($this->progress()->trails($user))->where('owned', true)->pluck('key')->all();
            if (! in_array($key, $owned, true)) {
                throw ValidationException::withMessages(['item' => $slot === 'title' ? 'Earn this title first.' : 'Earn this trail first.']);
            }
        }

        $this->profile($user)->update([$slot => $key === 'none' ? null : $key]);
    }

    public function startRun(User $user): GameRun
    {
        return GameRun::create([
            'user_id' => $user->id,
            'started_at' => now(),
            'weapon' => $this->profile($user)->weapon,
        ]);
    }

    /**
     * Spend one extra life during a run. The server keeps the count.
     */
    public function useLife(User $user, GameRun $run): int
    {
        return DB::transaction(function () use ($user, $run) {
            $run = GameRun::query()->lockForUpdate()->findOrFail($run->id);
            $profile = GameProfile::query()->lockForUpdate()->firstOrCreate(['user_id' => $user->id], self::PROFILE_DEFAULTS);

            if ($run->finished_at !== null) {
                throw ValidationException::withMessages(['run' => 'This run is over.']);
            }
            if ($run->lives_used >= (int) Site::get('game.run.max_extra_lives_per_run')) {
                throw ValidationException::withMessages(['run' => 'No more extra lives in this run.']);
            }
            if ($profile->extra_lives < 1) {
                throw ValidationException::withMessages(['run' => 'You have no extra lives.']);
            }

            $profile->decrement('extra_lives');
            $run->increment('lives_used');

            return $profile->extra_lives;
        });
    }

    /**
     * Save a run result and credit the Shards earned in it. The reward comes only from the
     * checked result: crystals clipped by plausibleCrystals(), then capped per run and per UTC day.
     * The per-run stats (task 07) are checked by checkRunStats(); a ranked run whose numbers all
     * pass goes into lifetime stats, missions, achievements and the season (GameProgress).
     *
     * @param  array{score: int, wave: int, kills: int, duration: int, crystals?: int, waves_cleared?: int, kills_charger?: int, boss_kills?: int, repair_kits?: int, clean_waves?: int, bots?: list<array{key: string, score: int}>}  $data
     * @return array{saved: bool, best_score: int, rank: int|null, min_seconds: int, crystals: int, earned: int, earn_capped: string|null, progress: array<string, mixed>|null}
     */
    public function finishRun(User $user, GameRun $run, array $data): array
    {
        if ($run->finished_at !== null) {
            throw ValidationException::withMessages(['run' => 'This run is already finished.']);
        }

        $serverSeconds = (int) $run->started_at->diffInSeconds(now());
        $duration = min((int) $data['duration'], $serverSeconds + 5);
        $limits = Site::get('game.run');

        if ($duration > (int) $limits['max_seconds']) {
            throw ValidationException::withMessages(['duration' => 'Run is too long.']);
        }
        $maxScore = max(1, $duration) * (int) $limits['max_score_per_second'];
        if ($data['score'] > $maxScore) {
            throw ValidationException::withMessages(['score' => 'Score is not plausible for this run.']);
        }

        $saved = $duration >= (int) $limits['min_seconds'];
        $bots = collect(Site::get('game.bots'))->keyBy('key');
        $crystals = $this->plausibleCrystals((int) ($data['crystals'] ?? 0), $duration, (int) $data['score']);

        $botScores = [];
        foreach ($data['bots'] ?? [] as $bot) {
            if ($bots->has($bot['key'])) {
                $botScores[$bot['key']] = min((int) $bot['score'], $maxScore);
            }
        }

        $outcome = DB::transaction(function () use ($run, $data, $duration, $saved, $botScores, $user, $crystals) {
            $run = GameRun::query()->lockForUpdate()->findOrFail($run->id);
            if ($run->finished_at !== null) {
                throw ValidationException::withMessages(['run' => 'This run is already finished.']);
            }
            $check = $this->checkRunStats($data, $duration, $crystals, $run->lives_used, $botScores);
            $counted = $saved && ! $check['forged'];

            $run->update([
                'finished_at' => now(),
                'score' => $saved ? $data['score'] : 0,
                'wave' => $check['stats']['wave'],
                'kills' => $check['stats']['kills'],
                'crystals' => $crystals,
                'duration' => $duration,
                'stats' => $check['stats'] + ['forged' => $check['forged'] ? 1 : 0],
                'counted' => $counted,
            ]);

            if (! $saved) {
                return ['earned' => 0, 'capped' => null, 'progress' => null];
            }

            foreach ($botScores as $key => $score) {
                GameBotResult::create(['game_run_id' => $run->id, 'bot_key' => $key, 'score' => $score]);
            }

            $profile = GameProfile::query()->lockForUpdate()->firstOrCreate(['user_id' => $user->id], self::PROFILE_DEFAULTS);
            if ($data['score'] > $profile->best_score) {
                $profile->update(['best_score' => $data['score']]);
            }

            // The profile row is locked, so parallel finishes of one user see each other's rewards.
            $reward = $this->creditRunReward($user, $run, $crystals);
            $reward['progress'] = $counted
                ? $this->progress()->recordRun($user, $check['stats'])
                : ['counted' => false, 'missions' => [], 'achievements' => [], 'season' => null, 'notices' => []];

            return $reward;
        });

        $best = $this->profile($user)->best_score;

        return [
            'saved' => $saved,
            'best_score' => $best,
            'rank' => $best > 0 ? $this->rankOf($best) : null,
            'min_seconds' => (int) $limits['min_seconds'],
            'crystals' => $crystals,
            'earned' => $outcome['earned'],
            'earn_capped' => $outcome['capped'],
            'progress' => $outcome['progress'],
        ];
    }

    /**
     * Check the per-run stats the client reports and clip each to what the run allows:
     *  - waves_cleared <= duration / min_seconds_per_wave, wave reached <= waves_cleared + 1;
     *  - kills <= duration * max_kills_per_second, chargers <= kills;
     *  - boss_kills <= wave / 5 (a Leviathan every 5th wave), clean_waves <= waves_cleared;
     *  - repair_kits <= kills and <= every enemy of the waves where kits can drop;
     *  - crystals: plausibleCrystals() (already clipped by the caller).
     * The server sets no_life_used (lives used in this run) and top_run (score above every rival
     * result of this run, all rivals reported). A run with any number above its limit is forged:
     * it is saved, but its stats are not counted for missions, achievements or the season.
     *
     * @param  array<string, mixed>  $data
     * @param  array<string, int>  $botScores
     * @return array{stats: array<string, int>, forged: bool}
     */
    public function checkRunStats(array $data, int $duration, int $crystals, int $livesUsed, array $botScores): array
    {
        $limits = Site::get('game.run');
        $forged = (int) ($data['crystals'] ?? 0) > $crystals;
        $clip = function (int $value, int $max) use (&$forged): int {
            $forged = $forged || $value > $max;

            return max(0, min($value, $max));
        };

        $wave = (int) $data['wave'];
        $cleared = $clip((int) ($data['waves_cleared'] ?? max(0, $wave - 1)), intdiv($duration, max(1, (int) ($limits['min_seconds_per_wave'] ?? 5))));
        $wave = $clip($wave, $cleared + 1);
        $wave = max($wave, $cleared);
        $kills = $clip((int) $data['kills'], $duration * (int) ($limits['max_kills_per_second'] ?? 5));

        $allRivals = count($botScores) >= min(4, count((array) Site::get('game.bots', [])));
        $score = (int) $data['score'];

        return [
            'stats' => [
                'score' => $score,
                'wave' => $wave,
                'waves_cleared' => $cleared,
                'kills' => $kills,
                'kills_charger' => $clip((int) ($data['kills_charger'] ?? 0), $kills),
                'crystals' => $crystals,
                'boss_kills' => $clip((int) ($data['boss_kills'] ?? 0), intdiv($wave, 5)),
                'repair_kits' => $clip((int) ($data['repair_kits'] ?? 0), min($kills, $this->kitsPossible($wave))),
                'clean_waves' => $clip((int) ($data['clean_waves'] ?? 0), $cleared),
                'no_life_used' => $livesUsed === 0 ? 1 : 0,
                'top_run' => $score > 0 && $allRivals && $score > max([0, ...array_values($botScores)]) ? 1 : 0,
            ],
            'forged' => $forged,
        ];
    }

    /**
     * Upper bound of repair kits up to wave $wave: kits drop only from enemies of the wave queue
     * from game.run.kits_from_wave on, so the bound is the size of those queues (planWave() in
     * resources/js/game/defs.ts: boss waves 8 + n, other waves 9 + floor(3.4 n)).
     */
    public function kitsPossible(int $wave): int
    {
        $total = 0;
        for ($n = max(1, (int) Site::get('game.run.kits_from_wave', 4)); $n <= $wave; $n++) {
            $total += $n % 5 === 0 ? 8 + $n : 9 + (int) floor($n * 3.4);
        }

        return $total;
    }

    /**
     * @return array{earned: int, capped: 'run'|'day'|null}
     */
    private function creditRunReward(User $user, GameRun $run, int $crystals): array
    {
        $earn = Site::get('game.earn');
        $raw = (int) floor($crystals * (float) $earn['shards_per_crystal'] + 1e-9);
        $perRun = min($raw, (int) $earn['per_run_max']);
        $amount = min($perRun, max(0, (int) $earn['per_day_max'] - $this->earnedToday($user)));
        $capped = $amount < $raw ? ($amount < $perRun ? 'day' : 'run') : null;

        if ($amount > 0) {
            $this->wallet->earn($user, $amount, self::RUN_REWARD, 'Run reward: '.$crystals.' crystals collected', ['run' => $run->id, 'crystals' => $crystals]);
            $run->update(['earned' => $amount]);
        }

        return ['earned' => $amount, 'capped' => $capped];
    }

    /**
     * Combined leaderboard: best score of each player and of each rival (rivals flagged is_bot).
     *
     * @return list<array{name: string, title: string|null, score: int, is_bot: bool, is_you: bool}>
     */
    public function leaderboard(?User $viewer = null, int $limit = 20): array
    {
        $titles = $this->progress()->titleCatalog();
        $players = GameProfile::query()
            ->join('users', 'users.id', '=', 'game_profiles.user_id')
            ->whereNull('users.closed_at')
            ->where('game_profiles.best_score', '>', 0)
            ->orderByDesc('game_profiles.best_score')
            ->limit($limit)
            ->get(['users.id', 'users.first_name', 'users.last_name', 'game_profiles.best_score', 'game_profiles.title'])
            ->map(fn ($row) => [
                'name' => trim($row->first_name.' '.mb_substr((string) $row->last_name, 0, 1).'.'),
                'title' => $titles[$row->title] ?? null,
                'score' => (int) $row->best_score,
                'is_bot' => false,
                'is_you' => $viewer !== null && $viewer->id === $row->id,
            ]);

        $bots = collect($this->rivalBests())
            ->map(fn (array $rival) => [
                'name' => $rival['name'],
                'title' => null,
                'score' => $rival['score'],
                'is_bot' => true,
                'is_you' => false,
            ]);

        return $players->concat($bots)->sortByDesc('score')->take($limit)->values()->all();
    }

    /**
     * Best score of every rival call sign: the ladder from the config (game.ladder) as a floor,
     * raised by what the arena rivals (game.bots) scored in finished runs.
     *
     * @return list<array{key: string, name: string, score: int}>
     */
    private function rivalBests(): array
    {
        $rivals = collect(Site::get('game.ladder', []))
            ->mapWithKeys(fn (array $row) => [$row['key'] => ['key' => $row['key'], 'name' => $row['name'], 'score' => (int) $row['score']]]);

        foreach (Site::get('game.bots') as $bot) {
            if (! $rivals->has($bot['key'])) {
                $rivals->put($bot['key'], ['key' => $bot['key'], 'name' => $bot['name'], 'score' => 0]);
            }
        }

        GameBotResult::query()
            ->selectRaw('bot_key, MAX(score) as best')
            ->groupBy('bot_key')
            ->get()
            ->each(function ($row) use ($rivals) {
                $rival = $rivals->get($row->bot_key);
                if ($rival !== null && (int) $row->best > $rival['score']) {
                    $rivals->put($row->bot_key, ['score' => (int) $row->best] + $rival);
                }
            });

        return $rivals->filter(fn (array $rival) => $rival['score'] > 0)->values()->all();
    }

    private function rankOf(int $score): int
    {
        $higherPlayers = GameProfile::query()
            ->join('users', 'users.id', '=', 'game_profiles.user_id')
            ->whereNull('users.closed_at')
            ->where('best_score', '>', $score)->count();
        $higherBots = collect($this->rivalBests())
            ->filter(fn (array $rival) => $rival['score'] > $score)->count();

        return $higherPlayers + $higherBots + 1;
    }
}
