import { Link } from '@inertiajs/react';
import { Fragment, useEffect, useState } from 'react';
import PageHead from '@/components/page-head';
import { WorldIntro } from '@/components/world/world-ui';
import { Button } from '@/components/ui/button';
import { ENEMIES, planWave } from '@/game/defs';
import type { EnemyKind } from '@/game/defs';
import { formatNumber } from '@/lib/format';
import { cn } from '@/lib/utils';
import type { Lore } from '@/types/world';

const SCAN_WAVES = 40;
/** The boss kind: planWave opens every boss wave with it. */
const BOSS: EnemyKind = 'overseer';

/**
 * When each enemy first shows up, read from the game's own wave logic (planWave):
 * one probe always takes the first kind of the wave pool, the other the newest one.
 * Bosses come on fixed waves, listed from the same function.
 */
function waveFacts(): {
    first: Record<EnemyKind, number>;
    bossWaves: number[];
} {
    const first = {} as Record<EnemyKind, number>;
    const bossWaves: number[] = [];
    const probes = [() => 0, () => 0.999999];

    for (let wave = 1; wave <= SCAN_WAVES; wave++) {
        for (const probe of probes) {
            const plan = planWave(wave, probe);
            if (plan.boss && probe === probes[0]) {
                bossWaves.push(wave);
            }
            for (const kind of plan.queue) {
                first[kind] ??= wave;
            }
        }
    }

    return { first, bossWaves };
}

function firstSeenLabel(
    kind: EnemyKind,
    facts: ReturnType<typeof waveFacts>,
): string {
    const { bossWaves } = facts;
    if (kind === BOSS && bossWaves.length >= 3) {
        return `Waves ${bossWaves[0]}, ${bossWaves[1]}, ${bossWaves[2]} and on`;
    }
    const wave = facts.first[kind];

    return wave ? `From wave ${wave}` : 'Later waves';
}

/**
 * Highlights the chapter being read in the table of contents: the last one whose
 * top has passed 30% of the viewport height. None above the first chapter.
 */
