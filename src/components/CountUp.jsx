import { useEffect, useRef, useState } from 'react';

// Counts from 0 up to `end` once the number scrolls into view.
// Shows the final number straight away for people who prefer reduced motion
// or when the browser can't tell us the element is visible.
const skipAnimation = () =>
    typeof window === 'undefined'
    || !('IntersectionObserver' in window)
    || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const CountUp = ({ end, suffix = '', duration = 1800 }) => {
    const ref = useRef(null);
    const [value, setValue] = useState(() => (skipAnimation() ? end : 0));

    useEffect(() => {
        const el = ref.current;
        if (!el || skipAnimation()) return undefined;

        let frame;
        const run = () => {
            const start = performance.now();
            const tick = (now) => {
                const t = Math.min(1, (now - start) / duration);
                const eased = 1 - Math.pow(1 - t, 3); // ease-out: fast start, gentle finish
                setValue(Math.round(eased * end));
                if (t < 1) frame = requestAnimationFrame(tick);
            };
            frame = requestAnimationFrame(tick);
        };

        const io = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) {
                io.disconnect();
                run();
            }
        }, { threshold: 0.4 });
        io.observe(el);

        return () => {
            io.disconnect();
            cancelAnimationFrame(frame);
        };
    }, [end, duration]);

    return (
        <span ref={ref} aria-label={`${end}${suffix}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
            <span aria-hidden="true">{value}{suffix}</span>
        </span>
    );
};

export default CountUp;
