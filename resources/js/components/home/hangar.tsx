import { useState } from 'react';
import type { CSSProperties } from 'react';
import { RULES, WEAPONS } from '@/game/defs';
import type { WeaponKey } from '@/game/defs';

export type ShowcaseSkin = {
    key: string;
    title: string;
    description: string;
    color: string;
    trail: string;
    source: 'starter' | 'hangar' | 'level' | 'season' | 'gold' | 'diamond';
    unlock: string;
};

export type ShowcaseItem = {
    key: string;
    title: string;
    description: string;
    levels: number;
    per_level: number | null;
    stat: string | null;
};

export type Showcase = {
    skins: ShowcaseSkin[];
    upgrades: ShowcaseItem[];
    weapons: ShowcaseItem[];
    perks: ShowcaseItem[];
    shipLevels: { level: number; label: string }[];
    maxShipLevel: number;
};

const sourceLabel: Record<ShowcaseSkin['source'], string> = {
    starter: 'Starter',
    hangar: 'Hangar',
    level: 'Ship level',
    season: 'Season',
    gold: 'Gold honours',
    diamond: 'Diamond honours',
};

/** The drone with every upgrade at its last level, from the upgrade config. */
function fullyUpgraded(upgrades: ShowcaseItem[]) {
    const total = (stat: string) => {
        const item = upgrades.find((upgrade) => upgrade.stat === stat);

        return item ? (item.per_level ?? 0) * item.levels : 0;
    };

    return [
        {
            label: 'Hull',
            base: String(RULES.baseHull),
            max: String(RULES.baseHull + total('max_hp')),
        },
        { label: 'Speed', base: '100%', max: `${100 + total('speed_pct')}%` },
        {
            label: 'Fire rate',
            base: '100%',
            max: `${100 + total('fire_rate_pct')}%`,
        },
        { label: 'Damage', base: '100%', max: `${100 + total('damage_pct')}%` },
        {
            label: 'Pickup radius',
            base: '100%',
            max: `${100 + total('pickup_pct')}%`,
        },
        {
            label: 'Repair',
            base: 'none',
            max: total('regen')
                ? `${total('regen')} hull / ${RULES.regenEvery} s`
                : 'none',
        },
    ];
}

/**
 * Wave 4, the hangar: one drone at a time on the landing pad, large, lit in the colour of
 * its skin. The strip below switches the skin; the panel says how the skin is unlocked
 * (Gold and Diamond honours only through achievements) and what the drone does with and
 * without upgrades. Skins change the look only.
 */
export default function Hangar({ showcase }: { showcase: Showcase }) {
    const { skins, upgrades, weapons } = showcase;
    const [selected, setSelected] = useState(skins[0]?.key ?? '');
    const skin = skins.find((item) => item.key === selected) ?? skins[0];
    const stats = fullyUpgraded(upgrades);

    if (!skin) {
        return null;
    }

    return (
        <section
            id="hangar"
            className="wave-sec wave-sec-4"
            aria-labelledby="hangar-title"
            style={{ '--c': skin.color, '--t': skin.trail } as CSSProperties}
        >
            <div className="wave-art" aria-hidden="true">
                <img
                    src="/img/landing/hangar-bay-960.webp"
                    srcSet="/img/landing/hangar-bay-960.webp 960w, /img/landing/hangar-bay.webp 1920w"
                    sizes="100vw"
                    alt=""
                    width={1920}
                    height={1080}
                    loading="lazy"
                />
            </div>

            <div className="shell">
                <p className="wave-kicker">Wave 4</p>
                <div className="fx-reveal grid gap-6 lg:grid-cols-12">
                    <h2
                        id="hangar-title"
                        className="text-5xl uppercase sm:text-6xl lg:col-span-6"
                    >
                        The hangar
                    </h2>
                    <p className="max-w-[60ch] text-lg text-cloud/85 lg:col-span-6 lg:pt-2">
                        Between runs your drone sits on the pad. Pick a skin,
                        fit upgrades and choose a weapon. {skins.length} skins
                        in all: most come from the hangar, the Gold and Diamond
                        ones only from achievements.
                    </p>
                </div>
            </div>

            <div className="shell mt-10 grid items-center gap-8 lg:grid-cols-12">
                <div className="hangar-pad lg:col-span-7" aria-live="polite">
                    <span className="hangar-light" aria-hidden="true" />
                    <span className="hangar-ring" aria-hidden="true" />
                    <img
                        key={skin.key}
                        src={`/img/renders/hero-${skin.key}-512.webp`}
                        alt={`${skin.title} skin of the prospector drone`}
                        width={512}
                        height={512}
                        loading="lazy"
                        className="hangar-ship"
                    />
                </div>

                <div className="hangar-panel lg:col-span-5">
                    <p className="hangar-source" data-source={skin.source}>
                        {sourceLabel[skin.source]}
                    </p>
                    <h3 className="mt-3 font-display text-5xl leading-none font-black uppercase">
                        {skin.title}
                    </h3>
                    <p className="mt-3 text-lg text-cloud/85">
                        {skin.description}
                    </p>
                    <p className="mt-2 text-[0.9375rem] text-haze">
                        How to get it:{' '}
                        <span className="text-cloud">{skin.unlock}</span>
                    </p>

                    <table className="hangar-stats mt-6">
                        <caption className="sr-only">
                            Drone stats without upgrades and with every upgrade
                            at its last level
                        </caption>
                        <thead>
                            <tr>
                                <th scope="col">Drone</th>
                                <th scope="col">Base</th>
                                <th scope="col">All upgrades</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats.map((row) => (
                                <tr key={row.label}>
                                    <th scope="row">{row.label}</th>
                                    <td>{row.base}</td>
                                    <td>{row.max}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <p className="mt-3 text-sm text-haze">
                        Skins change the look only. Every skin flies with the
                        same numbers.
                    </p>
                </div>
            </div>

            <div className="shell mt-8">
                <ul className="hangar-strip" aria-label="Skins">
                    {skins.map((item) => (
                        <li key={item.key}>
                            <button
                                type="button"
                                className="hangar-thumb"
                                aria-pressed={item.key === skin.key}
                                data-source={item.source}
                                onClick={() => setSelected(item.key)}
                                style={{ '--c': item.color } as CSSProperties}
                            >
                                <img
                                    src={`/img/renders/hero-${item.key}-256.webp`}
                                    alt=""
                                    width={256}
                                    height={256}
                                    loading="lazy"
                                />
                                <span>{item.title}</span>
                            </button>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="shell mt-12">
                <h3 className="text-2xl tracking-wide uppercase">Weapons</h3>
                <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {weapons.map((weapon) => {
                        const def = WEAPONS[weapon.key as WeaponKey];

                        return (
                            <li key={weapon.key} className="hangar-weapon">
                                <img
                                    src={`/img/icons/icon-${weapon.key}.webp`}
                                    alt=""
                                    width={56}
                                    height={56}
                                    loading="lazy"
                                    className="size-14"
                                />
                                <div>
                                    <p className="font-semibold">
                                        {weapon.title}
                                    </p>
                                    <p className="text-sm text-haze">
                                        {weapon.description}
                                    </p>
                                    {def && (
                                        <p className="mt-1 text-sm text-cloud tabular-nums">
                                            {def.damage} damage ·{' '}
                                            {(1000 / def.interval).toFixed(1)}{' '}
                                            shots/s
                                        </p>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}