function useActiveChapter(ids: string[]): string | null {
    const [active, setActive] = useState<string | null>(null);
    const key = ids.join(',');

    useEffect(() => {
        let frame = 0;
        const update = () => {
            frame = 0;
            const line = window.innerHeight * 0.3;
            let current: string | null = null;
            for (const id of key.split(',')) {
                const el = document.getElementById(id);
                if (el && el.getBoundingClientRect().top <= line) {
                    current = id;
                }
            }
            setActive(current);
        };
        const onScroll = () => {
            frame ||= requestAnimationFrame(update);
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [key]);

    return active;
}

export default function LorePage({ lore }: { lore: Lore }) {
    const guide = lore.field_guide;
    const ids = [
        ...lore.chapters.map((c) => c.id),
        ...(guide ? ['field-guide'] : []),
    ];
    const active = useActiveChapter(ids);

    return (
        <>
            <PageHead
                title={`${lore.title}: the story of the world`}
                description={`${lore.intro} Six short chapters and a field guide to the Stormborn.`}
            />

            <WorldIntro
                title={lore.title}
                intro={lore.intro}
                current="/lore"
                backdrop={{
                    src: '/img/site-bg.webp',
                    srcSet: '/img/site-bg-960.webp 960w, /img/site-bg.webp 1920w',
                    avifSrcSet:
                        '/img/site-bg-960.avif 960w, /img/site-bg.avif 1920w',
                    width: 1920,
                    height: 1080,
                }}
            />

            <div className="mx-auto grid max-w-6xl gap-x-10 px-4 pt-12 sm:px-6 lg:grid-cols-12 lg:pt-16">
                <aside className="lg:col-span-3">
                    <nav
                        aria-label="Chapters"
                        className="border-b border-seam pb-8 lg:sticky lg:top-24 lg:border-0 lg:pb-0"
                    >
                        <ol className="grid gap-x-6 gap-y-1 sm:grid-cols-2 lg:grid-cols-1">
                            {lore.chapters.map((chapter) => (
                                <li key={chapter.id}>
                                    <a
                                        href={`#${chapter.id}`}
                                        aria-current={
                                            active === chapter.id
                                                ? 'location'
                                                : undefined
                                        }
                                        className={cn(
                                            'group flex items-baseline gap-3 border-l-2 py-1.5 pl-3 text-[0.9375rem] transition-colors',
                                            active === chapter.id
                                                ? 'border-amber text-cloud'
                                                : 'border-seam text-haze hover:text-cloud',
                                        )}
                                    >
                                        <span className="w-7 shrink-0 font-display text-lg font-extrabold text-amber">
                                            {chapter.numeral}
                                        </span>
                                        {chapter.title}
                                    </a>
                                </li>
                            ))}
                            {guide && (
                                <li>
                                    <a
                                        href="#field-guide"
                                        aria-current={
                                            active === 'field-guide'
                                                ? 'location'
                                                : undefined
                                        }
                                        className={cn(
                                            'mt-3 flex items-baseline gap-3 border-l-2 py-1.5 pl-3 text-[0.9375rem] transition-colors',
                                            active === 'field-guide'
                                                ? 'border-amber text-cloud'
                                                : 'border-seam text-haze hover:text-cloud',
                                        )}
                                    >
                                        <span className="w-7 shrink-0" />
                                        {guide.title}
                                    </a>
                                </li>
                            )}
                        </ol>
                    </nav>
                </aside>

                <div className="lg:col-span-9">
                    {lore.chapters.map((chapter, index) => (
                        <Fragment key={chapter.id}>
                            <section
                                id={chapter.id}
                                aria-labelledby={`${chapter.id}-title`}
                                className={cn(
                                    'grid scroll-mt-24 gap-x-10 py-12 lg:grid-cols-9 lg:py-16',
                                    index > 0 && 'border-t border-seam/60',
                                )}
                            >
                                <div className="lg:col-span-6">
                                    <h2
                                        id={`${chapter.id}-title`}
                                        className="text-4xl uppercase sm:text-5xl"
                                    >
                                        <span className="sr-only">
                                            Chapter {chapter.numeral}:{' '}
                                        </span>
                                        {chapter.title}
                                    </h2>
                                    {chapter.paragraphs.map((text, i) => (
                                        <p
                                            key={i}
                                            className={cn(
                                                'mt-6 max-w-[62ch] text-[1.1875rem] leading-[1.75] text-cloud/90',
                                                i === 0 && 'drop-cap',
                                            )}
                                        >
                                            {text}
                                        </p>
                                    ))}
                                </div>
                                <div
                                    className="relative hidden lg:col-span-3 lg:block"
                                    aria-hidden="true"
                                >
                                    <span className="lore-numeral block font-display text-[8rem] leading-none font-black">
                                        {chapter.numeral}
                                    </span>
                                    {chapter.sprite && (
                                        <img
                                            src={`/img/sprites/${chapter.sprite}.webp`}
                                            alt=""
                                            width={160}
                                            height={160}
                                            loading="lazy"
                                            className="-mt-16 ml-8 size-40 object-contain drop-shadow-[0_0_28px_rgb(56_189_248/0.25)]"
                                        />
                                    )}
                                </div>
                            </section>

                            {lore.figures
                                ?.filter(
                                    (figure) => figure.after === chapter.id,
                                )
                                .map((figure) => (
                                    <figure key={figure.src} className="pb-4">
                                        <picture>
                                            <source
                                                type="image/avif"
                                                srcSet={`${figure.src.replace('.webp', '-960.avif')} 960w, ${figure.src.replace('.webp', '.avif')} 1920w`}
                                                sizes="(min-width: 1152px) 830px, 100vw"
                                            />
                                            <img
                                                src={figure.src}
                                                srcSet={`${figure.src.replace('.webp', '-960.webp')} 960w, ${figure.src} 1920w`}
                                                sizes="(min-width: 1152px) 830px, 100vw"
                                                alt={figure.alt}
                                                width={1920}
                                                height={1080}
                                                loading="lazy"
                                                decoding="async"
                                                className="aspect-video w-full border border-seam object-cover"
                                            />
                                        </picture>
                                        <figcaption className="mt-3 text-sm text-haze">
                                            {figure.caption}
                                        </figcaption>
                                    </figure>
                                ))}
                        </Fragment>
                    ))}
                </div>
            </div>

            {guide && <FieldGuide guide={guide} />}

            <div className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
                <div className="flex flex-col gap-6 border-t border-seam pt-10 sm:flex-row sm:items-center sm:justify-between">
                    <p className="max-w-[55ch] text-lg text-haze">
                        The story goes on in the current season: the first runs
                        out to the Shardline after the long winter.
                    </p>
                    <div className="flex shrink-0 gap-3">
                        <Button asChild size="lg">
                            <Link href="/seasons">See Season 1</Link>
                        </Button>
                        <Button asChild size="lg" variant="outline">
                            <Link href="/play">Play</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </>
    );
}

function FieldGuide({ guide }: { guide: NonNullable<Lore['field_guide']> }) {
    const facts = waveFacts();
    // Regular Stormborn by first wave, the boss last.
    const isBoss = (kind: EnemyKind) => kind === BOSS;
    const order = (kind: EnemyKind) =>
        (isBoss(kind) ? SCAN_WAVES : 0) + (facts.first[kind] ?? SCAN_WAVES);
    const kinds = (Object.keys(ENEMIES) as EnemyKind[]).sort(
        (a, b) => order(a) - order(b),
    );

    return (
        <section
            id="field-guide"
            aria-labelledby="field-guide-title"
            className="mx-auto mt-12 max-w-6xl scroll-mt-24 px-4 sm:px-6"
        >
            <div className="grid gap-6 border-t border-amber/40 pt-12 lg:grid-cols-12">
                <h2
                    id="field-guide-title"
                    className="text-5xl uppercase sm:text-6xl lg:col-span-5"
                >
                    {guide.title}
                </h2>
                <p className="max-w-[60ch] text-lg text-haze lg:col-span-7 lg:pt-2">
                    {guide.intro}
                </p>
            </div>

            <ul className="mt-10 grid gap-px border border-seam bg-seam sm:grid-cols-2 lg:grid-cols-3">
                {kinds.map((kind) => {
                    const enemy = ENEMIES[kind];

                    return (
                        <li
                            key={kind}
                            className="flex flex-col bg-basalt p-6"
                            data-test="field-guide-entry"
                        >
                            <div className="flex items-start gap-4">
                                <img
                                    src={`/img/sprites/${enemy.texture}.webp`}
                                    alt=""
                                    width={96}
                                    height={96}
                                    loading="lazy"
                                    className="size-24 shrink-0 object-contain"
                                />
                                <div>
                                    <h3 className="text-2xl tracking-wide uppercase">
                                        {enemy.name}
                                    </h3>
                                    <p className="mt-1 text-sm font-semibold text-amber">
                                        {firstSeenLabel(kind, facts)}
                                    </p>
                                </div>
                            </div>
                            {guide.notes[kind] && (
                                <p className="mt-4 flex-1 text-[0.9375rem] text-haze">
                                    {guide.notes[kind]}
                                </p>
                            )}
                            <dl className="mt-5 grid grid-cols-4 gap-2 border-t border-seam pt-4 text-center">
                                {[
                                    ['Hull', enemy.hp],
                                    ['Damage', enemy.damage],
                                    ['Score', enemy.score],
                                    ['Crystals', enemy.shards],
                                ].map(([label, value]) => (
                                    <div key={label}>
                                        <dt className="text-xs text-haze">
                                            {label}
                                        </dt>
                                        <dd className="font-semibold tabular-nums">
                                            {formatNumber(Number(value))}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
