import { useEffect, useRef, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { ENEMIES, RULES } from '@/game/defs';
import type { EnemyKind } from '@/game/defs';
import type { Bot } from '@/game/types';

/** Plural names of the regular Stormborn, from the game definitions. */
function regularStormborn(): string {
    const names = (Object.keys(ENEMIES) as EnemyKind[])
        .filter((kind) => kind !== 'overseer')
        .map((kind) => `${ENEMIES[kind].name}s`);

    return `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
}

const steps = (rivals: string) => [
    {
        title: 'Launch',
        text: `Your drone drops onto a floating mine platform together with ${rivals} rivals.`,
    },
    {
        title: 'Hold the platform',
        text: `The Stormborn rise from the storm in waves: ${regularStormborn()}. Every fifth wave brings a ${ENEMIES.overseer.name}.`,
    },
    {
        title: 'Score',
        text: `Each Stormborn you break and each crystal you pick up adds to your score: ${ENEMIES.mite.score} for a ${ENEMIES.mite.name}, ${RULES.shardScore} for a crystal, ${RULES.waveBonus} times the wave number for every wave you clear.`,
    },
    {
        title: 'Climb the leaderboard',
        text: 'When your hull breaks and no extra lives are left, the run ends. Your best score goes on the leaderboard next to your rivals.',
    },
];

const vars = (values: Record<string, string | number>) =>
    values as CSSProperties;

/** Enemies in the scene: kind and place (percent of the arena). */
const sceneEnemies: { kind: EnemyKind; x: number; y: number }[] = [
    { kind: 'mite', x: 22, y: 16 },
    { kind: 'driller', x: 44, y: 8 },
    { kind: 'spitter', x: 68, y: 14 },
    { kind: 'mite', x: 84, y: 26 },
];

/**
 * The arena beside the steps. The step on screen sets data-step on the stage, and the
 * scene acts it out: drones land (1), Stormborn come down and everyone fires (2), they
 * break into crystals that fly to the drone while the score runs up (3), and "You" climbs
 * the board (4). Decorative: the steps carry all the information.
 */
function RunPicture({ bots, ready }: { bots: Bot[]; ready: boolean }) {
    const board = [
        { name: bots[0]?.name ?? 'Rival', you: false },
        { name: bots[1]?.name ?? 'Rival', you: false },
        { name: bots[2]?.name ?? 'Rival', you: false },
        { name: 'You', you: true },
    ];

    return (
        <div className="run2-arena" aria-hidden="true">
            {ready && (
                <img
                    src="/img/landing/landing-arena-512.webp"
                    alt=""
                    width={512}
                    height={512}
                    loading="lazy"
                    className="run2-floor"
                />
            )}
            <span className="run2-vignette" />
            <span className="run2-banner">
                Wave <b>1</b>
            </span>

            {ready &&
                sceneEnemies.map((enemy, i) => (
                    <span
                        key={i}
                        className="run2-enemy"
                        style={vars({
                            '--x': `${enemy.x}%`,
                            '--y': `${enemy.y}%`,
                            '--i': i,
                        })}
                    >
                        <img
                            src={`/img/renders/${ENEMIES[enemy.kind].texture}-256.webp`}
                            alt=""
                            width={256}
                            height={256}
                            loading="lazy"
                        />
                        <span className="run2-burst" />
                    </span>
                ))}

            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
                <span
                    key={`c${i}`}
                    className="run2-crystal"
                    style={vars({
                        '--x': `${sceneEnemies[i % 4].x + (i > 3 ? 4 : -2)}%`,
                        '--y': `${sceneEnemies[i % 4].y + 6}%`,
                        '--dx': `${52 - sceneEnemies[i % 4].x - (i > 3 ? 4 : -2)}cqw`,
                        '--dy': `${64 - sceneEnemies[i % 4].y}cqh`,
                        '--i': i,
                    })}
                />
            ))}

            {ready &&
                bots.slice(0, 3).map((bot, i) => (
                    <span
                        key={bot.key}
                        className="run2-ship run2-rival"
                        style={vars({
                            '--x': `${[16, 80, 34][i]}%`,
                            '--y': `${[66, 62, 82][i]}%`,
                            '--i': i + 1,
                            '--c': bot.color,
                        })}
                    >
                        <span className="run2-bolts" />
                        <img
                            src={`/img/renders/${bot.sprite ?? 'rival'}-256.webp`}
                            alt=""
                            width={256}
                            height={256}
                            loading="lazy"
                        />
                        <span className="run2-tag">{bot.name}</span>
                    </span>
                ))}
            {ready && (
                <span
                    className="run2-ship run2-you"
                    style={vars({
                        '--x': '52%',
                        '--y': '70%',
                        '--i': 0,
                        '--c': '#fbbf24',
                    })}
                >
                    <span className="run2-bolts" />
                    <img
                        src="/img/renders/hero-prospector-256.webp"
                        alt=""
                        width={256}
                        height={256}
                        loading="lazy"
                    />
                    <span className="run2-tag">You</span>
                </span>
            )}

            <div className="run2-hud">
                <span className="run2-hud-label">Score</span>
                <span className="run2-score" />
            </div>

            <ol className="run2-board">
                {board.map((row, i) => (
                    <li
                        key={row.name + i}
                        className={
                            row.you ? 'run2-row run2-row-you' : 'run2-row'
                        }
                        style={vars({ '--i': i })}
                    >
                        <span className="run2-row-n" />
                        <span className="truncate">{row.name}</span>
                    </li>
                ))}
            </ol>
        </div>
    );
}

function Key({ children, i }: { children: ReactNode; i: number }) {
    return (
        <kbd
            className="fx-key inline-flex h-9 min-w-9 items-center justify-center border border-b-[3px] border-seam bg-basalt-raise px-2 font-sans text-sm font-semibold text-cloud"
            style={vars({ '--i': i })}
        >
            {children}
        </kbd>
    );
}

function Controls() {
    const rows: { keys: ReactNode; action: string }[] = [
        {
            keys: (
                <>
                    <Key i={0}>W</Key>
                    <Key i={1}>A</Key>
                    <Key i={2}>S</Key>
                    <Key i={3}>D</Key>
                    <span className="px-1 text-haze">or</span>
                    <Key i={4}>Arrows</Key>
                </>
            ),
            action: 'Move the drone',
        },
        {
            keys: <Key i={5}>Mouse</Key>,
            action: 'Aim; hold the button to fire',
        },
        { keys: <Key i={6}>F</Key>, action: 'Switch auto-fire on or off' },
        {
            keys: <Key i={7}>Space</Key>,
            action: 'Dash through enemies (needs the Phase Dash perk)',
        },
        { keys: <Key i={8}>Esc</Key>, action: 'Pause' },
    ];

    return (
        <div className="shell mt-16 grid gap-10 lg:grid-cols-12">
            <div className="fx-reveal lg:col-span-7">
                <h3 className="text-2xl tracking-wide uppercase">
                    Keyboard and mouse
                </h3>
                <dl className="mt-4 divide-y divide-seam border-y border-seam">
                    {rows.map((row) => (
                        <div
                            key={row.action}
                            className="grid gap-2 py-3 sm:grid-cols-[16rem_1fr] sm:items-center"
                        >
                            <dt className="flex flex-wrap items-center gap-1.5">
                                {row.keys}
                            </dt>
                            <dd className="text-haze">{row.action}</dd>
                        </div>
                    ))}
                </dl>
            </div>
            <div className="fx-reveal lg:col-span-5">
                <h3 className="text-2xl tracking-wide uppercase">
                    Phone and tablet
                </h3>
                <p className="mt-4 text-haze">
                    Touch and drag on the left side of the screen: a virtual
                    stick moves the drone. Aiming and firing are automatic, so
                    one thumb is enough.
                </p>
                <p className="mt-4 text-haze">
                    Runs last a few minutes. The game pauses by itself when you
                    switch tabs.
                </p>
            </div>
        </div>
    );
}

/**
 * Which step is on screen: the track is about three screens tall and the stage stays
 * pinned inside it, so the step follows the scroll through the track. With reduced motion
 * the track is not pinned and the scene shows its last frame with all four steps listed.
 */
function useRunStep(count: number) {
    const trackRef = useRef<HTMLDivElement>(null);
    const [step, setStep] = useState(count - 1);
    const [pinned, setPinned] = useState(false);

    useEffect(() => {
        const track = trackRef.current;
        if (
            !track ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
            return;
        }
        setPinned(true);
        let frame = 0;
        const update = () => {
            frame = 0;
            const box = track.getBoundingClientRect();
            const run = Math.max(1, box.height - window.innerHeight);
            const progress = Math.min(0.999, Math.max(0, -box.top / run));
            setStep(Math.floor(progress * count));
        };
        const onScroll = () => {
            if (!frame) {
                frame = window.requestAnimationFrame(update);
            }
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            window.cancelAnimationFrame(frame);
        };
    }, [count]);

    return { trackRef, step, pinned };
}

/**
 * "How to play": a run in four steps over a large pinned arena (about three screens of
 * scroll in all), then the controls.
 */
export default function RunScene({
    rivals,
    bots,
    ready,
}: {
    /** Number of rivals as a word ("four"). */
    rivals: string;
    bots: Bot[];
    /** True after the first screen: the pictures of the scene may load. */
    ready: boolean;
}) {
    const list = steps(rivals);
    const { trackRef, step, pinned } = useRunStep(list.length);

    return (
        <section
            id="how-to-play"
            className="wave-sec wave-sec-2"
            aria-labelledby="controls-title"
        >
            <div
                ref={trackRef}
                className="run2-track"
                data-pinned={pinned ? '' : undefined}
            >
                <div className="run2-stage" data-step={step}>
                    <div className="run2-head shell">
                        <p className="wave-kicker">Wave 2</p>
                        <h2
                            id="controls-title"
                            className="text-5xl uppercase sm:text-6xl"
                        >
                            How to play
                        </h2>
                    </div>
                    <div className="run2-grid shell grid items-center gap-6 lg:grid-cols-12 lg:gap-10">
                        <div className="lg:col-span-4">
                            <ol className="run2-steps">
                                {list.map((item, i) => (
                                    <li
                                        key={item.title}
                                        className="run2-step"
                                        data-on={i === step ? '' : undefined}
                                        data-done={i < step ? '' : undefined}
                                    >
                                        <span
                                            className="run2-step-n"
                                            aria-hidden="true"
                                        >
                                            {i + 1}
                                        </span>
                                        <div>
                                            <p className="text-xl font-semibold">
                                                {item.title}
                                            </p>
                                            <p className="run2-step-text mt-1 max-w-[46ch] text-haze">
                                                {item.text}
                                            </p>
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </div>
                        <div className="lg:col-span-8">
                            <RunPicture bots={bots} ready={ready} />
                        </div>
                    </div>
                </div>
            </div>

            <Controls />
        </section>
    );
}
