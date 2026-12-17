import { Link, usePage } from '@inertiajs/react';
import CatalogShelves from '@/components/home/catalog-shelves';
import type { CatalogItem } from '@/components/home/catalog-shelves';
import GameplayReel from '@/components/home/gameplay-reel';
import Hangar from '@/components/home/hangar';
import type { Showcase } from '@/components/home/hangar';
import HomeBoard from '@/components/home/home-board';
import type { LadderRival } from '@/components/home/home-board';
import HomeLogin from '@/components/home/home-login';
import Progression from '@/components/home/progression';
import RivalCards from '@/components/home/rival-cards';
import RunScene from '@/components/home/run-scene';
import SeasonBand from '@/components/home/season-band';
import Stormborn from '@/components/home/stormborn';
import WaveHud from '@/components/home/wave-hud';
import type { Wave } from '@/components/home/wave-hud';
import HomeFaq from '@/components/home-faq';
import type { FaqGroup } from '@/components/home-faq';
import HomeHero from '@/components/home-hero';
import type { HeroMedia } from '@/components/home-hero';
import PackageGrid from '@/components/package-grid';
import PageHead from '@/components/page-head';
import { Button } from '@/components/ui/button';
import type { Bot, Entry } from '@/game/types';
import { useHomeMotion } from '@/hooks/use-home-motion';
import type { CustomAmount, Package } from '@/types';
import type { Season } from '@/types/world';
import '../../css/home-waves.css';

const numberWords = ['no', 'one', 'two', 'three', 'four', 'five', 'six'];

/** The blocks of the page as waves of a run (header counter and the rail on the right). */
const waves: Wave[] = [
    { id: 'game', label: 'Launch' },
    { id: 'how-to-play', label: 'How to play' },
    { id: 'gameplay', label: '30 seconds' },
    { id: 'hangar', label: 'Hangar' },
    { id: 'stormborn', label: 'Leviathan' },
    { id: 'progression', label: 'Progression' },
    { id: 'leaderboard', label: 'Leaderboard' },
    { id: 'final', label: 'Take the line' },
];

function countWord(n: number): string {
    return numberWords[n] ?? String(n);
}

