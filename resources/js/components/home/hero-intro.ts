/**
 * Intro of the home hero, played with the Web Animations API (transform, opacity and a mask).
 *
 * Full version (first visit in the session, about 2.2 s): a soft storm flash, the ship flies in
 * from the left along an arc with an amber trail, the name appears behind it through a moving
 * mask, an amber crack runs over the letters once, the ship overshoots, turns round and settles
 * beside the name; then the tagline, text and buttons rise in.
 * Short version (later visits, 0.6 s): the name, the ship and the text fade in.
 *
 * Every animated element has its final look in CSS and its first frame in home.css
 * ([data-intro]:not([data-intro-done])); the animations fill backwards from that frame and
 * are cancelled at the end, when data-intro-done switches the first-frame rules off.
 */

export type IntroMode = 'full' | 'short' | 'none';

export type IntroParts = {
    hero: HTMLElement;
    title: HTMLElement;
    ghost: HTMLElement;
    crack: Element;
    line: Element;
    slot: HTMLElement;
    mover: HTMLElement;
    flip: HTMLElement;
    trail: HTMLElement;
    flash: HTMLElement;
    rise: HTMLElement[];
};

const STORAGE_KEY = 'home-intro-seen';
const ENTER = 'cubic-bezier(0.16, 1, 0.3, 1)';

/** Which intro to play; read once before the first paint. */
export function introMode(): IntroMode {
    if (typeof window === 'undefined') {
        return 'none';
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return 'none';
    }
    if (window.scrollY > 200) {
        return 'short';
    }
    try {
        return window.sessionStorage.getItem(STORAGE_KEY) ? 'short' : 'full';
    } catch {
        return 'short';
    }
}

function rememberIntro(): void {
    try {
        window.sessionStorage.setItem(STORAGE_KEY, '1');
    } catch {
        // Storage blocked: the next visit plays the full intro again, nothing else breaks.
    }
}

/** Soft-edged mask sweeping left to right: 82.5% hides the element, 17.5% shows all of it. */
function maskFrames(): Keyframe[] {
    const base = {
        maskImage: 'linear-gradient(90deg, #000 45%, transparent 55%)',
        maskSize: '300% 100%',
        maskRepeat: 'no-repeat',
    };

    return [
        { ...base, maskPosition: '82.5% 0' },
        { ...base, maskPosition: '17.5% 0' },
    ];
}

function riseFrames(distance: number, blur: number): Keyframe[] {
    return [
        {
            opacity: 0,
            transform: `translateY(${distance}px)`,
            filter: `blur(${blur}px)`,
        },
        { opacity: 1, transform: 'none', filter: 'blur(0px)' },
    ];
}

type Point = { x: number; y: number; r: number };

/**
 * Flight path of the ship in px relative to its final box, through the title:
 * off screen at the lower left, title start, title end (slightly higher), overshoot right, home.
 */
function flightFrames(parts: IntroParts): {
    frames: Keyframe[];
    titleIn: number;
    titleOut: number;
} {
    const s = parts.slot.getBoundingClientRect();
    const t = parts.title.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    const mid = t.top + t.height * 0.5;
    const at = (cx: number, cy: number, r: number): Point => ({
        x: cx - s.width / 2 - s.left,
        y: cy - s.height / 2 - s.top,
        r,
    });
    const offsets = [0, 0.22, 0.5, 0.72, 1];
    const points: Point[] = [
        at(-s.width * 0.8, mid + t.height * 0.55, -48),
        at(t.left, mid + t.height * 0.05, -40),
        at(t.right, mid - t.height * 0.15, -36),
        at(
            Math.min(
                Math.max(s.right, t.right) + s.width * 0.55,
                vw + s.width * 0.1,
            ),
            Math.min(s.top, t.top) + s.height * 0.25,
            -14,
        ),
        { x: 0, y: 0, r: 0 },
    ];
    const easings = [
        'cubic-bezier(0.45, 0, 0.75, 1)',
        'linear',
        'cubic-bezier(0.2, 0.6, 0.35, 1)',
        ENTER,
        'linear',
    ];

    return {
        frames: points.map((p, i) => ({
            offset: offsets[i],
            easing: easings[i],
            opacity: 1,
            transform: `translate(${p.x}px, ${p.y}px) rotate(${p.r}deg)`,
        })),
        titleIn: offsets[1],
        titleOut: offsets[2],
    };
}

