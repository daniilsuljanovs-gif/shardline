import { usePage } from '@inertiajs/react';
import {
    Award,
    Check,
    Crosshair,
    Gem,
    Lock,
    Swords,
    Trophy,
    Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useState } from 'react';
import PageHead from '@/components/page-head';
import {
    ProgressBar,
    SignInHint,
    TintedDrone,
    WorldIntro,
    rankColors,
} from '@/components/world/world-ui';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Achievement, Achievements, Honour, RankKey } from '@/types/world';

const groupIcons: Record<string, LucideIcon> = {
    Combat: Swords,
    Prospecting: Gem,
    Rivals: Trophy,
    Skill: Crosshair,
    Hangar: Wrench,
};

const rankOrder: RankKey[] = ['bronze', 'silver', 'gold', 'diamond'];

function reachedIndex(achievement: Achievement): number {
    const rank = achievement.progress?.rank;

    return rank ? rankOrder.indexOf(rank) : -1;
}

/** What a rank gives, read from the first achievement ("Title: X" becomes "a title"). */
function rankLegend(list: Achievement[]): Record<RankKey, string> {
    const legend = {} as Record<RankKey, string>;
    for (const tier of list[0]?.tiers ?? []) {
        legend[tier.rank] = tier.reward_label.replace(/Title: .+$/, 'a title');
    }

    return legend;
}

export default function AchievementsPage({
    achievements,
}: {
    achievements: Achievements;
}) {
    const { site } = usePage().props;
    const { ranks, groups, list, honours } = achievements;
    const legend = rankLegend(list);

    return (
        <>
            <PageHead
                title="Achievements and honours skins"
                description={`${list.length} achievements in ${site.name}, each with Bronze, Silver, Gold and Diamond ranks. Rewards in ${site.coin.name}, titles and ${honours.length} honours skins that cannot be bought.`}
            />

            <WorldIntro
                title="Achievements"
                intro="Lifetime goals that every finished run adds to. Each one has four ranks with fixed targets. Bronze and Silver pay out when you reach them, Gold and Diamond count toward the honours skins."
                current="/achievements"
            />

            <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
                <dl className="grid gap-px border border-seam bg-seam sm:grid-cols-2 lg:grid-cols-4">
                    {rankOrder.map((rank) => (
                        <div key={rank} className="bg-basalt px-5 py-4">
                            <dt className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-wide uppercase">
                                <span
                                    className="size-3 rotate-45"
                                    style={{
                                        backgroundColor: rankColors[rank],
                                    }}
                                    aria-hidden="true"
                                />
                                <span style={{ color: rankColors[rank] }}>
                                    {ranks[rank]}
                                </span>
                            </dt>
                            <dd className="mt-1 text-[0.9375rem] text-haze">
                                {legend[rank]}
                            </dd>
                        </div>
                    ))}
                </dl>

                <div className="mt-8">
                    <SignInHint text="Every target and reward is listed below. Sign in to see the ranks you have reached and how far the next one is." />
                </div>

                {groups.map((group) => {
                    const items = list.filter((a) => a.group === group);
                    const Icon = groupIcons[group] ?? Award;

                    return (
                        <section
                            key={group}
                            aria-labelledby={`group-${group}`}
                            className="grid gap-x-10 border-b border-seam pt-12 lg:grid-cols-12"
                        >
                            <h2
                                id={`group-${group}`}
                                className="flex items-center gap-3 self-start text-4xl uppercase sm:text-5xl lg:sticky lg:text-[clamp(1.75rem,3.1vw,2.6rem)] lg:top-24 lg:col-span-3 lg:pt-8"
                            >
                                <Icon
                                    className="size-7 shrink-0 text-amber"
                                    aria-hidden="true"
                                />
                                {group}
                            </h2>
                            <div className="divide-y divide-seam lg:col-span-9">
                                {items.map((achievement) => (
                                    <AchievementCard
                                        key={achievement.key}
                                        achievement={achievement}
                                        ranks={ranks}
                                        icon={Icon}
                                    />
                                ))}
                            </div>
                        </section>
                    );
                })}
            </div>

            <Honours honours={honours} coin={site.coin.name} />
        </>
    );
}

