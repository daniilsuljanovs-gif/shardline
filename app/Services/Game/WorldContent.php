<?php

namespace App\Services\Game;

use App\Models\User;
use App\Support\Site;
use Carbon\CarbonImmutable;

/**
 * Shapes the missions, achievements and season definitions (content/*.php) for the pages.
 * `progress` is null for guests; for players it is filled from the server-side counters.
 * Daily and weekly missions are picked by date, the same for everyone (UTC).
 */
class WorldContent
{
    /**
     * @return list<array<string, mixed>>
     */
    public function dailyMissions(?CarbonImmutable $day = null): array
    {
        $day ??= CarbonImmutable::now('UTC');

        return $this->pick('daily', (int) Site::get('game.missions.daily_count', 3), 'd'.$day->format('Y-m-d'));
    }

    /**
     * @return list<array<string, mixed>>
     */
    public function weeklyMissions(?CarbonImmutable $day = null): array
    {
        $day ??= CarbonImmutable::now('UTC');

        return $this->pick('weekly', (int) Site::get('game.missions.weekly_count', 2), 'w'.$day->format('o-W'));
    }

    /**
     * @return array<string, mixed>
     */
    public function missions(?User $user = null): array
    {
        $now = CarbonImmutable::now('UTC');
        $shape = fn (array $m): array => [
            'key' => $m['key'],
            'title' => $m['title'],
            'description' => $m['description'] ?? null,
            'target' => (int) $m['target'],
            'reward' => $m['reward'],
            'progress' => null,
            'locked' => false,
        ];

        $progress = $user ? $this->progress() : null;
        $career = $progress?->careerProgress($user) ?? [];
        $withProgress = fn (string $period) => function (array $m) use ($shape, $progress, $user, $period, $now, $career): array {
            $line = $shape($m);
            if ($progress !== null && $user !== null) {
                if ($period === 'career') {
                    $line['progress'] = ['value' => $career[$m['key']]['value'], 'done' => $career[$m['key']]['done']];
                    $line['locked'] = $career[$m['key']]['locked'];
                } else {
                    $line['progress'] = $progress->missionProgress($user, $period, $m, $now);
                }
            }

            return $line;
        };

        return [
            'resets' => [
                'daily_at' => $now->addDay()->startOfDay()->toIso8601String(),
                'weekly_at' => $now->startOfWeek()->addWeek()->toIso8601String(),
            ],
            'daily' => array_map($withProgress('daily'), $this->dailyMissions($now)),
            'weekly' => array_map($withProgress('weekly'), $this->weeklyMissions($now)),
            'career' => array_map($withProgress('career'), (array) Site::get('game.missions.career', [])),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function achievements(?User $user = null): array
    {
        $config = (array) Site::get('game.achievements', []);
        $rankRewards = $config['rank_rewards'] ?? [];
        $maxUpgradeLevels = collect(Site::get('game.items', []))
            ->where('type', 'upgrade')->sum(fn (array $item): int => count($item['prices']));

        $progress = $user ? $this->progress()->achievementProgress($user) : null;
        $owned = $user ? app(GameService::class)->owned($user) : null;

        $list = array_map(function (array $a) use ($config, $rankRewards, $maxUpgradeLevels, $progress): array {
            $tiers = [];
            foreach (array_keys($config['ranks']) as $i => $rank) {
                $target = $a['tiers'][$i] === 'all' ? $maxUpgradeLevels : (int) $a['tiers'][$i];
                $tiers[] = ['rank' => $rank, 'target' => $target, 'reward_label' => $this->rankRewardLabel($rank, $rankRewards[$rank] ?? null, $a)];
            }

            return [
                'key' => $a['key'],
                'group' => $a['group'],
                'title' => $a['title'],
                'description' => $a['description'],
                'silver_title' => $a['silver_title'],
                'badge' => $this->publicImage($a['badge'] ?? '/img/achievements/ach-'.$a['key'].'.webp'),
                'tiers' => $tiers,
                'progress' => $progress[$a['key']] ?? null,
            ];
        }, $config['list'] ?? []);

        $titles = collect($config['list'] ?? [])->pluck('title', 'key');
        $honours = array_map(fn (array $h): array => [
            'key' => $h['key'],
            'title' => $h['title'],
            'description' => $h['description'],
            'condition_label' => $this->conditionLabel($h['unlock'], $titles->all(), $config['ranks']),
            'color' => $h['color'],
            'accent' => $h['accent'],
            'trail' => $h['trail'],
            'owned' => $owned === null ? null : ($owned[$h['key']] ?? 0) > 0,
        ], $config['honours'] ?? []);

        return [
            'ranks' => $config['ranks'],
            'groups' => array_values(array_unique(array_column($list, 'group'))),
            'list' => $list,
            'honours' => $honours,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public function season(?User $user = null): array
    {
        $season = (array) Site::get('game.season', []);

        return [
            'key' => $season['key'],
            'name' => $season['name'],
            'ends' => $season['ends'],
            'theme' => $season['theme'],
            'image' => $this->publicImage($season['image'] ?? null),
            'carries_over' => $season['carries_over'],
            'track' => array_map(fn (array $step): array => [
                'step' => $step['step'],
                'points' => $step['points'],
                'reward' => $step['reward'],
                'reward_label' => $this->rewardLabel($step['reward'], $season),
            ], $season['track']),
            'next' => $season['next'],
            'progress' => $user ? $this->progress()->seasonProgress($user) : null,
        ];
    }

    private function progress(): GameProgress
    {
        return app(GameProgress::class);
    }

    /**
     * Human label of a fixed reward, e.g. "150 Shards", "Title: Dockhand", "2 Extra Lives".
     *
     * @param  array<string, mixed>  $reward
     * @param  array<string, mixed>  $season
     */
    public function rewardLabel(array $reward, array $season = []): string
    {
        $coin = (string) Site::get('coin.name');
        $parts = [];
        if (isset($reward['coins'])) {
            $parts[] = number_format((int) $reward['coins']).' '.$coin;
        }
        if (isset($reward['title']) && is_string($reward['title'])) {
            $parts[] = 'Title: '.$reward['title'];
        }
        if (isset($reward['trail'])) {
            $parts[] = $season['trails'][$reward['trail']]['title'] ?? 'Trail';
        }
        if (isset($reward['lives'])) {
            $parts[] = $reward['lives'].' Extra '.((int) $reward['lives'] === 1 ? 'Life' : 'Lives');
        }
        if (isset($reward['skin'])) {
            $skin = collect($season['skins'] ?? [])->firstWhere('key', $reward['skin']);
            $parts[] = ($skin['title'] ?? $reward['skin']).' skin';
        }

        return implode(' + ', $parts);
    }

    /**
     * @param  array<string, mixed>|null  $reward
     * @param  array<string, mixed>  $achievement
     */
    private function rankRewardLabel(string $rank, ?array $reward, array $achievement): string
    {
        if ($reward === null) {
            return 'Counts toward honours skins';
        }
        if (($reward['title'] ?? false) === true) {
            $reward['title'] = $achievement['silver_title'];
        }

        return $this->rewardLabel($reward);
    }

    /**
     * @param  array<string, mixed>  $unlock
     * @param  array<string, string>  $titles
     * @param  array<string, string>  $ranks
     */
    private function conditionLabel(array $unlock, array $titles, array $ranks): string
    {
        if (isset($unlock['achievement'])) {
            return $titles[$unlock['achievement']].' '.$ranks[$unlock['rank']];
        }
        if (isset($unlock['any'])) {
            return 'Any '.$unlock['count'].' achievements at '.$ranks[$unlock['any']];
        }

        return 'All '.count($titles).' achievements at '.$ranks[$unlock['all']];
    }

    /**
     * The path when the file exists in public/, otherwise null (the page then draws its own fallback).
     */
    private function publicImage(?string $path): ?string
    {
        return $path !== null && is_file(public_path(ltrim($path, '/'))) ? $path : null;
    }

    /**
     * Deterministic pick from a pool: same result for everyone on the same day or week.
     *
     * @return list<array<string, mixed>>
     */
    private function pick(string $pool, int $count, string $seed): array
    {
        $items = (array) Site::get('game.missions.'.$pool, []);
        usort($items, fn (array $a, array $b): int => crc32($seed.$a['key']) <=> crc32($seed.$b['key']));

        return array_slice($items, 0, $count);
    }
}