/** Starts the intro; returns a function that stops it and leaves the final state. */
export function playHeroIntro(parts: IntroParts, mode: IntroMode): () => void {
    if (mode === 'none' || typeof parts.hero.animate !== 'function') {
        parts.hero.dataset.introDone = '';

        return () => {};
    }
    rememberIntro();

    const animations: Animation[] = [];
    const run = (
        el: Element,
        frames: Keyframe[],
        options: KeyframeAnimationOptions,
    ): Animation => {
        const animation = el.animate(frames, { fill: 'both', ...options });
        animations.push(animation);

        return animation;
    };

    if (mode === 'short') {
        run(parts.ghost, [{ opacity: 0.6 }, { opacity: 0 }], {
            duration: 500,
        });
        run(parts.title, maskFrames(), {
            duration: 450,
            easing: 'cubic-bezier(0.33, 0, 0.3, 1)',
        });
        run(parts.line, maskFrames(), {
            duration: 450,
            delay: 100,
            easing: 'cubic-bezier(0.33, 0, 0.3, 1)',
        });
        run(
            parts.mover,
            [
                {
                    opacity: 0,
                    transform: 'translate(-40%, 12%) rotate(-10deg)',
                },
                { opacity: 1, transform: 'none' },
            ],
            { duration: 560, easing: ENTER },
        );
        parts.rise.forEach((el, i) =>
            run(el, riseFrames(12, 6), {
                duration: 420,
                delay: 120 + i * 50,
                easing: ENTER,
            }),
        );
    } else {
        const start = 150;
        const duration = 1850;
        const flight = flightFrames(parts);
        const cross = (flight.titleOut - flight.titleIn) * duration;
        // The mask edge follows the ship centre: it starts a little before the title
        // and ends a little after it, because the soft edge is 30% of the title wide.
        const maskDelay = start + flight.titleIn * duration - 0.15 * cross;
        const maskDuration = 1.3 * cross;

        run(
            parts.flash,
            [{ opacity: 0 }, { opacity: 0.7, offset: 0.18 }, { opacity: 0 }],
            {
                duration: 520,
                delay: 60,
                easing: 'ease-out',
            },
        );
        run(
            parts.ghost,
            [{ opacity: 0.8 }, { opacity: 0.8, offset: 0.72 }, { opacity: 0 }],
            { duration: 1500 },
        );
        const mover = run(parts.mover, flight.frames, {
            duration,
            delay: start,
        });
        // The ship flies mirrored (nose right), turns back at the overshoot and,
        // where it rests on the left of the name (phones), turns once more to face it.
        const turn = 'cubic-bezier(0.65, 0, 0.35, 1)';
        const facesRight =
            getComputedStyle(parts.slot)
                .getPropertyValue('--ship-face')
                .trim() === '-1';
        run(
            parts.flip,
            [
                { transform: 'scaleX(-1)' },
                { transform: 'scaleX(-1)', offset: 0.68, easing: turn },
                { transform: 'scaleX(1)', offset: 0.8 },
                ...(facesRight
                    ? [
                          {
                              transform: 'scaleX(1)',
                              offset: 0.88,
                              easing: turn,
                          },
                          { transform: 'scaleX(-1)', offset: 0.98 },
                      ]
                    : []),
                { transform: `scaleX(${facesRight ? -1 : 1})` },
            ],
            { duration, delay: start },
        );
        run(
            parts.trail,
            [
                { opacity: 0 },
                { opacity: 0.85, offset: 0.18 },
                { opacity: 0.85, offset: 0.5 },
                { opacity: 0, offset: 0.68 },
                { opacity: 0 },
            ],
            { duration, delay: start },
        );
        run(parts.title, maskFrames(), {
            duration: maskDuration,
            delay: maskDelay,
        });
        run(parts.crack, maskFrames(), {
            duration: maskDuration,
            delay: maskDelay + 40,
        });
        run(
            parts.crack,
            [{ opacity: 1 }, { opacity: 1, offset: 0.55 }, { opacity: 0 }],
            {
                duration: maskDuration + 520,
                delay: maskDelay + 40,
                easing: 'cubic-bezier(0.7, 0, 0.84, 0)',
            },
        );
        run(parts.line, maskFrames(), {
            duration: maskDuration,
            delay: maskDelay + 80,
        });
        parts.rise.forEach((el, i) =>
            run(el, riseFrames(16, 8), {
                duration: 520,
                delay: 1450 + i * 70,
                easing: ENTER,
            }),
        );

        // Fonts may arrive after the first frame and change the title width:
        // recompute the path once they are ready (the ship is still off screen then).
        if (document.fonts && document.fonts.status !== 'loaded') {
            void document.fonts.ready.then(() => {
                if (mover.playState !== 'finished' && mover.effect) {
                    (mover.effect as KeyframeEffect).setKeyframes(
                        flightFrames(parts).frames,
                    );
                }
            });
        }
    }

    let stopped = false;
    const stop = () => {
        if (stopped) {
            return;
        }
        stopped = true;
        parts.hero.dataset.introDone = '';
        animations.forEach((animation) => animation.cancel());
    };
    void Promise.all(animations.map((a) => a.finished))
        .then(stop)
        .catch(() => {
            // Cancelled from outside (page left): nothing to clean up.
        });

    return stop;
}
