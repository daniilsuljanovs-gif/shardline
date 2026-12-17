import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type Wave = {
    /** id of the section element this wave starts at. */
    id: string;
    /** Short name shown next to the wave number. */
    label: string;
};

function reducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The page read as a run: every block of the home page is a wave. The header shows
 * "Wave N" for the block in the middle of the screen, and a rail on the right edge (wide
 * screens) has one mark per wave and the drone flying down it. Clicking a mark scrolls to
 * that block. With reduced motion the number and the drone still follow the page, without
 * any movement in between.
 */
export default function WaveHud({ waves }: { waves: Wave[] }) {
    const [current, setCurrent] = useState(0);
    const [slot, setSlot] = useState<HTMLElement | null>(null);
    const railRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setSlot(document.querySelector<HTMLElement>('[data-wave-slot]'));
    }, []);

    useEffect(() => {
        const sections = waves
            .map((wave) => document.getElementById(wave.id))
            .filter((el): el is HTMLElement => el !== null);
        if (sections.length === 0) {
            return;
        }
        let frame = 0;
        const update = () => {
            frame = 0;
            const line = window.innerHeight * 0.45;
            let index = 0;
            let within = 0;
            sections.forEach((el, i) => {
                const box = el.getBoundingClientRect();
                if (box.top <= line) {
                    index = i;
                    within = Math.min(
                        1,
                        (line - box.top) / Math.max(1, box.height),
                    );
                }
            });
            const atEnd =
                window.innerHeight + window.scrollY >=
                document.documentElement.scrollHeight - 4;
            if (atEnd) {
                index = sections.length - 1;
                within = 1;
            }
            setCurrent(index);
            const progress =
                sections.length > 1
                    ? Math.min(
                          1,
                          (index + (index < sections.length - 1 ? within : 0)) /
                              (sections.length - 1),
                      )
                    : 0;
            railRef.current?.style.setProperty('--wave-p', progress.toFixed(4));
            document.documentElement.dataset.wave = String(index + 1);
        };
        const onScroll = () => {
            if (!frame) {
                frame = window.requestAnimationFrame(update);
            }
        };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
            window.cancelAnimationFrame(frame);
            delete document.documentElement.dataset.wave;
        };
    }, [waves]);

    const go = (id: string) => {
        document.getElementById(id)?.scrollIntoView({
            behavior: reducedMotion() ? 'auto' : 'smooth',
            block: 'start',
        });
    };

    const wave = waves[current];
    const counter = (
        <span className="wave-counter" aria-hidden="true">
            <span className="wave-counter-word">Wave</span>
            <span key={current} className="wave-counter-num">
                {current + 1}
            </span>
            <span className="wave-counter-label">{wave?.label}</span>
        </span>
    );

    return (
        <>
            {slot && createPortal(counter, slot)}
            <nav
                ref={railRef}
                className="wave-rail"
                aria-label="Page waves"
                data-test="wave-rail"
            >
                <ol>
                    {waves.map((item, i) => (
                        <li key={item.id}>
                            <button
                                type="button"
                                className="wave-tick"
                                data-on={i <= current ? '' : undefined}
                                aria-current={
                                    i === current ? 'step' : undefined
                                }
                                onClick={() => go(item.id)}
                            >
                                <span className="sr-only">
                                    Wave {i + 1}: {item.label}
                                </span>
                                <span
                                    className="wave-tick-name"
                                    aria-hidden="true"
                                >
                                    {item.label}
                                </span>
                            </button>
                        </li>
                    ))}
                </ol>
                <span className="wave-marker" aria-hidden="true">
                    <img
                        src="/img/sprites/hero-prospector.webp"
                        alt=""
                        width={192}
                        height={192}
                        draggable={false}
                    />
                    <span className="wave-marker-label">
                        <b>{current + 1}</b> {wave?.label}
                    </span>
                </span>
            </nav>
        </>
    );
}
