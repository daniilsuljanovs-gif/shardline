import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import { RewardIcon, SeasonPointMark } from '@/components/world/world-ui';
import { formatNumber } from '@/lib/format';
import type { Season } from '@/types/world';

/**
 * Where the pilot is on the track, 0..1 between the first and the last step (by points,
 * linear between two steps). Guests and pilots without points: 0.
 */
function trackFill(season: Season): number {
    const points = season.progress?.points ?? 0;
    const steps = season.track;
    if (points <= 0 || steps.length < 2) {
        return 0;
    }
    const last = steps.length - 1;
    for (let i = 0; i < last; i++) {
        const from = steps[i].points;
        const to = steps[i + 1].points;
        if (points < to) {
            const part = Math.max(0, (points - from) / (to - from));

            return points < steps[0].points ? 0 : (i + part) / last;
        }
    }

    return 1;
}

/**
 * The current season as a wide band: the season art behind, the name and dates, the final
 * skin reward large on the right and the whole reward track as a rail of medallions with
 * the pilot's progress filled in. Everything comes from the season content.
 */
export default function SeasonBand({ season }: { season: Season }) {
    const claimed = season.progress?.claimed_steps ?? [];
    const points = season.progress?.points ?? 0;
    const finalStep = season.track[season.track.length - 1];
    const finalSkin = finalStep?.reward.skin;
    const fill = trackFill(season);

    return (
        <div
            className="season-band fx-reveal"
            data-test="home-season"
            style={{ '--fill': fill } as CSSProperties}
        >
            {season.image && (
                <picture className="season-band-art" aria-hidden="true">
                    <img
                        src={season.image.replace('.webp', '-960.webp')}
                        srcSet={`${season.image.replace('.webp', '-960.webp')} 960w, ${season.image} 1920w`}
                        sizes="100vw"
                        alt=""
                        width={1920}
                        height={1080}
                        loading="lazy"
                    />
                </picture>
            )}
            <span className="season-band-shade" aria-hidden="true" />

            <div className="season-band-head">
                <div>
                    <p className="wave-kicker">Current season</p>
                    <h2 className="season-band-title">{season.name}</h2>
                    <p className="mt-3 max-w-[52ch] text-lg text-cloud/85">
                        {season.ends}. Free for everyone, no paid track:
                        missions give season points, the points move you along
                        {` ${season.track.length} `}fixed rewards.
                    </p>
                    <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.9375rem]">
                        {season.progress ? (
                            <span className="flex items-center gap-2 text-cloud">
                                <SeasonPointMark className="size-4" />
                                <span>
                                    Your points:{' '}
                                    <b className="text-amber tabular-nums">
                                        {formatNumber(points)}
                                    </b>
                                </span>
                            </span>
                        ) : (
                            <span className="text-haze">
                                Sign in to track your season points.
                            </span>
                        )}
                        <Link
                            href="/missions"
                            className="text-cloud underline underline-offset-4"
                        >
                            Missions
                        </Link>
                        <Link
                            href="/seasons"
                            className="font-semibold text-amber underline underline-offset-4"
                        >
                            All season rewards
                        </Link>
                    </p>
                </div>

                {finalSkin && (
                    <div className="season-band-prize">
                        <span
                            className="season-band-prize-glow"
                            aria-hidden="true"
                        />
                        <img
                            src={`/img/renders/hero-${finalSkin}-256.webp`}
                            srcSet={`/img/renders/hero-${finalSkin}-256.webp 256w, /img/renders/hero-${finalSkin}-512.webp 512w`}
                            sizes="(min-width: 1024px) 16rem, 40vw"
                            alt=""
                            width={512}
                            height={512}
                            loading="lazy"
                            className="season-band-prize-img"
                        />
                        <p className="season-band-prize-label">
                            <span className="text-haze">
                                Step {finalStep.step} reward
                            </span>
                            <b>{finalStep.reward_label}</b>
                        </p>
                    </div>
                )}
            </div>

            <div className="season-rail-wrap">
                <ol className="season-rail" aria-label="Season reward track">
                    {season.track.map((step, i) => (
                        <li
                            key={step.step}
                            className="season-node"
                            data-claimed={
                                claimed.includes(step.step) ? '' : undefined
                            }
                            data-reached={
                                points >= step.points ? '' : undefined
                            }
                            style={{ '--i': i } as CSSProperties}
                        >
                            <span className="season-medal">
                                <RewardIcon
                                    reward={step.reward}
                                    className="size-6"
                                />
                            </span>
                            <span className="season-node-step">
                                Step {step.step}
                            </span>
                            <span className="season-node-label">
                                {step.reward_label}
                            </span>
                            <span className="season-node-points">
                                <SeasonPointMark />
                                {formatNumber(step.points)}
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    );
}
