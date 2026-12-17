import { ChevronsUp, Crosshair, Heart, Sparkles } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { ItemType } from '@/game/types';
import { formatNumber } from '@/lib/format';

export type CatalogItem = {
    key: string;
    type: ItemType;
    title: string;
    description: string;
    price: number;
    color: string | null;
    /** Picture path when the file exists, null when there is none yet. */
    icon?: string | null;
};

const typeIcons: Record<ItemType, LucideIcon> = {
    upgrade: ChevronsUp,
    weapon: Crosshair,
    perk: Sparkles,
    skin: Sparkles,
    life: Heart,
};

/**
 * Item picture in the catalog. Without its own art a skin is shown as the base drone
 * recoloured in the skin colour, other items as a type symbol (no requests for missing files).
 */
function ItemIcon({ item }: { item: CatalogItem }) {
    const guess =
        item.type === 'skin'
            ? `/img/sprites/hero-${item.key}.webp`
            : `/img/icons/icon-${item.key}.webp`;
    const src = item.icon === undefined ? guess : item.icon;

    if (src) {
        return (
            <img
                src={src}
                alt=""
                width={64}
                height={64}
                loading="lazy"
                draggable={false}
                className="relative size-16 shrink-0 object-contain"
            />
        );
    }

    if (item.type === 'skin') {
        const base = '/img/sprites/hero-prospector.webp';

        return (
            <span className="relative size-16 shrink-0" aria-hidden="true">
                <img
                    src={base}
                    alt=""
                    width={64}
                    height={64}
                    loading="lazy"
                    draggable={false}
                    className="size-16 object-contain grayscale"
                />
                <span
                    className="absolute inset-0 mix-blend-color"
                    style={{
                        backgroundColor: item.color ?? '#f59e0b',
                        mask: `url(${base}) center / contain no-repeat`,
                    }}
                />
            </span>
        );
    }

    const Icon = typeIcons[item.type];

    return (
        <span
            className="relative flex size-16 shrink-0 items-center justify-center border border-seam bg-basalt-raise text-amber"
            aria-hidden="true"
        >
            <Icon className="size-7" />
        </span>
    );
}

/**
 * Little scene played over the item picture on hover: how the item works in a run.
 * Keys are the game's own weapon and perk keys (game/defs); other items get no scene.
 */
const effects: Partial<Record<string, string>> = {
    blaster: 'shot',
    scatter: 'fan',
    lance: 'beam',
    seekers: 'seek',
    overcharge: 'shot',
    dash: 'dash',
    shield: 'ring',
    magnet: 'pull',
};

function Effect({ kind }: { kind: string }) {
    const parts = kind === 'fan' || kind === 'pull' ? 3 : 1;

    return (
        <span className={`fx-effect fx-effect-${kind}`} aria-hidden="true">
            {Array.from({ length: parts }, (_, i) => (
                <span key={i} style={{ '--i': i } as CSSProperties} />
            ))}
        </span>
    );
}

const groups: { type: ItemType; title: string; note: string }[] = [
    {
        type: 'upgrade',
        title: 'Upgrades',
        note: 'Permanent, bought level by level. Level 1 price shown.',
    },
    {
        type: 'weapon',
        title: 'Weapons',
        note: 'Unlock once, pick one before each run.',
    },
    { type: 'perk', title: 'Perks', note: 'Unlock once, always active.' },
    { type: 'skin', title: 'Skins', note: 'Change the look only.' },
    {
        type: 'life',
        title: 'Extra lives',
        note: 'Kept until used, one revive each.',
    },
];

/**
 * The catalog as shelves: one horizontal strip per item type, dragged with the mouse
 * (with inertia) or swiped, snapping to the cards. Every card shows its fixed price.
 */
export default function CatalogShelves({
    catalog,
    coin,
}: {
    catalog: CatalogItem[];
    coin: string;
}) {
    return (
        <div className="mt-12 space-y-12">
            {groups.map((group) => {
                const items = catalog.filter(
                    (item) => item.type === group.type,
                );
                if (items.length === 0) {
                    return null;
                }

                return (
                    <div key={group.type} className="fx-reveal">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 border-b border-amber/40 pb-2">
                            <h3 className="text-2xl tracking-wide uppercase">
                                {group.title}
                            </h3>
                            <p className="text-sm text-haze">{group.note}</p>
                        </div>
                        <ul
                            className="fx-shelf -mx-4 mt-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-3 sm:-mx-8 sm:scroll-px-8 sm:px-8"
                            tabIndex={0}
                            aria-label={`${group.title}: scroll sideways for more`}
                            data-fx-drag=""
                        >
                            {items.map((item) => {
                                const effect = effects[item.key];

                                return (
                                    <li
                                        key={item.key}
                                        className="fx-card flex w-60 shrink-0 snap-start flex-col border border-seam bg-basalt-raise/60 p-4"
                                    >
                                        <span className="relative flex h-16 items-center">
                                            <ItemIcon item={item} />
                                            {effect && <Effect kind={effect} />}
                                        </span>
                                        <p className="mt-3 font-semibold">
                                            {item.title}
                                        </p>
                                        <p className="mt-1 flex-1 text-[0.9375rem] leading-snug text-haze">
                                            {item.description}
                                        </p>
                                        <p className="mt-3 border-t border-seam pt-3 font-semibold whitespace-nowrap tabular-nums">
                                            {item.price === 0 ? (
                                                <span className="text-haze">
                                                    Free
                                                </span>
                                            ) : (
                                                <>
                                                    {item.type ===
                                                        'upgrade' && (
                                                        <span className="font-normal text-haze">
                                                            from{' '}
                                                        </span>
                                                    )}
                                                    {formatNumber(item.price)}{' '}
                                                    <span className="font-normal text-haze">
                                                        {coin}
                                                    </span>
                                                </>
                                            )}
                                        </p>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                );
            })}
        </div>
    );
}
