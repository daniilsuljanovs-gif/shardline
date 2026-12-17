import { Link, usePage } from '@inertiajs/react';
import { Check, Lock } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import PageHead from '@/components/page-head';
import { CoinIcon } from '@/components/site-logo';
import {
    ProgressBar,
    SeasonPointMark,
    SignInHint,
    WorldIntro,
} from '@/components/world/world-ui';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Mission, Missions } from '@/types/world';

type TabKey = 'daily' | 'weekly' | 'career';

const tabs: { key: TabKey; label: string }[] = [
    { key: 'daily', label: 'Daily' },
    { key: 'weekly', label: 'Weekly' },
    { key: 'career', label: 'Career' },
];

/** "Thu 3 Dec, 00:00 UTC (in 7 h 12 min)" */
function resetLabel(iso: string): string {
    const at = new Date(iso);
    const when = new Intl.DateTimeFormat('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        timeZone: 'UTC',
    }).format(at);
    const minutes = Math.max(
        0,
        Math.round((at.getTime() - Date.now()) / 60000),
    );
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor((minutes % 1440) / 60);
    const left =
        days > 0 ? `${days} d ${hours} h` : `${hours} h ${minutes % 60} min`;

    return `${when} UTC (in ${left})`;
}

export default function MissionsPage({ missions }: { missions: Missions }) {
    const { site } = usePage().props;
    const [current, setCurrent] = useState<TabKey>('daily');
    const tabRefs = useRef<Record<TabKey, HTMLButtonElement | null>>({
        daily: null,
        weekly: null,
        career: null,
    });

    useEffect(() => {
        const hash = window.location.hash.slice(1);
        if (tabs.some((t) => t.key === hash)) {
            setCurrent(hash as TabKey);
        }
    }, []);

    const select = (key: TabKey, focus = false) => {
        setCurrent(key);
        window.history.replaceState(window.history.state, '', `#${key}`);
        if (focus) {
            tabRefs.current[key]?.focus();
        }
    };

    const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
        const index = tabs.findIndex((t) => t.key === current);
        const moves: Record<string, number> = {
            ArrowRight: (index + 1) % tabs.length,
            ArrowLeft: (index - 1 + tabs.length) % tabs.length,
            Home: 0,
            End: tabs.length - 1,
        };
        if (event.key in moves) {
            event.preventDefault();
            select(tabs[moves[event.key]].key, true);
        }
    };

    const notes: Record<TabKey, string> = {
        daily: `${missions.daily.length} missions a day, the same for every pilot. New ones at 00:00 UTC.`,
        weekly: `${missions.weekly.length} missions a week, the same for every pilot. New ones on Monday at 00:00 UTC.`,
        career: 'One-time goals for a new pilot, in order. The next one opens when the one before it is done.',
    };
    const resets: Partial<Record<TabKey, string>> = {
        daily: missions.resets.daily_at,
        weekly: missions.resets.weekly_at,
    };

    return (
        <>
            <PageHead
                title="Missions: daily, weekly and career goals"
                description={`Free missions in ${site.name}: ${missions.daily.length} daily, ${missions.weekly.length} weekly and ${missions.career.length} career goals. Each one gives a fixed reward in ${site.coin.name}, daily and weekly ones also season points. Nothing to buy.`}
            />

            <WorldIntro
                title="Missions"
                intro={`Short goals for your runs. Each mission gives a fixed amount of ${site.coin.name}, and daily and weekly ones also give season points for the season track. Missions are free and progress counts from finished runs.`}
                current="/missions"
                backdrop={{
                    src: '/img/landing/storm-heart.webp',
                    srcSet: '/img/landing/storm-heart-960.webp 960w, /img/landing/storm-heart.webp 1920w',
                    width: 1920,
                    height: 1080,
                }}
            />

            <div className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
                <SignInHint text="You can read every mission without an account. Sign in to see your progress and collect the rewards." />

                <div
                    role="tablist"
                    aria-label="Mission types"
                    className="mt-10 flex border-b border-seam"
                >
                    {tabs.map((tab) => (
                        <button
                            key={tab.key}
                            ref={(el) => {
                                tabRefs.current[tab.key] = el;
                            }}
                            type="button"
                            role="tab"
                            id={`tab-${tab.key}`}
                            aria-selected={current === tab.key}
                            aria-controls={`panel-${tab.key}`}
                            tabIndex={current === tab.key ? 0 : -1}
                            onClick={() => select(tab.key)}
                            onKeyDown={onKeyDown}
                            className={cn(
                                '-mb-px border-b-2 px-4 pt-2 pb-3 font-display text-2xl font-extrabold tracking-wide uppercase transition-colors sm:px-6 sm:text-3xl',
                                current === tab.key
                                    ? 'border-amber text-cloud'
                                    : 'border-transparent text-haze hover:text-cloud',
                            )}
                        >
                            {tab.label}
                            <span className="ml-2 font-sans text-base font-semibold text-haze tabular-nums">
                                {missions[tab.key].length}
                            </span>
                        </button>
                    ))}
                </div>

                {tabs.map((tab) => (
                    <div
                        key={tab.key}
                        role="tabpanel"
                        id={`panel-${tab.key}`}
                        aria-labelledby={`tab-${tab.key}`}
                        tabIndex={0}
                        hidden={current !== tab.key}
                        className="pt-6"
                    >
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                            <p className="max-w-[60ch] text-haze">
                                {notes[tab.key]}
                            </p>
                            {resets[tab.key] && (
                                <p className="shrink-0 text-sm text-haze tabular-nums">
                                    Next change:{' '}
                                    <span className="text-cloud">
                                        {resetLabel(resets[tab.key]!)}
                                    </span>
                                </p>
                            )}
                        </div>

                        <MissionList
                            items={missions[tab.key]}
                            numbered={tab.key === 'career'}
                            coin={site.coin.name}
                        />
                    </div>
                ))}

                <p className="mt-10 max-w-[65ch] text-[0.9375rem] text-haze">
                    Rewards are fixed and shown before you start. A daily or
                    weekly mission pays once in its day or week, a career
                    mission pays once for good. Season points move you along the{' '}
                    <Link
                        href="/seasons"
                        className="text-amber underline underline-offset-4"
                    >
                        season track
                    </Link>
                    , and lifetime goals with ranks are on the{' '}
                    <Link
                        href="/achievements"
                        className="text-amber underline underline-offset-4"
                    >
                        achievements
                    </Link>{' '}
                    page.
                </p>
            </div>
        </>
    );
}

