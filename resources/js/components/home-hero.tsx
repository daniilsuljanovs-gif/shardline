import { Link, usePage } from '@inertiajs/react';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties, Ref } from 'react';
import { introMode, playHeroIntro } from '@/components/home/hero-intro';
import { Button } from '@/components/ui/button';
import '../../css/home.css';

/** Hero media from site.config.php (hero.*), with flags for the files present in public/. */
export type HeroMedia = {
    video: string | null;
    video_webm: string | null;
    poster: string | null;
    /** srcset strings of the responsive poster copies, null when none exist. */
    poster_avif?: string | null;
    poster_webp?: string | null;
    poster_width?: number;
    poster_height?: number;
    poster_mobile_avif?: string | null;
    poster_mobile_webp?: string | null;
    poster_alt?: string;
    has_video?: boolean;
    has_webm?: boolean;
    /** Recording of a real run for the "30 seconds" block. */
    gameplay?: {
        mp4: string | null;
        webm: string | null;
        poster: string;
        width: number;
        height: number;
    } | null;
};

const portrait = '(max-width: 767px) and (orientation: portrait)';

const fill = 'absolute inset-0 size-full object-cover';

/** Same markup as resources/views/partials/hero-poster.blade.php. */
function HeroPicture({ hero }: { hero: HeroMedia }) {
    return (
        <picture>
            {hero.poster_mobile_avif && (
                <source
                    type="image/avif"
                    media={portrait}
                    srcSet={hero.poster_mobile_avif}
                    sizes="100vw"
                />
            )}
            {hero.poster_mobile_webp && (
                <source
                    type="image/webp"
                    media={portrait}
                    srcSet={hero.poster_mobile_webp}
                    sizes="100vw"
                />
            )}
            {hero.poster_avif && (
                <source
                    type="image/avif"
                    srcSet={hero.poster_avif}
                    sizes="100vw"
                />
            )}
            {hero.poster_webp && (
                <source
                    type="image/webp"
                    srcSet={hero.poster_webp}
                    sizes="100vw"
                />
            )}
            <img
                src={hero.poster ?? undefined}
                alt={hero.poster_alt ?? ''}
                width={hero.poster_width ?? 1920}
                height={hero.poster_height ?? 1080}
                fetchPriority="high"
                decoding="async"
                className={`hero-poster-img ${fill}`}
            />
        </picture>
    );
}

/**
 * The video starts only after the page has loaded and the browser is idle, on screens
 * from 768 px, without data saver and reduced motion. Phones keep the poster.
 */
function useHeroVideoAllowed(hasVideo: boolean): boolean {
    const [allowed, setAllowed] = useState(false);

    useEffect(() => {
        if (!hasVideo) {
            return;
        }
        const connection = (
            navigator as Navigator & { connection?: { saveData?: boolean } }
        ).connection;
        if (
            !window.matchMedia('(min-width: 768px)').matches ||
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            connection?.saveData
        ) {
            return;
        }
        let idle = 0;
        let timer = 0;
        const start = () => {
            if ('requestIdleCallback' in window) {
                idle = window.requestIdleCallback(() => setAllowed(true), {
                    timeout: 2000,
                });
            } else {
                timer = (window as Window).setTimeout(
                    () => setAllowed(true),
                    300,
                );
            }
        };
        if (document.readyState === 'complete') {
            start();
        } else {
            window.addEventListener('load', start, { once: true });
        }

        return () => {
            window.removeEventListener('load', start);
            window.clearTimeout(timer);
            if (idle && 'cancelIdleCallback' in window) {
                window.cancelIdleCallback(idle);
            }
        };
    }, [hasVideo]);

    return allowed;
}

/**
 * The game scene behind the hero: the poster always, the looping muted video on top
 * once it is allowed and actually playing. On the first load the poster is the <img>
 * from the server HTML (#hero-boot), moved here before the first React paint, so the
 * LCP picture never waits for the app script; on client navigation React renders it.
 * Both layers fill the same box, so nothing moves when the video starts.
 */
