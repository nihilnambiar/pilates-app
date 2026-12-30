import { useRef, useState } from "react";
import { Play } from "lucide-react";

const VIDEOS = [1, 2, 3, 4];

// Nothing downloads until someone taps play. Starting one clip pauses the others.
export default function MemberVideos() {
  const refs = useRef({});
  const [started, setStarted] = useState({});

  const play = (n) => {
    setStarted((s) => ({ ...s, [n]: true }));
    refs.current[n].play().catch(() => {});
    refs.current[n].focus();
  };
  const pauseOthers = (n) => VIDEOS.forEach((v) => v !== n && refs.current[v]?.pause());

  return (
    <div className="videos">
      {VIDEOS.map((n) => (
        <div key={n} className="video">
          <video ref={(el) => { refs.current[n] = el; }} src={`/gallery/t${n}.mp4`} poster={`/gallery/posters/t${n}.jpg`}
            preload="none" playsInline controls={Boolean(started[n])} tabIndex={-1}
            onPlay={() => pauseOthers(n)} aria-label={`Member video ${n}`} />
          {!started[n] && (
            <button type="button" onClick={() => play(n)} aria-label={`Play member video ${n}`}>
              <span><Play size={16} fill="currentColor" aria-hidden="true" />Play</span>
            </button>
          )}
        </div>
      ))}
    </div>
  );
}
