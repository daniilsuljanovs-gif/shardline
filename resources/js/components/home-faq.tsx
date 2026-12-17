import { Link, usePage } from '@inertiajs/react';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Bot } from '@/game/types';
import type { CustomAmount, Package } from '@/types';

/** FAQ from content/faq.php (site.config.php 'faq'). */
export type FaqItem = { q: string; a: string; a_shop?: string };
export type FaqGroup = { title: string; items: FaqItem[] };

/** Turns "[text](/path)" into links; everything else stays plain text. */
function withLinks(text: string): ReactNode[] {
    const parts: ReactNode[] = [];
    const pattern = /\[([^\]]+)\]\((\/[^)\s]*)\)/g;
    let last = 0;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(text)) !== null) {
        parts.push(text.slice(last, match.index));
        parts.push(
            <Link
                key={match.index}
                href={match[2]}
                className="text-amber underline underline-offset-4"
            >
                {match[1]}
            </Link>,
        );
        last = match.index + match[0].length;
    }
    parts.push(text.slice(last));

    return parts;
}

function listJoin(words: string[]): string {
    if (words.length < 2) {
        return words.join('');
    }

    return `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
}

export default function HomeFaq({
    groups,
    bots,
    packages,
    customAmount,
}: {
    groups: FaqGroup[];
    bots: Bot[];
    packages: Package[];
    customAmount: CustomAmount | null;
}) {
    const { site } = usePage().props;
    const pricesShown =
        site.shop_visible &&
        packages.length > 0 &&
        customAmount !== null &&
        customAmount.enabled;

    const values: Record<string, string> = {
        name: site.name,
        coin: site.coin.name,
        coin_singular: site.coin.singular,
        descriptor: site.descriptor,
        support_email: site.support.email,
        reply_within: site.support.reply_within,
        support_hours: site.support.hours,
        min_age: String(site.min_age),
        methods: site.payment_methods.join(' or '),
        currency: site.currency.code,
        taxes: site.currency.taxes_note.toLowerCase(),
        rivals: listJoin(bots.map((bot) => bot.name)),
        packages: listJoin(
            packages.map(
                (p) =>
                    `${p.title}, ${p.coins.toLocaleString('en-GB')} ${site.coin.name} for ${p.price_label}`,
            ),
        ),
        custom_min: customAmount?.min_label ?? '',
        custom_max: customAmount?.max_label ?? '',
    };
    const fill = (text: string) =>
        text.replace(/\{(\w+)\}/g, (all, key: string) => values[key] ?? all);

    if (groups.length === 0) {
        return null;
    }

    return (
        <section
            id="faq"
            className="shell grid gap-10 pt-0 lg:grid-cols-12"
            aria-labelledby="faq-title"
        >
            <div className="lg:col-span-6">
                <div className="fx-reveal lg:sticky lg:top-24">
                    <h2
                        id="faq-title"
                        className="text-5xl uppercase sm:text-6xl"
                    >
                        Questions
                    </h2>
                    <p className="mt-5 text-haze">
                        Something else?{' '}
                        <Link
                            href="/contact"
                            className="text-amber underline underline-offset-4"
                        >
                            Contact support
                        </Link>
                        , we reply within {site.support.reply_within}.
                    </p>
                </div>
            </div>
            <div className="lg:col-span-6">
                {groups.map((group) => (
                    <div
                        key={group.title}
                        className="fx-reveal mb-10 last:mb-0"
                    >
                        <h3 className="border-b border-amber/40 pb-2 text-2xl tracking-wide uppercase">
                            {fill(group.title)}
                        </h3>
                        {group.items.map((item) => {
                            const answer =
                                pricesShown && item.a_shop
                                    ? item.a_shop
                                    : item.a;

                            return (
                                <details
                                    key={item.q}
                                    name="faq"
                                    className="faq group border-b border-seam"
                                >
                                    <summary className="flex items-center justify-between gap-4 py-4 text-lg font-semibold hover:text-amber">
                                        {fill(item.q)}
                                        <ChevronDown className="faq-chevron size-5 shrink-0 text-haze transition-transform" />
                                    </summary>
                                    <p className="max-w-[65ch] pb-5 text-haze">
                                        {withLinks(fill(answer))}
                                    </p>
                                </details>
                            );
                        })}
                    </div>
                ))}
            </div>
        </section>
    );
}