function Badge({
    icon: Icon,
    rank,
    image,
    locked,
}: {
    icon: LucideIcon;
    rank: RankKey | null;
    image: string | null;
    locked: boolean;
}) {
    const metal = rank ? rankColors[rank] : null;

    if (image) {
        // the badge art; the reached rank shows as a coloured glow, not reached yet is dimmed
        return (
            <span className="relative size-20 shrink-0" aria-hidden="true">
                <span
                    className="absolute inset-1 rounded-full"
                    style={{
                        background: `radial-gradient(circle at 50% 40%, ${metal ?? '#9aa5c0'}40, rgb(29 35 54 / 0.9) 70%)`,
                        boxShadow: `inset 0 0 0 1px ${metal ?? '#9aa5c0'}55`,
                    }}
                />
                <img
                    src={image}
                    alt=""
                    width={128}
                    height={128}
                    loading="lazy"
                    className={cn(
                        'relative size-20 object-contain',
                        locked && 'opacity-85 saturate-[0.35] brightness-125',
                    )}
                    style={
                        metal
                            ? { filter: `drop-shadow(0 0 12px ${metal}aa)` }
                            : undefined
                    }
                />
                {metal && (
                    <span
                        className="absolute right-0 bottom-0 size-4 border-2 border-basalt"
                        style={{ backgroundColor: metal }}
                    />
                )}
            </span>
        );
    }

    return (
        <span
            className="relative flex size-16 shrink-0 items-center justify-center"
            aria-hidden="true"
        >
            <span
                className="absolute inset-0 [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"
                style={{ backgroundColor: metal ?? '#2e3753' }}
            />
            <span
                className="absolute inset-[3px] bg-basalt-raise [clip-path:polygon(50%_0,100%_25%,100%_75%,50%_100%,0_75%,0_25%)]"
                style={
                    metal
                        ? {
                              background: `radial-gradient(circle at 50% 30%, ${metal}55, #1d2336 70%)`,
                          }
                        : undefined
                }
            />
            <Icon
                className="relative size-6"
                style={{ color: metal ?? '#9aa5c0' }}
            />
        </span>
    );
}

function AchievementCard({
    achievement,
    ranks,
    icon,
}: {
    achievement: Achievement;
    ranks: Record<RankKey, string>;
    icon: LucideIcon;
}) {
    const reached = reachedIndex(achievement);
    const progress = achievement.progress;
    const nextTier =
        progress && progress.next_target !== null
            ? achievement.tiers.find((t) => t.target === progress.next_target)
            : undefined;

    return (
        <article
            className="grid gap-x-8 gap-y-5 py-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
            aria-labelledby={`ach-${achievement.key}`}
            data-test="achievement"
        >
            <div className="flex gap-5">
                <Badge
                    icon={icon}
                    rank={progress?.rank ?? null}
                    image={achievement.badge}
                    locked={progress !== null && progress.rank === null}
                />
                <div className="min-w-0">
                    <h3
                        id={`ach-${achievement.key}`}
                        className="text-3xl tracking-wide uppercase md:text-2xl xl:text-3xl"
                    >
                        {achievement.title}
                    </h3>
                    <p className="mt-1 text-[0.9375rem] text-haze">
                        {achievement.description}
                    </p>
                </div>
            </div>

            <div>
                <ol className="grid grid-cols-2 gap-px bg-seam sm:grid-cols-4">
                    {achievement.tiers.map((tier, i) => {
                        const isReached = progress !== null && i <= reached;
                        const color = rankColors[tier.rank];

                        return (
                            <li
                                key={tier.rank}
                                className={cn(
                                    'flex flex-col gap-0.5 border-t-2 bg-basalt px-3 py-3',
                                    progress !== null &&
                                        !isReached &&
                                        'opacity-60',
                                )}
                                style={{
                                    borderTopColor: isReached
                                        ? color
                                        : '#2e3753',
                                }}
                                data-reached={isReached ? 'true' : undefined}
                            >
                                <span
                                    className="flex items-center gap-1.5 text-sm font-semibold"
                                    style={{ color }}
                                >
                                    {ranks[tier.rank]}
                                    {isReached && (
                                        <Check
                                            className="size-3.5"
                                            aria-label="reached"
                                        />
                                    )}
                                </span>
                                <span className="font-display text-2xl leading-none font-extrabold tabular-nums">
                                    {formatNumber(tier.target)}
                                </span>
                                <span className="text-xs leading-snug text-haze">
                                    {tier.reward_label}
                                </span>
                            </li>
                        );
                    })}
                </ol>

                {progress && nextTier && (
                    <ProgressBar
                        className="mt-4"
                        value={progress.value}
                        max={nextTier.target}
                        tone={rankColors[nextTier.rank]}
                        label={`${achievement.title}: progress to ${ranks[nextTier.rank]}`}
                    />
                )}
                {progress && !nextTier && reached === rankOrder.length - 1 && (
                    <p
                        className="mt-4 text-sm font-semibold"
                        style={{ color: rankColors.diamond }}
                    >
                        All four ranks reached.
                    </p>
                )}
            </div>
        </article>
    );
}

