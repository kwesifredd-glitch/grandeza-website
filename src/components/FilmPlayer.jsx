import { useRef, useState } from 'react';
import { Play } from 'lucide-react';

/* Brand film: shows a cover image and only loads the video once play is pressed */
const FilmPlayer = ({ src, poster, title, duration }) => {
    const [playing, setPlaying] = useState(false);
    const videoRef = useRef(null);

    return (
        <div className={`film-player${playing ? ' is-playing' : ''}`}>
            {playing ? (
                <video
                    ref={videoRef}
                    src={src}
                    poster={poster}
                    controls
                    autoPlay
                    playsInline
                    preload="auto"
                    title={title}
                />
            ) : (
                <button type="button" className="film-cover" onClick={() => setPlaying(true)} aria-label={`Play ${title} (${duration})`}>
                    <img src={poster} alt="" loading="lazy" decoding="async" />
                    <span className="film-play" aria-hidden="true"><Play size={30} fill="currentColor" /></span>
                    <span className="film-duration" aria-hidden="true">{duration}</span>
                </button>
            )}
        </div>
    );
};

export default FilmPlayer;
