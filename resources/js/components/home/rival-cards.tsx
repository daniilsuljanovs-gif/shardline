import type { CSSProperties } from 'react';
import { BOT_STYLES } from '@/game/defs';
import type { Bot, BotStyle } from '@/game/types';

const botStyles: Record<BotStyle, string> = {
    aggressive: 'Charges straight at the nearest target.',
    sniper: 'Keeps its distance and picks off targets from range.',
    tank: 'Heavier, slower hull that soaks up hits.',
    collector: 'Goes after crystal pickups before anything else.',
};

/**
 * The rivals as large portraits: each drone over a glow in its own colour, the card tilts
 * after the cursor (home-motion) and the drone lifts with a brighter glow on hover. Hull and
 * speed come from the rival styles of the game; the skill bar compares the skill settings
 * from the site config (the strongest one fills the bar).
 */
export default function RivalCards({ bots }: { bots: Bot[] }) {
    const strongest = Math.max(...bots.map((bot) => bot.skill)) || 1;

    return (
        <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-6">
            {bots.map((bot, i) => {
                const style = BOT_STYLES[bot.style];

                return (
                    <li
                        key={bot.key}
                        className="portrait-card"
                        style={{ '--i': i, '--c': bot.color } as CSSProperties}
                        data-fx-tilt=""
                    >
                        <div className="fx-tilt-body portrait-body">
                            <div className="portrait-art">
                                <span
                                    className="portrait-glow"
                                    aria-hidden="true"
                                />
                                <img
                                    src={`/img/renders/${bot.sprite ?? 'rival'}-512.webp`}
                                    srcSet={`/img/renders/${bot.sprite ?? 'rival'}-256.webp 256w, /img/renders/${bot.sprite ?? 'rival'}-512.webp 512w`}
                                    sizes="(min-width: 1024px) 15rem, 40vw"
                                    alt=""
                                    width={512}
                                    height={512}
                                    loading="lazy"
                                    className="portrait-img"
                                />
                            </div>
                            <p className="mt-4 font-display text-3xl leading-none font-extrabold tracking-wide uppercase">
                                {bot.name}
                            </p>
                            <p className="mt-2 flex-1 text-[0.9375rem] leading-snug text-haze">
                                {botStyles[bot.style]}
                            </p>
                            <dl className="portrait-stats">
                                <div>
                                    <dt>Hull</dt>
                                    <dd>{style.hp}</dd>
                                </div>
                                <div>
                                    <dt>Speed</dt>
                                    <dd>{style.speed}</dd>
                                </div>
                            </dl>
                            <div className="mt-3" aria-hidden="true">
                                <span className="text-xs tracking-wide text-haze uppercase">
                                    Skill
                                </span>
                                <span className="mt-1 block h-1.5 overflow-hidden bg-seam">
                                    <span
                                        className="block h-full origin-left"
                                        style={{
                                            backgroundColor: bot.color,
                                            transform: `scaleX(${(bot.skill / strongest).toFixed(3)})`,
                                        }}
                                    />
                                </span>
                            </div>
                        </div>
                    </li>
                );
            })}
        </ul>
    );
}
