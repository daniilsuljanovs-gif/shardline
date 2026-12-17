import { useEffect, useRef, useState } from 'react';
import type { HeroMedia } from '@/components/home-hero';

type Gameplay = NonNullable<HeroMedia['gameplay']>;

/**
 * Wave 3, "30 seconds of a run": a recording of a real run in the browser, cut from the
 * game as it is. Nothing is downloaded until the block comes near the screen
 * (preload="none"); then it plays muted and loops while it is in view, unless the visitor
 * prefers reduced motion or saves data. The button pauses and resumes it.
 */
export default function GameplayReel({ gameplay }: { gameplay: Gameplay }) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [playing, setPlaying] = useState(false);

    useEffect(() => {
        const video = videoRef.current;
        if (!video) {
            return;
        }
        const connection = (
            navigator as Navigator & { connection?: { saveData?: boolean } }
        ).connection;
        if (
            window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
            connection?.saveData
        ) {
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    video.muted = true;
                    video.play().catch(() => {
                        // Autoplay refused: the poster and the play button stay.
                    });
                } else {
                    video.pause();
                }
            },
            { threshold: 0.35 },
        );
        observer.observe(video);

        return () => observer.disconnect();
    }, []);

    const toggle = () => {
        const video = videoRef.current;
        if (!video) {
            return;
        }
        if (video.paused) {
            video.muted = true;
            void video.play().catch(() => {});
        } else {
            video.pause();
        }
    };

    return (
        <section
            id="gameplay"
            className="wave-sec wave-sec-3"
            aria-labelledby="gameplay-title"
        >
            <div className="shell">
                <p className="wave-kicker">Wave 3</p>
                <div className="fx-reveal grid gap-6 lg:grid-cols-12">
                    <h2
                        id="gameplay-title"
                        className="text-5xl uppercase sm:text-6xl lg:col-span-6"
                    >
                        30 seconds of a run
                    </h2>
                    <p className="max-w-[60ch] text-lg text-cloud/85 lg:col-span-6 lg:pt-2">
                        Recorded in the browser, straight from the game: the
                        first three waves with the free Twin Blaster and
                        auto-fire on. No edits, no speed-up.
                    </p>
                </div>
            </div>

            <div className="shell mt-10">
                <figure className="reel-frame">
                    <span
                        className="reel-corner reel-corner-tl"
                        aria-hidden="true"
                    />
                    <span
                        className="reel-corner reel-corner-tr"
                        aria-hidden="true"
                    />
                    <span
                        className="reel-corner reel-corner-bl"
                        aria-hidden="true"
                    />
                    <span
                        className="reel-corner reel-corner-br"
                        aria-hidden="true"
                    />
                    <video
                        ref={videoRef}
                        className="reel-video"
                        width={gameplay.width}
                        height={gameplay.height}
                        poster={`${gameplay.poster}.webp`}
                        muted
                        loop
                        playsInline
                        preload="none"
                        onPlay={() => setPlaying(true)}
                        onPause={() => setPlaying(false)}
                        data-test="gameplay-video"
                        aria-label="Recording of a run: the drone fires at the Stormborn while four rivals fly on the same platform"
                    >
                        {gameplay.webm && (
                            <source src={gameplay.webm} type="video/webm" />
                        )}
                        {gameplay.mp4 && (
                            <source src={gameplay.mp4} type="video/mp4" />
                        )}
                    </video>
                    <button
                        type="button"
                        className="reel-toggle"
                        onClick={toggle}
                        aria-label={
                            playing
                                ? 'Pause the recording'
                                : 'Play the recording'
                        }
                    >
                        {playing ? (
                            <svg
                                viewBox="0 0 24 24"
                                width="22"
                                height="22"
                                aria-hidden="true"
                            >
                                <path
                                    d="M7 5h4v14H7zM13 5h4v14h-4z"
                                    fill="currentColor"
                                />
                            </svg>
                        ) : (
                            <svg
                                viewBox="0 0 24 24"
                                width="22"
                                height="22"
                                aria-hidden="true"
                            >
                                <path d="M8 5l11 7-11 7z" fill="currentColor" />
                            </svg>
                        )}
                    </button>
                    <figcaption className="reel-caption">
                        <span>Waves 1–3</span>
                        <span>Twin Blaster</span>
                        <span>Auto-fire on</span>
                    </figcaption>
                </figure>
            </div>
        </section>
    );
}
