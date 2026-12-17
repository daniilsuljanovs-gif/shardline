import type { CSSProperties } from 'react';
import { ENEMIES } from '@/game/defs';
import type { EnemyKind } from '@/game/defs';

const enemyNotes: Record<EnemyKind, string> = {
    mite: 'Small and fast. Comes in swarms and bites at close range.',
    driller: 'A crystal spike that charges straight at you.',
    spitter: 'Keeps its distance and throws crystal splinters.',
    bulwark: 'Slow and heavy rock golem that takes many hits.',
    hive: 'A storm knot of boulders that drifts around and releases Spark Mites.',
    overseer:
        'Boss of every fifth wave: a crown of crystals around a lightning core.',
};

/** Glow colour of each creature, taken from its core in the art. */
const enemyGlow: Record<EnemyKind, string> = {
    mite: '#38bdf8',
    driller: '#a78bfa',
    spitter: '#e879f9',
    bulwark: '#818cf8',
    hive: '#22d3ee',
    overseer: '#7dd3fc',
};

/**
 * Wave 5, the Stormborn: large portraits over a glow of their own colour, numbers from the
 * game (hull, damage, score), and the Leviathan rising out of the storm behind the block as
 * it scrolls through (home-waves.css).
 */
export default function Stormborn() {
    const kinds = Object.keys(ENEMIES) as EnemyKind[];

    return (
        <section
            id="stormborn"
            className="wave-sec wave-sec-5"
            aria-labelledby="stormborn-title"
        >
            <div className="wave-art" aria-hidden="true">
                <img
                    src="/img/landing/storm-heart-960.webp"
                    srcSet="/img/landing/storm-heart-960.webp 960w, /img/landing/storm-heart.webp 1920w"
                    sizes="100vw"
                    alt=""
                    width={1920}
                    height={1080}
                    loading="lazy"
                />
            </div>
            <div className="leviathan" aria-hidden="true">
                <img
                    src="/img/landing/leviathan.webp"
                    alt=""
                    width={1400}
                    height={1000}
                    loading="lazy"
                />
            </div>

            <div className="shell">
                <p className="wave-kicker">Wave 5 · Leviathan wave</p>
                <div className="fx-reveal grid gap-6 lg:grid-cols-12">
                    <h2
                        id="stormborn-title"
                        className="text-5xl uppercase sm:text-6xl lg:col-span-6"
                    >
                        Meet the Stormborn
                    </h2>
                    <p className="max-w-[60ch] text-lg text-cloud/85 lg:col-span-6 lg:pt-2">
                        The storm over the mine has come alive. Crystal
                        creatures rise from the clouds in waves, and every wave
                        brings more of them. Every fifth wave, something the
                        size of a platform comes up with them.
                    </p>
                </div>
            </div>

            <ul className="stormborn-grid shell mt-12 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5 lg:gap-5">
                {kinds.map((kind, i) => {
                    const enemy = ENEMIES[kind];

                    return (
                        <li
                            key={kind}
                            className="portrait-card"
                            style={
                                {
                                    '--i': i,
                                    '--c': enemyGlow[kind],
                                } as CSSProperties
                            }
                            data-boss={kind === 'overseer' ? '' : undefined}
                        >
                            <div className="portrait-body">
                                <div className="portrait-art">
                                    <span
                                        className="portrait-glow"
                                        aria-hidden="true"
                                    />
                                    <img
                                        src={`/img/renders/${enemy.texture}-512.webp`}
                                        srcSet={`/img/renders/${enemy.texture}-256.webp 256w, /img/renders/${enemy.texture}-512.webp 512w`}
                                        sizes="(min-width: 768px) 16rem, 40vw"
                                        alt=""
                                        width={512}
                                        height={512}
                                        loading="lazy"
                                        className="portrait-img"
                                    />
                                </div>
                                <h3 className="mt-4 text-2xl tracking-wide uppercase sm:text-3xl">
                                    {enemy.name}
                                </h3>
                                <p className="mt-1 flex-1 text-[0.9375rem] text-haze">
                                    {enemyNotes[kind]}
                                </p>
                                <dl className="portrait-stats">
                                    <div>
                                        <dt>Hull</dt>
                                        <dd>{enemy.hp}</dd>
                                    </div>
                                    <div>
                                        <dt>Hit</dt>
                                        <dd>{enemy.damage}</dd>
                                    </div>
                                    <div>
                                        <dt>Score</dt>
                                        <dd>{enemy.score}</dd>
                                    </div>
                                </dl>
                            </div>
                        </li>
                    );
                })}
            </ul>
            <p className="shell mt-6 text-sm text-haze">
                Hull, hit and score at wave 1. Every wave adds hull and damage.
            </p>
        </section>
    );
}
