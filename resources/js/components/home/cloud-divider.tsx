/**
 * Band of storm clouds between two home sections. The two clouds part as the band
 * scrolls into view; with `bolt` a lightning bolt lights up once in the gap.
 * Static (clouds apart, no bolt) without scroll-driven animations or with reduced motion.
 */
export default function CloudDivider({ bolt = false }: { bolt?: boolean }) {
    return (
        <div
            className="fx-divider pointer-events-none relative mt-12 h-24 overflow-x-clip sm:h-28"
            aria-hidden="true"
        >
            <img
                src="/img/landing/landing-clouds-near-736.webp"
                srcSet="/img/landing/landing-clouds-near-368.webp 368w, /img/landing/landing-clouds-near-736.webp 736w"
                sizes="min(27rem, 62vw)"
                alt=""
                width={736}
                height={294}
                loading="lazy"
                className="fx-divider-l absolute top-0 left-[-8%] w-[min(27rem,62vw)] opacity-40"
            />
            <img
                src="/img/landing/landing-clouds-near-736.webp"
                srcSet="/img/landing/landing-clouds-near-368.webp 368w, /img/landing/landing-clouds-near-736.webp 736w"
                sizes="min(27rem, 62vw)"
                alt=""
                width={736}
                height={294}
                loading="lazy"
                className="fx-divider-r absolute top-6 right-[-10%] w-[min(24rem,56vw)] -scale-x-100 opacity-30"
            />
            {bolt && (
                <svg
                    className="fx-bolt absolute top-0 left-1/2 h-20 w-10 -translate-x-1/2 text-storm opacity-0 sm:h-24"
                    viewBox="0 0 40 120"
                >
                    <path
                        d="M24 0 L8 54 H20 L12 120 L34 44 H21 L30 0 Z"
                        fill="currentColor"
                    />
                </svg>
            )}
        </div>
    );
}