export default function Welcome({
    packages,
    customAmount,
    bots,
    ladder = [],
    leaderboard,
    catalog,
    hero,
    faq = [],
    season,
    showcase,
}: {
    packages: Package[];
    customAmount: CustomAmount | null;
    bots: Bot[];
    ladder?: LadderRival[];
    leaderboard: Entry[];
    catalog: CatalogItem[];
    hero: HeroMedia;
    faq?: FaqGroup[];
    season?: Season;
    showcase: Showcase;
}) {
    const { site, auth } = usePage().props;
    const coin = site.coin.name;
    const cheapest = [...packages].sort((a, b) => a.price - b.price)[0];
    const showShop =
        site.shop_visible && packages.length > 0 && customAmount !== null;
    const rivals = countWord(bots.length);
    const motionReady = useHomeMotion();

    return (
        <>
            <PageHead
                title={site.tagline}
                description={
                    `${site.name} is a free browser drone arena shooter: hold off the Stormborn waves, outscore ${rivals} rivals and climb the leaderboard.` +
                    (showShop
                        ? ` Optional ${coin} packages with fixed prices, ${site.currency.taxes_note.toLowerCase()}, one-time payments.`
                        : ' Free account, nothing to install.')
                }
            />

            <HomeHero
                hero={hero}
                decorate={motionReady}
                rivals={rivals}
                cheapestLabel={
                    showShop ? (cheapest?.price_label ?? null) : null
                }
            />

            <section
                id="game"
                className="wave-sec wave-sec-1"
                aria-labelledby="game-title"
            >
                <div className="shell">
                    <p className="wave-kicker">Wave 1</p>
                    <div className="fx-reveal grid gap-6 lg:grid-cols-12">
                        <h2
                            id="game-title"
                            className="text-5xl uppercase sm:text-6xl lg:col-span-6"
                        >
                            A drone arena above the storm
                        </h2>
                        <p className="max-w-[60ch] text-lg text-cloud/85 lg:col-span-6 lg:pt-2">
                            {site.name} is a top-down arena shooter that runs in
                            your browser. You pilot a small prospector drone
                            over a crystal mine floating in a storm sky. The
                            storm has come alive: crystal creatures, the
                            Stormborn, want the platform back. Hold it as long
                            as you can and finish with a higher score than your
                            rivals.
                        </p>
                    </div>
                </div>

                <div className="shell mt-16">
                    <h3
                        id="rivals-title"
                        className="text-3xl tracking-wide uppercase sm:text-4xl"
                    >
                        Your rivals on the arena
                    </h3>
                    <p className="mt-2 max-w-[60ch] text-[0.9375rem] text-haze">
                        {countWord(bots.length).replace(/^./, (c) =>
                            c.toUpperCase(),
                        )}{' '}
                        drones fly every run with you. Each has its own call
                        sign and its own way to fight.
                    </p>
                    <RivalCards bots={bots} />
                </div>
            </section>

            <RunScene rivals={rivals} bots={bots} ready={motionReady} />

            {hero.gameplay && <GameplayReel gameplay={hero.gameplay} />}

            <Hangar showcase={showcase} />

            {showShop && catalog.length > 0 && (
                <div className="wave-sec wave-sec-4b">
                    <section
                        id="shop-items"
                        className="shell"
                        aria-labelledby="items-title"
                    >
                        <div className="fx-reveal grid gap-6 lg:grid-cols-12">
                            <h2
                                id="items-title"
                                className="text-5xl uppercase sm:text-6xl lg:col-span-6"
                            >
                                What {coin} buy
                            </h2>
                            <p className="max-w-[60ch] text-lg text-haze lg:col-span-6 lg:pt-2">
                                {coin} are spent in the hangar between runs, on
                                items with a fixed price and a known effect.
                                There are no loot boxes, no random drops and no
                                prize draws. You see what you get before you buy
                                it.
                            </p>
                        </div>

                        <CatalogShelves catalog={catalog} coin={coin} />
                    </section>

                    <section
                        id="prices"
                        className="shell pt-16"
                        aria-labelledby="prices-title"
                    >
                        <div className="fx-reveal grid gap-6 lg:grid-cols-12">
                            <h2
                                id="prices-title"
                                className="text-5xl uppercase sm:text-6xl lg:col-span-6"
                            >
                                Prices
                            </h2>
                            <p className="max-w-[60ch] text-lg text-haze lg:col-span-6 lg:pt-2">
                                The game is free to play. If you want upgrades,
                                buy {coin} once and spend them in the hangar.
                                Prices in {site.currency.code},{' '}
                                {site.currency.taxes_note.toLowerCase()}.
                            </p>
                        </div>
                        <div className="fx-reveal mt-10">
                            <PackageGrid
                                packages={packages}
                                customAmount={customAmount}
                            />
                        </div>
                    </section>
                </div>
            )}

            <Stormborn />

            <section
                id="progression"
                className="wave-sec wave-sec-6"
                aria-labelledby="progression-title"
            >
                <div className="shell">
                    <p className="wave-kicker">Wave 6</p>
                    <div className="fx-reveal grid gap-6 lg:grid-cols-12">
                        <h2
                            id="progression-title"
                            className="text-5xl uppercase sm:text-6xl lg:col-span-6"
                        >
                            What you keep between runs
                        </h2>
                        <p className="max-w-[60ch] text-lg text-cloud/85 lg:col-span-6 lg:pt-2">
                            A run ends, your drone does not. Upgrades, ship
                            level, season rewards and achievements stay on your
                            account, and every one of them has a fixed effect.
                        </p>
                    </div>
                </div>
                <div className="mt-10">
                    <Progression showcase={showcase} />
                </div>
                <WorldAndSeason season={season} />
            </section>

            <section
                id="leaderboard"
                className="wave-sec wave-sec-7"
                aria-labelledby="leaderboard-title"
            >
                <div className="wave-art" aria-hidden="true">
                    <img
                        src="/img/landing/landing-clouds-far-960.webp"
                        srcSet="/img/landing/landing-clouds-far-960.webp 960w, /img/landing/landing-clouds-far.webp 1920w"
                        sizes="100vw"
                        alt=""
                        width={1920}
                        height={1080}
                        loading="lazy"
                    />
                </div>
                <div className="shell">
                    <div className="fx-reveal grid gap-6 lg:grid-cols-12 lg:items-end">
                        <div className="lg:col-span-6">
                            <p className="wave-kicker">Wave 7</p>
                            <h2
                                id="leaderboard-title"
                                className="text-5xl uppercase sm:text-7xl"
                            >
                                Leaderboard
                            </h2>
                        </div>
                        <div className="lg:col-span-6">
                            <p className="max-w-[56ch] text-lg text-cloud/85">
                                One line per call sign with the best score of a
                                finished run. You and your rivals share the
                                board. Finish a run with a free account and your
                                best score goes up here.
                            </p>
                            <Button asChild size="lg" className="mt-6">
                                <Link
                                    href={auth.user ? '/play' : '/register'}
                                    data-fx-magnet=""
                                >
                                    {auth.user
                                        ? 'Open the hangar'
                                        : 'Create account'}
                                </Link>
                            </Button>
                        </div>
                    </div>
                    <div className="mt-12">
                        <HomeBoard
                            entries={leaderboard}
                            bots={bots}
                            ladder={ladder}
                        />
                    </div>
                </div>
            </section>

            <div id="final" className="wave-sec wave-sec-8">
                <div className="wave-art" aria-hidden="true">
                    <img
                        src="/img/site-bg-960.webp"
                        srcSet="/img/site-bg-960.webp 960w, /img/site-bg.webp 1920w"
                        sizes="100vw"
                        alt=""
                        width={1920}
                        height={1080}
                        loading="lazy"
                    />
                </div>
                <HomeFaq
                    groups={faq}
                    bots={bots}
                    packages={packages}
                    customAmount={customAmount}
                />

                <div className="shell mt-24">
                    <section
                        className="final-card relative isolate overflow-hidden"
                        aria-labelledby="cta-title"
                        data-fx-cta=""
                        data-fx-glow=""
                        data-fx-loop=""
                    >
                        <span className="fx-glow" aria-hidden="true" />
                        <img
                            src="/img/hero/hero-poster-1280.webp"
                            srcSet="/img/hero/hero-poster-768.webp 768w, /img/hero/hero-poster-1280.webp 1280w, /img/hero/hero-poster-1920.webp 1920w"
                            sizes="(min-width: 1408px) 88rem, 100vw"
                            alt=""
                            width={1920}
                            height={1080}
                            loading="lazy"
                            className="final-art"
                        />
                        <div className="grid items-center gap-10 px-6 py-14 sm:px-10 lg:grid-cols-12 lg:py-20">
                            <div
                                className={
                                    auth.user
                                        ? 'text-center lg:col-span-12'
                                        : 'lg:col-span-7'
                                }
                            >
                                <h2
                                    id="cta-title"
                                    className="fx-reveal text-6xl uppercase sm:text-8xl"
                                >
                                    Take the line
                                </h2>
                                <p
                                    className={`fx-reveal mt-4 max-w-[50ch] text-lg text-cloud/90 ${auth.user ? 'mx-auto' : ''}`}
                                >
                                    {auth.user
                                        ? 'The platform is waiting. Pick a weapon in the hangar and take off.'
                                        : 'A free account is all you need. Your scores are saved, and the hangar keeps everything you unlock.'}
                                </p>
                                <div
                                    className={`fx-reveal relative mt-8 flex w-full flex-col gap-3 sm:w-fit sm:flex-row ${auth.user ? 'mx-auto justify-center' : ''}`}
                                >
                                    <Button
                                        asChild
                                        size="lg"
                                        className="fx-shine relative"
                                    >
                                        <Link
                                            href={
                                                auth.user
                                                    ? '/play'
                                                    : '/register'
                                            }
                                            data-fx-magnet=""
                                            data-fx-cta-target=""
                                        >
                                            {auth.user
                                                ? 'Play now'
                                                : 'Create account'}
                                        </Link>
                                    </Button>
                                    <span
                                        className="fx-cta-ship"
                                        aria-hidden="true"
                                    >
                                        <img
                                            src="/img/sprites/hero-prospector.webp"
                                            alt=""
                                            width={192}
                                            height={192}
                                            loading="lazy"
                                        />
                                    </span>
                                </div>
                            </div>
                            {!auth.user && (
                                <div className="lg:col-span-5">
                                    <HomeLogin />
                                </div>
                            )}
                        </div>
                    </section>
                </div>
            </div>

            {motionReady && <WaveHud waves={waves} />}
        </>
    );
}

/**
 * "The world" (three sentences of the lore), then the current season as a wide band with
 * its whole reward track.
 */
function WorldAndSeason({ season }: { season?: Season }) {
    return (
        <>
            <section
                id="world"
                className="shell grid gap-6 pt-20 lg:grid-cols-12"
                aria-labelledby="world-title"
            >
                <h2
                    id="world-title"
                    className="fx-reveal text-5xl uppercase sm:text-6xl lg:col-span-6"
                >
                    The world
                </h2>
                <div className="fx-reveal lg:col-span-6 lg:pt-2">
                    <p className="max-w-[62ch] text-lg text-haze">
                        Nobody alive remembers the ground. A storm closed the
                        sky a generation ago, and people live on platforms above
                        it, kept in the air by amber shards. Prospectors fly out
                        to cut those shards from drifting rock, and the
                        Stormborn are waiting for them there.
                    </p>
                    <p className="mt-4">
                        <Link
                            href="/lore"
                            className="font-semibold text-amber underline underline-offset-4"
                        >
                            Read The Long Storm
                        </Link>
                    </p>
                </div>
            </section>
            {season && (
                <div className="shell mt-14">
                    <SeasonBand season={season} />
                </div>
            )}
        </>
    );
}
