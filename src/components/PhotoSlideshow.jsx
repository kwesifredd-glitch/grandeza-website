import { useEffect, useRef, useState } from 'react';

/* Crossfading photo slideshow with a slow zoom on each photo.
   Pauses while hovered or off-screen; no zoom for reduced-motion visitors. */
const PhotoSlideshow = ({ slides, interval = 5000, label }) => {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const [visible, setVisible] = useState(true);
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || !('IntersectionObserver' in window)) return undefined;
        const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.2 });
        io.observe(el);
        return () => io.disconnect();
    }, []);

    useEffect(() => {
        if (paused || !visible || slides.length < 2) return undefined;
        const t = setTimeout(() => setActive((a) => (a + 1) % slides.length), interval);
        return () => clearTimeout(t);
    }, [active, paused, visible, interval, slides.length]);

    return (
        <div
            ref={ref}
            className="photo-slideshow"
            role="region"
            aria-roledescription="carousel"
            aria-label={label}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            {slides.map((s, i) => (
                <img
                    key={s.src}
                    src={s.src}
                    alt={s.alt}
                    className={`photo-slide${i === active ? ' is-active' : ''}`}
                    loading="lazy"
                    decoding="async"
                    aria-hidden={i !== active}
                />
            ))}
            {slides[active].caption && (
                <div className="photo-slide-caption" aria-live="polite">{slides[active].caption}</div>
            )}
            <div className="photo-slide-dots">
                {slides.map((s, i) => (
                    <button
                        key={s.src}
                        type="button"
                        className={i === active ? 'is-active' : ''}
                        aria-label={`Show photo ${i + 1}${s.caption ? `: ${s.caption}` : ''}`}
                        aria-current={i === active}
                        onClick={() => setActive(i)}
                    >
                        <span style={i === active && !paused && visible ? { animationDuration: `${interval}ms` } : undefined} />
                    </button>
                ))}
            </div>
        </div>
    );
};

export default PhotoSlideshow;
