import type { CSSProperties } from 'react';
import type { Bot, Entry } from '@/game/types';
import { formatNumber } from '@/lib/format';

/** A call sign of the rival ladder (site config), with the avatar of the dock rivals. */
export type LadderRival = {
    key: string;
    name: string;
    score: number;
    sprite?: string;
    color?: string;
    hue?: number;
};

type Look = { sprite: string; color: string; hue: number };

/**
 * Avatar of a board line: arena rivals fly their own drone, dock rivals a rival drone turned
 * to their colour, pilots (you and other players) the starter Prospector.
 */
function lookOf(entry: Entry, bots: Bot[], ladder: LadderRival[]): Look {
    if (entry.is_bot) {
        const bot = bots.find((b) => b.name === entry.name);
        if (bot) {
            return { sprite: bot.sprite ?? 'rival', color: bot.color, hue: 0 };
        }
        const rival = ladder.find((r) => r.name === entry.name);
        if (rival?.sprite) {
            return {
                sprite: rival.sprite,
                color: rival.color ?? '#94a3b8',
                hue: rival.hue ?? 0,
            };
        }
    }

    return { sprite: 'hero-prospector', color: '#f59e0b', hue: 0 };
}

function Avatar({ look, size }: { look: Look; size: 256 | 512 }) {
    return (
        <img
            src={`/img/renders/${look.sprite}-256.webp`}
            srcSet={
                size === 512
                    ? `/img/renders/${look.sprite}-256.webp 256w, /img/renders/${look.sprite}-512.webp 512w`
                    : undefined
            }
            sizes={size === 512 ? '(min-width: 1024px) 10rem, 30vw' : undefined}
            alt=""
            width={256}
            height={256}
            loading="lazy"
            className="hb-ship"
            style={
                look.hue ? { filter: `hue-rotate(${look.hue}deg)` } : undefined
            }
        />
    );
}

const places = ['1st', '2nd', '3rd'];

/**
 * The home page leaderboard: the top three on a podium with their drones, the rest as rows
 * with a small avatar. Same entries as the board in the game (best score per call sign).
 */
export default function HomeBoard({
    entries,
    bots,
    ladder,
}: {
    entries: Entry[];
    bots: Bot[];
    ladder: LadderRival[];
}) {
    const top = entries.slice(0, 3);
    const rest = entries.slice(3);

    return (
        <div className="hb" data-test="leaderboard">
            <ol className="hb-podium" aria-label="Top three">
                {top.map((entry, i) => {
                    const look = lookOf(entry, bots, ladder);

                    return (
                        <li
                            key={`${entry.name}-${i}`}
                            className="hb-top"
                            data-place={i + 1}
                            data-you={entry.is_you ? '' : undefined}
                            style={{ '--c': look.color } as CSSProperties}
                        >
                            <span className="hb-glow" aria-hidden="true" />
                            <Avatar look={look} size={512} />
                            <span className="hb-place">{places[i]}</span>
                            <span className="hb-name">
                                {entry.name}
                                {entry.is_you && (
                                    <span className="hb-you">You</span>
                                )}
                            </span>
                            {entry.title && (
                                <span
                                    className="hb-title"
                                    data-test="leaderboard-title"
                                >
                                    {entry.title}
                                </span>
                            )}
                            <span className="hb-score">
                                {formatNumber(entry.score)}
                            </span>
                        </li>
                    );
                })}
            </ol>

            {rest.length > 0 && (
                <ol className="hb-rows" start={4}>
                    {rest.map((entry, i) => {
                        const look = lookOf(entry, bots, ladder);

                        return (
                            <li
                                key={`${entry.name}-${i}`}
                                className="hb-row"
                                data-you={entry.is_you ? '' : undefined}
                                data-test={
                                    entry.is_you ? 'leaderboard-you' : undefined
                                }
                                style={{ '--c': look.color } as CSSProperties}
                            >
                                <span className="hb-n">{i + 4}</span>
                                <span className="hb-avatar">
                                    <Avatar look={look} size={256} />
                                </span>
                                <span className="hb-row-name">
                                    {entry.name}
                                    {entry.title && (
                                        <span
                                            className="hb-title"
                                            data-test="leaderboard-title"
                                        >
                                            {entry.title}
                                        </span>
                                    )}
                                </span>
                                {entry.is_you && (
                                    <span className="hb-you">You</span>
                                )}
                                <span className="hb-row-score">
                                    {formatNumber(entry.score)}
                                </span>
                            </li>
                        );
                    })}
                </ol>
            )}
        </div>
    );
}
