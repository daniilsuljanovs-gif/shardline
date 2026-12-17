/**
 * Living home page, loaded lazily after the first screen (see use-home-motion.ts).
 *
 * Most movement is CSS (home-motion.css: scroll-driven reveals, parallax, the pinned
 * "How to play" scene, cloud bands, the header progress bar). This module adds what CSS
 * cannot do alone: pausing loops off screen, the reveal fallback for browsers without
 * scroll-driven animations, counting numbers up, pointer effects (tilt, magnetic buttons,
 * cursor glow, hero parallax), drag with inertia for the shelves and the page ship.
 *
 * Pointer effects run only with a mouse (hover + fine pointer); nothing moves with
 * prefers-reduced-motion except plain dragging.
 */
import '../../css/home-motion.css';

type Cleanup = () => void;

const ENTER = 'cubic-bezier(0.16, 1, 0.3, 1)';

function listen<K extends keyof HTMLElementEventMap>(
    cleanups: Cleanup[],
    target: HTMLElement | Window,
    type: K,
    handler: (event: HTMLElementEventMap[K]) => void,
    options?: AddEventListenerOptions,
): void {
    target.addEventListener(type, handler as EventListener, options);
    cleanups.push(() =>
        target.removeEventListener(type, handler as EventListener, options),
    );
}

/** One pointermove handler per element, at most once per frame, mouse only. */
function trackPointer(
    cleanups: Cleanup[],
    el: HTMLElement,
    move: (x: number, y: number, rect: DOMRect) => void,
    leave: () => void,
): void {
    let frame = 0;
    let last: PointerEvent | null = null;
    listen(
        cleanups,
        el,
        'pointermove',
        (event) => {
            if (event.pointerType !== 'mouse') {
                return;
            }
            last = event;
            if (frame === 0) {
                frame = requestAnimationFrame(() => {
                    frame = 0;
                    if (last) {
                        const rect = el.getBoundingClientRect();
                        move(
                            last.clientX - rect.left,
                            last.clientY - rect.top,
                            rect,
                        );
                    }
                });
            }
        },
        { passive: true },
    );
    listen(cleanups, el, 'pointerleave', () => {
        cancelAnimationFrame(frame);
        frame = 0;
        leave();
    });
    cleanups.push(() => cancelAnimationFrame(frame));
}

function observe(
    cleanups: Cleanup[],
    targets: Iterable<Element>,
    callback: IntersectionObserverCallback,
    options?: IntersectionObserverInit,
): IntersectionObserver {
    const observer = new IntersectionObserver(callback, options);
    for (const target of targets) {
        observer.observe(target);
    }
    cleanups.push(() => observer.disconnect());

    return observer;
}

/** Numbers in [data-fx-count] lists count up from zero once, when the list shows up. */
function countUp(cleanups: Cleanup[], root: ParentNode): void {
    const format = new Intl.NumberFormat('en-GB');
    let frame = 0;
    const observer = observe(
        cleanups,
        root.querySelectorAll('[data-fx-count]'),
        (entries) => {
            for (const entry of entries) {
                if (!entry.isIntersecting) {
                    continue;
                }
                observer.unobserve(entry.target);
                const cells = Array.from(
                    entry.target.querySelectorAll<HTMLElement>(
                        'li > span:last-child',
                    ),
                )
                    .map((el) => ({
                        el,
                        text: el.textContent ?? '',
                        value: Number(
                            (el.textContent ?? '').replace(/\D/g, ''),
                        ),
                    }))
                    .filter((cell) => cell.value > 0);
                const start = performance.now();
                const tick = (now: number) => {
                    const t = Math.min(1, (now - start) / 600);
                    const k = 1 - Math.pow(1 - t, 3);
                    for (const cell of cells) {
                        cell.el.textContent =
                            t < 1
                                ? format.format(Math.round(cell.value * k))
                                : cell.text;
                    }
                    frame = t < 1 ? requestAnimationFrame(tick) : 0;
                };
                frame = requestAnimationFrame(tick);
            }
        },
        { threshold: 0.35 },
    );
    cleanups.push(() => cancelAnimationFrame(frame));
}

/** Mouse drag with inertia for horizontal shelves; touch keeps the native swipe. */
function dragScrollers(
    cleanups: Cleanup[],
    root: ParentNode,
    inertia: boolean,
): void {
    for (const scroller of root.querySelectorAll<HTMLElement>(
        '[data-fx-drag]',
    )) {
        let down = false;
        let startX = 0;
        let startLeft = 0;
        let lastX = 0;
        let lastTime = 0;
        let velocity = 0;
        let frame = 0;

        const settle = () => {
            scroller.style.scrollSnapType = '';
            scroller.classList.remove('is-dragging');
        };

        listen(cleanups, scroller, 'pointerdown', (event) => {
            if (event.pointerType !== 'mouse' || event.button !== 0) {
                return;
            }
            cancelAnimationFrame(frame);
            down = true;
            startX = lastX = event.clientX;
            startLeft = scroller.scrollLeft;
            lastTime = event.timeStamp;
            velocity = 0;
            scroller.setPointerCapture(event.pointerId);
            scroller.style.scrollSnapType = 'none';
            scroller.classList.add('is-dragging');
        });
        listen(cleanups, scroller, 'pointermove', (event) => {
            if (!down) {
                return;
            }
            scroller.scrollLeft = startLeft - (event.clientX - startX);
            const dt = event.timeStamp - lastTime;
            if (dt > 0) {
                velocity = (event.clientX - lastX) / dt;
            }
            lastX = event.clientX;
            lastTime = event.timeStamp;
        });
        const end = () => {
            if (!down) {
                return;
            }
            down = false;
            let speed = -velocity * 16;
            if (!inertia || Math.abs(speed) < 1) {
                settle();

                return;
            }
            const step = () => {
                scroller.scrollLeft += speed;
                speed *= 0.92;
                frame = Math.abs(speed) > 0.5 ? requestAnimationFrame(step) : 0;
                if (frame === 0) {
                    settle();
                }
            };
            frame = requestAnimationFrame(step);
        };
        listen(cleanups, scroller, 'pointerup', end);
        listen(cleanups, scroller, 'pointercancel', end);
        cleanups.push(() => cancelAnimationFrame(frame));
    }
}

