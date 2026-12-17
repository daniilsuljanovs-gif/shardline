import { Link, usePage } from '@inertiajs/react';
import { Check } from 'lucide-react';
import PageHead from '@/components/page-head';
import {
    ProgressBar,
    RewardIcon,
    SeasonPointMark,
    SignInHint,
    WorldIntro,
} from '@/components/world/world-ui';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Season } from '@/types/world';

type Step = Season['track'][number];

function stepState(step: Step, season: Season) {
    const progress = season.progress;
    if (!progress) {
        return 'open' as const;
    }
    if (progress.claimed_steps.includes(step.step)) {
        return 'claimed' as const;
    }

    return progress.points >= step.points
        ? ('reached' as const)
        : ('ahead' as const);
}

export default function SeasonsPage({ season }: { season: Season }) {
    const { site } = usePage().props;
    const last = season.track[season.track.length - 1];
    const progress = season.progress;
    const next = progress
        ? season.track.find((s) => s.points > progress.points)
        : undefined;

    return (
        <>
            <PageHead
                title={`Seasons: ${season.name}`}
                description={`${season.name} is on now. A free ${season.track.length}-step reward track for every player, earned with season points from missions. No paid track, fixed rewards shown in advance.`}
            />

            <WorldIntro
                title="Seasons"
                intro={`A season is a run of shared goals on the Shardline. Missions give season points, and the points move you along a reward track that is the same for every pilot and costs nothing.`}
                current="/seasons"
                backdrop={{
                    src: '/img/season-1.webp',
                    srcSet: '/img/season-1-960.webp 960w, /img/season-1.webp 1920w',
                    width: 1920,
                    height: 1080,
                }}
            />

            <div className="mx-auto max-w-6xl px-4 sm:px-6">
                <section
                    aria-labelledby="season-title"
                    className="relative isolate -mt-6 overflow-hidden border border-seam bg-basalt-raise/70 px-6 py-10 sm:px-10 sm:py-12"
                    data-test="current-season"
                >
                    {season.image && (
                        <div
                            className="absolute inset-y-0 right-0 -z-20 w-full lg:w-3/4"
                            aria-hidden="true"
                        >
                            <img
                                src={season.image}
                                srcSet={`${season.image.replace('.webp', '-960.webp')} 960w, ${season.image} 1920w`}
                                sizes="(min-width: 1152px) 860px, 100vw"
                                alt=""
                                width={1920}
                                height={1080}
                                className="size-full object-cover opacity-55"
                            />
                            <div className="absolute inset-0 bg-gradient-to-r from-basalt-raise via-basalt-raise/75 to-transparent" />
                            <div className="absolute inset-0 bg-gradient-to-t from-basalt-raise/90 via-transparent to-transparent lg:hidden" />
                        </div>
                    )}
                    <div
                        className="absolute inset-x-0 bottom-0 -z-10 h-full"
                        style={{
                            background:
                                'radial-gradient(70% 90% at 75% 120%, rgb(245 158 11 / 0.28), transparent 60%), radial-gradient(40% 60% at 90% 110%, rgb(253 230 138 / 0.18), transparent 70%)',
                        }}
                        aria-hidden="true"
                    />
                    <div className="grid gap-8 lg:grid-cols-12 lg:items-end">
                        <div className="lg:col-span-8">
                            <p className="inline-flex items-center gap-2 border border-amber/60 px-2.5 py-0.5 text-sm font-semibold text-amber">
                                <span
                                    className="size-1.5 bg-amber"
                                    aria-hidden="true"
                                />
                                Current season
                            </p>
                            <h2
                                id="season-title"
                                className="mt-5 text-5xl uppercase sm:text-7xl"
                            >
                                {season.name}
                            </h2>
                            <p className="mt-5 max-w-[58ch] text-lg text-cloud/90">
                                {season.theme}
                            </p>
                        </div>
                        <dl className="grid gap-4 text-[0.9375rem] sm:grid-cols-3 lg:col-span-4 lg:grid-cols-1">
                            <div className="border-l-2 border-seam pl-4">
                                <dt className="text-haze">Schedule</dt>
                                <dd className="font-semibold">{season.ends}</dd>
                            </div>
                            <div className="border-l-2 border-seam pl-4">
                                <dt className="text-haze">Reward track</dt>
                                <dd className="font-semibold">
                                    {season.track.length} steps, free for
                                    everyone. There is no paid track.
                                </dd>
                            </div>
                            <div className="border-l-2 border-seam pl-4">
                                <dt className="text-haze">Season points</dt>
                                <dd className="font-semibold">
                                    From{' '}
                                    <Link
                                        href="/missions"
                                        className="text-amber underline underline-offset-4"
                                    >
                                        daily and weekly missions
                                    </Link>
                                </dd>
                            </div>
                        </dl>
                    </div>
                </section>

                <section
                    aria-labelledby="track-title"
                    className="pt-20"
                    data-test="season-track"
                >
                    <div className="grid gap-6 lg:grid-cols-12">
                        <h2
                            id="track-title"
                            className="text-5xl uppercase sm:text-6xl lg:col-span-5"
                        >
                            Season track
                        </h2>
                        <p className="max-w-[60ch] text-lg text-haze lg:col-span-7 lg:pt-2">
                            Every reward is fixed and listed here before you
                            reach it. A step opens when your season points pass
                            its mark, and its reward is added to your account
                            once. The last step is the {last.reward_label},
                            which is never sold in the hangar.
                        </p>
                    </div>

                    {progress ? (
                        <div
                            className="mt-8 max-w-xl"
                            data-test="season-progress"
                        >
                            <p className="flex items-center gap-2 font-semibold">
                                <SeasonPointMark className="size-3.5" />
                                {formatNumber(progress.points)} season points
                            </p>
                            {next ? (
                                <ProgressBar
                                    className="mt-2"
                                    value={progress.points}
                                    max={next.points}
                                    label={`Season points to step ${next.step}`}
                                />
                            ) : (
                                <p className="mt-1 text-haze">
                                    Every step of this season is reached.
                                </p>
                            )}
                        </div>
                    ) : (
                        <div className="mt-8">
                            <SignInHint text="Sign in to see your season points and the steps you have reached. Points come from finished runs that complete missions." />
                        </div>
                    )}

                    <ol className="mt-10 grid border-t border-seam sm:grid-cols-2 lg:grid-cols-5">
                        {season.track.map((step) => {
                            const state = stepState(step, season);
                            const isLast = step.step === last.step;

                            return (
                                <li
                                    key={step.step}
                                    className={cn(
                                        'relative flex gap-4 border-b border-seam py-5 sm:pr-5 lg:flex-col lg:gap-3 lg:border-r lg:px-5 lg:py-6 lg:[&:nth-child(5n)]:border-r-0',
                                        isLast && 'bg-amber/[0.07]',
                                        state === 'ahead' && 'opacity-70',
                                    )}
                                    data-test="track-step"
                                    data-state={state}
                                >
                                    <div className="flex w-14 shrink-0 items-center justify-between lg:w-auto">
                                        <span
                                            className={cn(
                                                'font-display text-4xl leading-none font-black tabular-nums',
                                                state === 'claimed' ||
                                                    state === 'reached'
                                                    ? 'text-amber'
                                                    : 'text-cloud',
                                            )}
                                        >
                                            {step.step}
                                        </span>
                                        <span className="hidden lg:block">
                                            {state === 'claimed' ? (
                                                <Check
                                                    className="size-5 text-amber"
                                                    aria-label="Claimed"
                                                />
                                            ) : (
                                                <RewardIcon
                                                    reward={step.reward}
                                                />
                                            )}
                                        </span>
                                    </div>
                                    <div>
                                        <p
                                            className={cn(
                                                'font-semibold',
                                                isLast &&
                                                    'font-display text-xl tracking-wide uppercase',
                                            )}
                                        >
                                            {step.reward_label}
                                        </p>
                                        <p className="mt-1 flex items-center gap-1.5 text-sm text-haze tabular-nums">
                                            <SeasonPointMark />
                                            {formatNumber(step.points)} points
                                        </p>
                                        {state === 'claimed' && (
                                            <p className="mt-1 text-sm font-semibold text-amber lg:hidden">
                                                Claimed
                                            </p>
                                        )}
                                        {state === 'reached' && (
                                            <p className="mt-1 text-sm font-semibold text-amber">
                                                Reached
                                            </p>
                                        )}
                                    </div>
                                </li>
                            );
                        })}
                    </ol>
                </section>

                <div className="grid gap-14 pt-20 lg:grid-cols-12">
                    <section
                        aria-labelledby="carry-title"
                        className="lg:col-span-5"
                    >
                        <h2
                            id="carry-title"
                            className="text-4xl uppercase sm:text-5xl"
                        >
                            What carries over
                        </h2>
                        <p className="mt-5 max-w-[50ch] text-lg text-haze">
                            {season.carries_over}
                        </p>
                        <p className="mt-4 max-w-[50ch] text-[0.9375rem] text-haze">
                            Season rewards have no money value. They cannot be
                            bought, sold, exchanged or sent to another player.{' '}
                            {site.coin.name} from the track are the same as{' '}
                            {site.coin.name} earned in runs.
                        </p>
                    </section>

                    <section
                        aria-labelledby="next-title"
                        className="lg:col-span-7"
                    >
                        <h2
                            id="next-title"
                            className="text-4xl uppercase sm:text-5xl"
                        >
                            Coming next
                        </h2>
                        <p className="mt-5 max-w-[55ch] text-lg text-haze">
                            These are plans, not promises. There are no dates
                            yet: a season starts when it is ready and tested.
                        </p>
                        <ul className="mt-6 divide-y divide-seam border-y border-seam">
                            {season.next.map((item) => (
                                <li
                                    key={item.name}
                                    className="grid gap-2 py-5 sm:grid-cols-[1fr_auto] sm:gap-6"
                                >
                                    <div>
                                        <h3 className="text-2xl tracking-wide uppercase">
                                            {item.name}
                                        </h3>
                                        <p className="mt-1 text-haze">
                                            {item.text}
                                        </p>
                                    </div>
                                    <span className="self-start border border-seam px-2.5 py-0.5 text-sm text-haze">
                                        {item.status}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </div>
        </>
    );
}
