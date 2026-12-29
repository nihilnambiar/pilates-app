import { useEffect, useRef, useState } from "react";

// Shows only the poster until the video is on screen, then loads and plays it.
// Pauses again when it leaves, so off-screen clips cost nothing.
export default function LazyVideo({ src, poster, label, style }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setSeen(true);
        el.play().catch(() => {});
      } else {
        el.pause();
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // `src` only exists after the first intersection, so play once it is attached.
  useEffect(() => { if (seen) ref.current?.play().catch(() => {}); }, [seen]);

  return (
    <video ref={ref} src={seen ? src : undefined} poster={poster} aria-label={label}
      muted loop playsInline preload="none" style={style} />
  );
}
