import { useEffect, useRef, useState } from "react";

// Loads the poster as the video gets near, and the video itself once on screen.
// Pauses again when it leaves, so off-screen clips cost nothing.
export default function LazyVideo({ src, poster, label, style, priority = false }) {
  const ref = useRef(null);
  const [near, setNear] = useState(priority);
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
    const nearby = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setNear(true); nearby.disconnect(); }
    }, { rootMargin: "600px" });
    nearby.observe(el);
    return () => { observer.disconnect(); nearby.disconnect(); };
  }, []);

  // `src` only exists after the first intersection, so play once it is attached.
  useEffect(() => { if (seen) ref.current?.play().catch(() => {}); }, [seen]);

  return (
    <video ref={ref} src={seen ? src : undefined} poster={near ? poster : undefined} aria-label={label}
      muted loop playsInline preload="none" style={style} />
  );
}