function MissionList({
    items,
    numbered,
    coin,
}: {
    items: Mission[];
    numbered: boolean;
    coin: string;
}) {
    const List = numbered ? 'ol' : 'ul';

    return (
        <List className="mt-6 divide-y divide-seam border-y border-seam">
            {items.map((mission, index) => {
                const done = mission.progress?.done ?? false;

                return (
                    <li
                        key={mission.key}
                        className={cn(
                            'grid gap-4 py-5 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-6',
                            mission.locked && 'opacity-60',
                        )}
                        data-test="mission"
                        data-done={done ? 'true' : undefined}
                    >
                        <span
                            className={cn(
                                'hidden size-11 items-center justify-center border font-display text-2xl font-black sm:flex',
                                done
                                    ? 'border-amber bg-amber text-amber-ink'
                                    : 'border-seam text-haze',
                            )}
                            aria-hidden="true"
                        >
                            {done ? (
                                <Check className="size-5" />
                            ) : mission.locked ? (
                                <Lock className="size-4" />
                            ) : numbered ? (
                                index + 1
                            ) : (
                                <span className="size-2 rotate-45 bg-seam" />
                            )}
                        </span>

                        <div className="min-w-0">
                            <h3 className="font-sans text-lg font-semibold tracking-normal">
                                {mission.title}
                                {done && (
                                    <span className="ml-2 text-sm font-semibold text-amber">
                                        Done
                                    </span>
                                )}
                                {mission.locked && (
                                    <span className="ml-2 text-sm font-normal text-haze">
                                        Opens after the one before it
                                    </span>
                                )}
                            </h3>
                            {mission.description && (
                                <p className="text-[0.9375rem] text-haze">
                                    {mission.description}
                                </p>
                            )}
                            {mission.progress && !done && (
                                <ProgressBar
                                    className="mt-3 max-w-md"
                                    value={mission.progress.value}
                                    max={mission.target}
                                    label={`Progress: ${mission.title}`}
                                />
                            )}
                        </div>

                        <ul
                            className="flex flex-wrap gap-x-5 gap-y-1 text-[0.9375rem] sm:justify-end"
                            aria-label="Reward"
                        >
                            {mission.reward.coins !== undefined && (
                                <li className="flex items-center gap-1.5 font-semibold tabular-nums">
                                    <CoinIcon className="size-5" />+
                                    {formatNumber(mission.reward.coins)}
                                    <span className="font-normal text-haze">
                                        {coin}
                                    </span>
                                </li>
                            )}
                            {mission.reward.season_points !== undefined && (
                                <li className="flex items-center gap-1.5 font-semibold tabular-nums">
                                    <SeasonPointMark className="size-3.5" />+
                                    {formatNumber(mission.reward.season_points)}
                                    <span className="font-normal text-haze">
                                        season points
                                    </span>
                                </li>
                            )}
                        </ul>
                    </li>
                );
            })}
        </List>
    );
}