/** Card tilt after the cursor, at most 8 degrees each way. */
function tilt(cleanups: Cleanup[], root: ParentNode): void {
    for (const card of root.querySelectorAll<HTMLElement>('[data-fx-tilt]')) {
        trackPointer(
            cleanups,
            card,
            (x, y, rect) => {
                card.style.setProperty(
                    '--rx',
                    `${((0.5 - y / rect.height) * 16).toFixed(2)}deg`,
                );
                card.style.setProperty(
                    '--ry',
                    `${((x / rect.width - 0.5) * 16).toFixed(2)}deg`,
                );
            },
            () => {
                card.style.removeProperty('--rx');
                card.style.removeProperty('--ry');
            },
        );
    }
}

/** Buttons lean towards the cursor, at most 6 px. */
function magnets(cleanups: Cleanup[], root: ParentNode): void {
    const clamp = (v: number) => Math.max(-6, Math.min(6, v));
    for (const button of root.querySelectorAll<HTMLElement>(
        '[data-fx-magnet]',
    )) {
        trackPointer(
            cleanups,
            button,
            (x, y, rect) => {
                button.style.translate = `${clamp((x - rect.width / 2) * 0.25).toFixed(1)}px ${clamp((y - rect.height / 2) * 0.35).toFixed(1)}px`;
            },
            () => {
                button.style.translate = '';
            },
        );
    }
}

/** Soft amber light under the cursor in dark blocks ([data-fx-glow] > .fx-glow). */
function glows(cleanups: Cleanup[], root: ParentNode): void {
    for (const block of root.querySelectorAll<HTMLElement>('[data-fx-glow]')) {
        const glow = block.querySelector<HTMLElement>(':scope > .fx-glow');
        if (!glow) {
            continue;
        }
        trackPointer(
            cleanups,
            block,
            (x, y) => {
                glow.style.transform = `translate(${x.toFixed(0)}px, ${y.toFixed(0)}px)`;
                glow.classList.add('is-on');
            },
            () => glow.classList.remove('is-on'),
        );
    }
}

/** Hero layers shift a little against the cursor (values -1..1 in --px / --py). */
function heroParallax(cleanups: Cleanup[], root: ParentNode): void {
    const hero = root.querySelector<HTMLElement>('[data-fx-hero]');
    if (!hero) {
        return;
    }
    trackPointer(
        cleanups,
        hero,
        (x, y, rect) => {
            hero.style.setProperty('--px', (x / rect.width - 0.5).toFixed(3));
            hero.style.setProperty('--py', (y / rect.height - 0.5).toFixed(3));
        },
        () => {
            hero.style.removeProperty('--px');
            hero.style.removeProperty('--py');
        },
    );
}

/** Starts everything; returns a function that removes every listener and class. */
export function startHomeMotion(root: HTMLElement = document.body): Cleanup {
    const cleanups: Cleanup[] = [];
    const html = document.documentElement;
    const reduced = window.matchMedia(
        '(prefers-reduced-motion: reduce)',
    ).matches;
    const mouse = window.matchMedia(
        '(hover: hover) and (pointer: fine)',
    ).matches;
    const scrollDriven = CSS.supports(
        '(animation-timeline: view()) and (animation-range: entry)',
    );

    html.classList.add('fx-home');
    cleanups.push(() => html.classList.remove('fx-home', 'fx-io'));

    // Infinite loops (ships, clouds, button shine) wait while their block is off screen.
    observe(cleanups, root.querySelectorAll('[data-fx-loop]'), (entries) => {
        for (const entry of entries) {
            entry.target.classList.toggle('fx-off', !entry.isIntersecting);
        }
    });

    dragScrollers(cleanups, root, !reduced);

    if (reduced) {
        return () => cleanups.forEach((cleanup) => cleanup());
    }

    // Browsers without scroll-driven animations: reveal once on intersection.
    if (!scrollDriven) {
        html.classList.add('fx-io');
        const observer = observe(
            cleanups,
            root.querySelectorAll('.fx-reveal, .fx-stagger'),
            (entries) => {
                for (const entry of entries) {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('fx-in');
                        observer.unobserve(entry.target);
                    }
                }
            },
            { rootMargin: '0px 0px -10% 0px' },
        );
    }

    countUp(cleanups, root);

    if (mouse) {
        tilt(cleanups, root);
        magnets(cleanups, root);
        glows(cleanups, root);
        heroParallax(cleanups, root);
    }

    return () => cleanups.forEach((cleanup) => cleanup());
}
