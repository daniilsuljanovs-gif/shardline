import { usePage } from '@inertiajs/react';
import PackageGrid from '@/components/package-grid';
import type { CustomAmount, Package } from '@/types';
import PageHead from '@/components/page-head';

export default function Shop({
    packages,
    customAmount,
}: {
    packages: Package[];
    customAmount: CustomAmount;
}) {
    const { site } = usePage().props;

    return (
        <>
            <PageHead
                title="Prices"
                description="In-game currency packages with fixed prices, taxes included. One-time payments, never a subscription, custom amount available."
            />
            <div className="relative isolate overflow-hidden border-b border-seam storm-sky">
                <picture>
                    <img
                        src="/img/landing/hangar-bay.webp"
                        srcSet="/img/landing/hangar-bay-960.webp 960w, /img/landing/hangar-bay.webp 1920w"
                        sizes="100vw"
                        alt=""
                        width={1920}
                        height={1080}
                        fetchPriority="high"
                        className="absolute inset-0 -z-10 size-full object-cover opacity-40"
                    />
                </picture>
                <div className="absolute inset-x-0 bottom-0 -z-10 h-2/3 bg-gradient-to-t from-basalt to-transparent" />
                <div className="mx-auto max-w-6xl px-4 pt-14 pb-12 sm:px-6 sm:pt-20">
                    <h1 className="text-[clamp(3rem,9vw,6.5rem)] leading-[0.9] uppercase">
                        {site.coin.name} packages
                    </h1>
                    <p className="mt-5 max-w-2xl text-lg text-haze">
                        {site.coin.name} unlock permanent upgrades, weapons,
                        perks, skins and extra lives in the game. Choose a
                        package or enter your own amount.
                    </p>
                </div>
            </div>
            <section className="mx-auto max-w-6xl px-4 py-12">
                <PackageGrid packages={packages} customAmount={customAmount} />
            </section>
        </>
    );
}