function HeroScene({ hero }: { hero: HeroMedia }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const slotRef = useRef<HTMLSpanElement>(null);
    const [bootPoster] = useState(
        () =>
            typeof document !== 'undefined' &&
            document.querySelector('#hero-boot picture') !== null,
    );
    const [playing, setPlaying] = useState(false);
    const webm = hero.has_webm && hero.video_webm ? hero.video_webm : null;
    const mp4 = hero.has_video && hero.video ? hero.video : null;
    const showVideo = useHeroVideoAllowed(webm !== null || mp4 !== null);

    useLayoutEffect(() => {
        const boot = document.getElementById('hero-boot');
        const picture = boot?.querySelector('picture');
        if (boot && picture && slotRef.current) {
            slotRef.current.appendChild(picture);
            boot.remove();
        }
    }, []);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) {
            return;
        }
        video.muted = true;
        video.play().catch(() => {
            // Autoplay refused (power saving, browser policy): the poster stays.
        });
    }, [showVideo]);

    return (
        <div
            className="absolute inset-0 overflow-hidden"
            data-video={playing ? 'on' : undefined}
        >
            {bootPoster ? (
                <span ref={slotRef} className="contents" />
            ) : (
                hero.poster && <HeroPicture hero={hero} />
            )}
            {showVideo && (
                <video
                    ref={videoRef}
                    className={`${fill} hero-poster-img transition-opacity duration-700 ${playing ? 'opacity-100' : 'opacity-0'}`}
                    muted
                    loop
                    playsInline
                    preload="none"
                    aria-hidden="true"
                    data-test="hero-video"
                    onPlaying={() => setPlaying(true)}
                >
                    {webm && <source src={webm} type="video/webm" />}
                    {mp4 && <source src={mp4} type="video/mp4" />}
                </video>
            )}
            <HeroLive />
            <div className="hero-shade" aria-hidden="true" />
        </div>
    );
}

/**
 * Live layers over the poster while the video is not playing (phones, reduced data, before
 * the video starts): rain, a lightning flash behind the island and rising sparks. Only
 * transform and opacity move; reduced motion keeps them still (home.css).
 */
function HeroLive() {
    return (
        <div className="hero-live" aria-hidden="true">
            <span className="hero-rain" />
            <span className="hero-bolt" />
            {[0, 1, 2, 3, 4, 5].map((i) => (
                <span
                    key={i}
                    className="hero-spark"
                    style={{ '--i': i } as CSSProperties}
                />
            ))}
        </div>
    );
}

/** The fracture line under the name, revealed by the intro behind the ship. */
function ShardLine({ ref }: { ref: Ref<SVGSVGElement> }) {
    return (
        <svg
            ref={ref}
            className="hero-shard mt-3 h-6 w-full max-w-3xl text-amber"
            viewBox="0 0 1000 24"
            preserveAspectRatio="none"
            aria-hidden="true"
        >
            <path
                d="M0 14 H300 L318 4 L331 21 L346 9 L358 16 H640 L652 6 L662 18 H1000"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
            />
        </svg>
    );
}

/** Same type for the h1 and its outline copy, so the two overlap letter for letter. */
const titleType =
    'block font-display text-[clamp(3.75rem,min(19vw,16svh),9rem)] leading-[0.82] font-black tracking-[0.005em] uppercase';

/**
 * Near cloud banks at the lower corners of the hero,
 * shifted by the scroll and a little by the cursor (home-motion.css). Added only once the
 * motion chunk has loaded, so they never compete with the first screen.
 */
function HeroDepth() {
    return (
        <div className="hero-depth" aria-hidden="true">
            <div className="hero-depth-near hero-depth-near-l">
                <img
                    src="/img/landing/landing-clouds-near-736.webp"
                    srcSet="/img/landing/landing-clouds-near-368.webp 368w, /img/landing/landing-clouds-near-736.webp 736w"
                    sizes="clamp(14rem, 34vw, 28rem)"
                    alt=""
                    width={736}
                    height={294}
                    decoding="async"
                />
            </div>
            <div className="hero-depth-near hero-depth-near-r">
                <img
                    src="/img/landing/landing-clouds-near-736.webp"
                    srcSet="/img/landing/landing-clouds-near-368.webp 368w, /img/landing/landing-clouds-near-736.webp 736w"
                    sizes="clamp(14rem, 34vw, 28rem)"
                    alt=""
                    width={736}
                    height={294}
                    decoding="async"
                />
            </div>
        </div>
    );
}

