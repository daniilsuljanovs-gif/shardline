import type { CSSProperties } from 'react';
import type { Showcase } from '@/components/home/hangar';

/** Effect of one level as a short label ("+20 hull"), from the upgrade config. */
function perLevel(stat: string | null, value: number | null): string {
    if (value === null) {
        return '';
    }
    switch (stat) {
        case 'max_hp':
            return `+${value} hull`;
        case 'regen':
            return `${value} hull every 4 s`;
        default:
            return `+${value}%`;
    }
}

/**
 * Progression in short: upgrade branches with their levels, the ship level (the sum of all
 * upgrade levels) with its fixed rewards. Numbers come from the game config.
 */
export default function Progression({ showcase }: { showcase: Showcase }) {
    const { upgrades, perks, shipLevels, maxShipLevel } = showcase;

    return (
        <div className="shell grid gap-6 lg:grid-cols-12">
            <div className="prog-card lg:col-span-7">
                <h3 className="text-3xl tracking-wide uppercase">
                    {upgrades.length} upgrade branches
                </h3>
                <p className="mt-2 text-[0.9375rem] text-haze">
                    Each branch has fixed levels with a fixed effect. Levels
                    stay with your drone for good.
                </p>
                <ul className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
                    {upgrades.map((upgrade) => (
                        <li
                            key={upgrade.key}
                            className="flex items-center gap-3"
                        >
                            <img
                                src={`/img/icons/icon-${upgrade.key}.webp`}
                                alt=""
                                width={48}
                                height={48}
                                loading="lazy"
                                className="size-12 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                                <p className="flex items-baseline justify-between gap-2">
                                    <span className="font-semibold">
                                        {upgrade.title}
                                    </span>
                                    <span className="text-sm text-amber tabular-nums">
                                        {perLevel(
                                            upgrade.stat,
                                            upgrade.per_level,
                                        )}
                                    </span>
                                </p>
                                <span className="sr-only">
                                    {upgrade.levels} levels
                                </span>
                                <span className="prog-pips" aria-hidden="true">
                                    {Array.from(
                                        { length: upgrade.levels },
                                        (_, i) => (
                                            <span
                                                key={i}
                                                style={
                                                    {
                                                        '--i': i,
                                                    } as CSSProperties
                                                }
                                            />
                                        ),
                                    )}
                                </span>
                            </div>
                        </li>
                    ))}
                </ul>
                {perks.length > 0 && (
                    <p className="mt-6 text-[0.9375rem] text-haze">
                        Perks, always on once unlocked:{' '}
                        {perks.map((perk, i) => (
                            <span key={perk.key}>
                                <span className="text-cloud">{perk.title}</span>{' '}
                                (
                                {perk.description
                                    .replace(/\.$/, '')
                                    .toLowerCase()}
                                ){i < perks.length - 1 ? ', ' : '.'}
                            </span>
                        ))}
                    </p>
                )}
            </div>

            <div className="prog-card lg:col-span-5">
                <h3 className="text-3xl tracking-wide uppercase">Ship level</h3>
                <p className="mt-2 text-[0.9375rem] text-haze">
                    Your ship level is the sum of all upgrade levels, from 0 to{' '}
                    {maxShipLevel}. These levels pay out once, always the same:
                </p>
                <ol className="prog-levels mt-6">
                    {shipLevels.map((step) => (
                        <li
                            key={step.level}
                            style={
                                {
                                    '--at': `${(step.level / maxShipLevel) * 100}%`,
                                } as CSSProperties
                            }
                        >
                            <span className="prog-level-n">{step.level}</span>
                            <span className="prog-level-label">
                                {step.label}
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
        </div>
    );
}
