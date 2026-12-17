import { Link, usePage } from '@inertiajs/react';
import { Award, Heart, Sparkles, Wind } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { CoinIcon } from '@/components/site-logo';
import { Button } from '@/components/ui/button';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { RankKey, SeasonReward } from '@/types/world';

/** The four public game pages, in reading order. Also used by the header and footer. */
export const worldPages = [
    { href: '/lore', label: 'Lore' },
    { href: '/seasons', label: 'Seasons' },
    { href: '/missions', label: 'Missions' },
    { href: '/achievements', label: 'Achievements' },
] as const;

/** Metal of each achievement rank. Used for rank names, dots and badge rims only. */
export const rankColors: Record<RankKey, string> = {
    bronze: '#c98a56',
    silver: '#c9d3e3',
    gold: '#eab308',
    diamond: '#7dd3fc',
};

/**
 * Head of a world page: a strip linking the four pages, the h1 and a short intro.
 * `backdrop` is an optional picture behind the head (eager, it is above the fold).
 */
export function WorldIntro({
    title,
    intro,
    current,
    backdrop,
    children,
}: {
    title: string;
    intro: string;
    current: (typeof worldPages)[number]['href'];
    backdrop?: {
        src: string;
        srcSet?: string;
        avifSrcSet?: string;
        width: number;
        height: number;
    };
    children?: ReactNode;
}) {
    return (
        <div className="relative isolate overflow-hidden border-b border-seam storm-sky">
            {backdrop && (
                <picture>
                    {backdrop.avifSrcSet && (
                        <source
                            type="image/avif"
                            srcSet={backdrop.avifSrcSet}
                            sizes="100vw"
                        />
                    )}
                    <img
                        src={backdrop.src}
                        srcSet={backdrop.srcSet}
                        sizes={backdrop.srcSet ? '100vw' : undefined}
                        alt=""
                        width={backdrop.width}
                        height={backdrop.height}
                        fetchPriority="high"
                        className="absolute inset-0 -z-10 size-full object-cover opacity-45"
                    />
                </picture>
            )}
            <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-basalt to-transparent" />
            <div className="mx-auto max-w-6xl px-4 pt-8 pb-14 sm:px-6 sm:pb-20">
                <nav aria-label="Game pages">
                    <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem]">
                        {worldPages.map((page) => (
                            <li key={page.href}>
                                <Link
                                    href={page.href}
                                    aria-current={
                                        page.href === current
                                            ? 'page'
                                            : undefined
                                    }
                                    className={cn(
                                        'inline-block border-b-2 pb-1 transition-colors',
                                        page.href === current
                                            ? 'border-amber text-cloud'
                                            : 'border-transparent text-haze hover:text-cloud',
                                    )}
                                >
                                    {page.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>
                <h1 className="mt-12 text-[clamp(3.5rem,11vw,8.5rem)] leading-[0.88] uppercase sm:mt-16">
                    {title}
                </h1>
                <p className="mt-6 max-w-[58ch] text-lg text-haze sm:text-xl">
                    {intro}
                </p>
                {children}
            </div>
        </div>
    );
}

/** Thin bar with the value as text next to it. */
export function ProgressBar({
    value,
    max,
    label,
    tone = '#f59e0b',
    className,
}: {
    value: number;
    max: number;
    label: string;
    tone?: string;
    className?: string;
}) {
    const share = max > 0 ? Math.min(1, value / max) : 0;

    return (
        <div className={cn('flex items-center gap-3', className)}>
            <div
                role="progressbar"
                aria-label={label}
                aria-valuemin={0}
                aria-valuemax={max}
                aria-valuenow={Math.min(value, max)}
                className="h-1.5 flex-1 bg-seam"
            >
                <div
                    className="h-full"
                    style={{ width: `${share * 100}%`, backgroundColor: tone }}
                />
            </div>
            <span className="shrink-0 text-sm text-haze tabular-nums">
                {formatNumber(Math.min(value, max))} / {formatNumber(max)}
            </span>
        </div>
    );
}

/** Small diamond that stands for season points. */
export function SeasonPointMark({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 12 12"
            aria-hidden="true"
            className={cn('size-3 shrink-0', className)}
        >
            <path d="M6 0 12 6 6 12 0 6Z" fill="#fcd34d" />
            <path d="M6 2.5 9.5 6 6 9.5 2.5 6Z" fill="#f59e0b" />
        </svg>
    );
}

/** Shown to guests instead of progress. */
export function SignInHint({ text }: { text: string }) {
    const { auth } = usePage().props;
    if (auth.user) {
        return null;
    }

    return (
        <div
            className="flex flex-col gap-4 border-l-2 border-amber bg-basalt-raise/60 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
            data-test="sign-in-hint"
        >
            <p className="max-w-[60ch] text-[0.9375rem] text-haze">{text}</p>
            <div className="flex shrink-0 gap-2">
                <Button asChild size="sm">
                    <Link href="/register">Create account</Link>
                </Button>
                <Button asChild size="sm" variant="outline">
                    <Link href="/login">Sign in</Link>
                </Button>
            </div>
        </div>
    );
}

/**
 * The base drone recoloured: used for skins that have no picture of their own yet.
 * Greyscale sprite + a colour layer masked to the sprite shape, with a glow in the trail colour.
 */
export function TintedDrone({
    color,
    glow,
    size = 112,
    muted = false,
    className,
}: {
    color: string;
    glow?: string;
    size?: number;
    muted?: boolean;
    className?: string;
}) {
    const base = '/img/sprites/hero-prospector.webp';

    return (
        <span
            className={cn('relative inline-block shrink-0', className)}
            style={{
                width: size,
                height: size,
                filter: glow
                    ? `drop-shadow(0 0 ${Math.round(size / 7)}px ${glow}66)`
                    : undefined,
                opacity: muted ? 0.8 : 1,
            }}
            aria-hidden="true"
        >
            <img
                src={base}
                alt=""
                width={size}
                height={size}
                loading="lazy"
                className="size-full object-contain grayscale"
            />
            <span
                className="absolute inset-0 mix-blend-color"
                style={{
                    backgroundColor: color,
                    mask: `url(${base}) center / contain no-repeat`,
                }}
            />
        </span>
    );
}

const rewardIcons: Record<Exclude<keyof SeasonReward, 'coins'>, LucideIcon> = {
    title: Award,
    trail: Wind,
    lives: Heart,
    skin: Sparkles,
};

/** Icon of a track reward: the coin for Shards, a symbol for the rest. */
export function RewardIcon({
    reward,
    className,
}: {
    reward: SeasonReward;
    className?: string;
}) {
    if (reward.coins) {
        return <CoinIcon className={cn('size-7', className)} />;
    }
    const type = (
        Object.keys(rewardIcons) as (keyof typeof rewardIcons)[]
    ).find((key) => reward[key] !== undefined);
    const Icon = type ? rewardIcons[type] : Sparkles;

    return (
        <Icon
            className={cn('size-6 text-amber', className)}
            aria-hidden="true"
        />
    );
}