export default function HomeHero({
    hero,
    decorate = false,
    rivals,
    cheapestLabel,
}: {
    hero: HeroMedia;
    /** True once the home motion chunk has loaded: adds the cloud layers. */
    decorate?: boolean;
    /** Number of rivals as a word ("four"). */
    rivals: string;
    cheapestLabel: string | null;
}) {
    const { site, auth } = usePage().props;
    const isGuest = !auth.user;
    const [mode] = useState(introMode);

    const heroRef = useRef<HTMLElement>(null);
    const titleRef = useRef<HTMLHeadingElement>(null);
    const ghostRef = useRef<HTMLSpanElement>(null);
    const crackRef = useRef<SVGSVGElement>(null);
    const lineRef = useRef<SVGSVGElement>(null);
    const slotRef = useRef<HTMLDivElement>(null);
    const moverRef = useRef<HTMLDivElement>(null);
    const flipRef = useRef<HTMLDivElement>(null);
    const trailRef = useRef<HTMLSpanElement>(null);
    const flashRef = useRef<HTMLSpanElement>(null);
    const textRef = useRef<HTMLDivElement>(null);
    const [shipVisible, setShipVisible] = useState(false);

    // The ship picture loads right after the hero picture (the LCP element), never
    // alongside it; on a fast connection that is still before the ship enters the screen.
    useEffect(() => {
        const poster = heroRef.current?.querySelector<HTMLImageElement>(
            'img[fetchpriority="high"]',
        );
        if (!poster || poster.complete) {
            setShipVisible(true);

            return;
        }
        const show = () => setShipVisible(true);
        const timer = window.setTimeout(show, 1500);
        poster.addEventListener('load', show, { once: true });
        poster.addEventListener('error', show, { once: true });

        return () => {
            window.clearTimeout(timer);
            poster.removeEventListener('load', show);
            poster.removeEventListener('error', show);
        };
    }, []);

    // After the first paint (its first frame comes from home.css), so reading the
    // layout for the flight path never holds back the hero picture.
    useEffect(() => {
        const parts = {
            hero: heroRef.current,
            title: titleRef.current,
            ghost: ghostRef.current,
            crack: crackRef.current,
            line: lineRef.current,
            slot: slotRef.current,
            mover: moverRef.current,
            flip: flipRef.current,
            trail: trailRef.current,
            flash: flashRef.current,
        };
        if (
            Object.values(parts).some((el) => el === null) ||
            !textRef.current
        ) {
            return;
        }

        return playHeroIntro(
            {
                ...(parts as {
                    [K in keyof typeof parts]: NonNullable<(typeof parts)[K]>;
                }),
                rise: Array.from(
                    textRef.current.querySelectorAll<HTMLElement>(
                        '[data-intro-rise]',
                    ),
                ),
            },
            mode,
        );
    }, [mode]);

    return (
        <section
            ref={heroRef}
            className="hero-full relative isolate flex flex-col justify-end overflow-hidden storm-sky"
            aria-labelledby="hero-title"
            data-test="hero"
            data-intro={mode}
            data-fx-hero=""
            data-fx-loop=""
        >
            <HeroScene hero={hero} />
            {decorate && <HeroDepth />}
            <span ref={flashRef} className="hero-flash" aria-hidden="true" />

            <div className="relative shell pt-28 pb-12 lg:pb-[clamp(3rem,8svh,6rem)]">
                <div className="relative w-fit">
                    <span
                        ref={ghostRef}
                        className={`${titleType} hero-title-ghost`}
                        aria-hidden="true"
                    >
                        {site.name}
                    </span>
                    <h1
                        ref={titleRef}
                        id="hero-title"
                        className={`${titleType} relative drop-shadow-[0_4px_18px_rgb(10_13_26/0.6)]`}
                    >
                        {site.name}
                    </h1>
                    <svg
                        ref={crackRef}
                        className="hero-crack"
                        viewBox="0 0 1000 60"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                    >
                        <path
                            d="M0 34 L90 30 L118 12 L140 44 L176 26 L260 30 L300 18 L322 40 L352 24 L470 28 L498 8 L516 48 L540 22 L640 30 L668 14 L690 42 L720 26 L830 30 L858 12 L878 40 L905 24 L1000 28"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="3.5"
                            strokeLinejoin="round"
                            vectorEffect="non-scaling-stroke"
                        />
                    </svg>
                    <div
                        ref={slotRef}
                        className="hero-ship-slot"
                        aria-hidden="true"
                    >
                        <div ref={moverRef} className="hero-ship-mover">
                            <span ref={trailRef} className="hero-ship-trail" />
                            <div ref={flipRef} className="hero-ship-flip">
                                <div className="hero-ship-bob">
                                    {shipVisible && (
                                        <img
                                            src="/img/landing/landing-ship-34-240.webp"
                                            srcSet="/img/landing/landing-ship-34-240.webp 240w, /img/landing/landing-ship-34-480.webp 480w"
                                            sizes="(min-width: 1024px) 15vw, 26vw"
                                            alt=""
                                            width={480}
                                            height={383}
                                            decoding="async"
                                            fetchPriority="low"
                                        />
                                    )}
                                    <span className="hero-ship-engine" />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <ShardLine ref={lineRef} />

                <div ref={textRef} className="mt-5 max-w-xl lg:mt-7">
                    <p
                        className="font-display text-xl leading-tight font-extrabold tracking-wide text-cloud uppercase sm:text-3xl"
                        data-intro-rise=""
                    >
                        {site.tagline}
                    </p>
                    <p
                        className="mt-3 max-w-[46ch] text-base leading-relaxed text-cloud/90 sm:mt-4 sm:text-xl"
                        data-intro-rise=""
                    >
                        Pilot a prospector drone over a floating crystal mine.
                        Break the Stormborn waves, outscore {rivals} rivals and
                        take a spot on the leaderboard.
                    </p>

                    <div
                        className="mt-6 grid grid-cols-2 gap-3 sm:mt-8 sm:flex sm:flex-wrap"
                        data-intro-rise=""
                    >
                        {isGuest ? (
                            <>
                                <Button
                                    asChild
                                    size="lg"
                                    className="fx-shine relative"
                                >
                                    <Link href="/register" data-fx-magnet="">
                                        Create account
                                    </Link>
                                </Button>
                                <Button asChild size="lg" variant="outline">
                                    <Link href="/login">Sign in</Link>
                                </Button>
                            </>
                        ) : (
                            <>
                                <Button
                                    asChild
                                    size="lg"
                                    className="fx-shine relative"
                                >
                                    <Link href="/play" data-fx-magnet="">
                                        Play now
                                    </Link>
                                </Button>
                                {site.shop_visible && (
                                    <Button
                                        asChild
                                        size="lg"
                                        variant="ghost"
                                        className="px-3 underline-offset-4 hover:underline"
                                    >
                                        <a href="#prices">See prices</a>
                                    </Button>
                                )}
                            </>
                        )}
                    </div>

                    <p
                        className="mt-5 max-w-[46ch] text-sm text-haze sm:mt-6 sm:text-[0.9375rem]"
                        data-intro-rise=""
                    >
                        {isGuest
                            ? 'Free to play in the browser with a free account. Nothing to install.'
                            : 'Free to play in the browser. Nothing to install.'}
                        {site.shop_visible && cheapestLabel && (
                            <>
                                {' '}
                                Optional {site.coin.name} packages from{' '}
                                {cheapestLabel},{' '}
                                {site.currency.taxes_note.toLowerCase()}.
                            </>
                        )}{' '}
                        {site.min_age}+ for accounts and purchases.
                    </p>
                </div>
            </div>
            <a href="#game" className="hero-cue" aria-label="Scroll to wave 1">
                <span>Wave 1</span>
                <svg
                    viewBox="0 0 24 24"
                    width="20"
                    height="20"
                    aria-hidden="true"
                >
                    <path
                        d="M5 9l7 7 7-7"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                    />
                </svg>
            </a>
        </section>
    );
}