/** Own art when it exists, otherwise the base drone recoloured in the honour colours. */
function HonourImage({ honour, muted }: { honour: Honour; muted: boolean }) {
    const guess = `/img/sprites/hero-${honour.key}.webp`;
    const [src, setSrc] = useState<string | null>(
        honour.image === undefined ? guess : honour.image,
    );

    if (src) {
        return (
            <img
                src={src}
                alt=""
                width={112}
                height={112}
                loading="lazy"
                onError={() => setSrc(null)}
                className={cn('size-28 object-contain', muted && 'opacity-80')}
                style={{
                    filter: `drop-shadow(0 0 16px ${honour.trail}66)`,
                }}
            />
        );
    }

    return (
        <TintedDrone
            color={honour.color}
            glow={honour.trail}
            muted={muted}
            size={112}
        />
    );
}

function Honours({ honours, coin }: { honours: Honour[]; coin: string }) {
    if (honours.length === 0) {
        return null;
    }

    return (
        <section
            id="honours"
            aria-labelledby="honours-title"
            className="mx-auto mt-24 max-w-6xl scroll-mt-24 px-4 sm:px-6"
        >
            <div className="grid gap-6 border-t border-amber/40 pt-12 lg:grid-cols-12">
                <h2
                    id="honours-title"
                    className="text-5xl uppercase sm:text-6xl lg:col-span-5"
                >
                    Honours
                </h2>
                <p className="max-w-[60ch] text-lg text-haze lg:col-span-7 lg:pt-2">
                    {honours.length} skins that only achievements unlock. They
                    are not for sale for {coin} or money, and they cannot be
                    traded or sent to another player. When you meet the
                    condition, the skin appears on the Honours shelf in your
                    hangar.
                </p>
            </div>

            <ul className="mt-10 grid gap-px border border-seam bg-seam sm:grid-cols-2 lg:grid-cols-3">
                {honours.map((honour) => {
                    const owned = honour.owned === true;

                    return (
                        <li
                            key={honour.key}
                            className="flex gap-5 bg-basalt p-6"
                            data-test="honour"
                        >
                            <HonourImage honour={honour} muted={!owned} />
                            <div className="min-w-0">
                                <h3 className="text-2xl tracking-wide uppercase md:text-lg xl:text-2xl">
                                    {honour.title}
                                </h3>
                                <p className="mt-1 text-[0.9375rem] text-haze">
                                    {honour.description}
                                </p>
                                <p className="mt-3 flex items-start gap-2 text-[0.9375rem] font-semibold">
                                    {owned ? (
                                        <Check
                                            className="mt-1 size-4 shrink-0 text-amber"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <Lock
                                            className="mt-1 size-4 shrink-0 text-haze"
                                            aria-hidden="true"
                                        />
                                    )}
                                    <span>
                                        <span className="sr-only">
                                            {owned
                                                ? 'Earned: '
                                                : 'Unlocks with: '}
                                        </span>
                                        {honour.condition_label}
                                    </span>
                                </p>
                                <p className="mt-1 text-sm text-haze">
                                    {owned
                                        ? 'Earned. On your Honours shelf.'
                                        : 'Cannot be bought'}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
