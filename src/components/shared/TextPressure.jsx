// Ported from https://codepen.io/JuanFuentes/full/rgXKGQ
import { useEffect, useRef, useState, useMemo, useCallback } from 'react';

const dist = (a, b) => {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  return Math.sqrt(dx * dx + dy * dy);
};

const getAttr = (distance, maxDist, minVal, maxVal) => {
  const val = maxVal - Math.abs((maxVal * distance) / maxDist);
  return Math.max(minVal, val + minVal);
};

const debounce = (func, delay) => {
  let timeoutId;
  return (...args) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};

const TextPressure = ({
  text = 'Compressa',
  fontFamily = 'Roboto Flex',
  // Self-hosted: the original Compressa demo font (Cloudinary) was permanently
  // taken down (account disabled), so the pressure effect silently stopped
  // rendering — the font-variation-settings had nothing to animate. Roboto
  // Flex has both wght and wdth axes and is bundled locally to avoid relying
  // on a third-party account again.
  fontUrl = '/fonts/RobotoFlex-Variable.woff2',
  width = true,
  weight = true,
  italic = true,
  alpha = false,
  flex = true,
  stroke = false,
  scale = false,
  textColor = '#FFFFFF',
  strokeColor = '#FF0000',
  strokeWidth = 2,
  className = '',
  minFontSize = 24,
}) => {
  const containerRef = useRef(null);
  const titleRef     = useRef(null);
  const spansRef     = useRef([]);
  const mouseRef     = useRef({ x: 0, y: 0 });
  const cursorRef    = useRef({ x: 0, y: 0 });

  const [fontSize,    setFontSize]    = useState(minFontSize);
  const [scaleY,      setScaleY]      = useState(1);
  const [lineHeight,  setLineHeight]  = useState(1);

  const chars = text.split('');

  useEffect(() => {
    const handleMouseMove = e => {
      cursorRef.current.x = e.clientX;
      cursorRef.current.y = e.clientY;
    };
    const handleTouchMove = e => {
      cursorRef.current.x = e.touches[0].clientX;
      cursorRef.current.y = e.touches[0].clientY;
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });

    if (containerRef.current) {
      const { left, top, width: w, height: h } = containerRef.current.getBoundingClientRect();
      mouseRef.current  = { x: left + w / 2, y: top + h / 2 };
      cursorRef.current = { ...mouseRef.current };
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
    };
  }, []);

  const setSize = useCallback(() => {
    if (!containerRef.current || !titleRef.current) return;
    const { width: cW, height: cH } = containerRef.current.getBoundingClientRect();
    let newFontSize = Math.max(cW / (chars.length / 2), minFontSize);
    setFontSize(newFontSize);
    setScaleY(1);
    setLineHeight(1);
    requestAnimationFrame(() => {
      if (!titleRef.current) return;
      const textRect = titleRef.current.getBoundingClientRect();
      if (scale && textRect.height > 0) {
        const yRatio = cH / textRect.height;
        setScaleY(yRatio);
        setLineHeight(yRatio);
      }
    });
  }, [chars.length, minFontSize, scale]);

  useEffect(() => {
    const debouncedSetSize = debounce(setSize, 100);
    debouncedSetSize();
    window.addEventListener('resize', debouncedSetSize);
    return () => window.removeEventListener('resize', debouncedSetSize);
  }, [setSize]);

  useEffect(() => {
    let rafId;
    let settled = 0;     // frames in a row with nothing to change
    let onScreen = true;

    // Stop once the letters have settled or the headline is off screen, and start
    // again on any movement. Otherwise this measures every letter on every frame.
    const wake = () => {
      settled = 0;
      if (!rafId && onScreen) rafId = requestAnimationFrame(animate);
    };
    const animate = () => {
      rafId = 0;
      let changed = false;
      mouseRef.current.x += (cursorRef.current.x - mouseRef.current.x) / 15;
      mouseRef.current.y += (cursorRef.current.y - mouseRef.current.y) / 15;

      if (titleRef.current) {
        const titleRect = titleRef.current.getBoundingClientRect();
        const maxDist   = titleRect.width / 2;

        // Batch all geometry reads first, then all style writes. Reading
        // getBoundingClientRect right after writing a style (the original
        // interleaved loop) forces the browser to synchronously recompute
        // layout on every iteration — up to ~20x per frame, 60 times a
        // second. Separating reads from writes lets layout settle once.
        const updates = spansRef.current.map(span => {
          if (!span) return null;
          const rect = span.getBoundingClientRect();
          const d = dist(mouseRef.current, { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 });
          const wdth    = width  ? Math.floor(getAttr(d, maxDist, 5, 200))   : 100;
          const wght    = weight ? Math.floor(getAttr(d, maxDist, 100, 900)) : 400;
          const italVal = italic ? getAttr(d, maxDist, 0, 1).toFixed(2)      : 0;
          const alphaVal= alpha  ? getAttr(d, maxDist, 0, 1).toFixed(2)      : 1;
          return { span, fvs: `'wght' ${wght}, 'wdth' ${wdth}, 'ital' ${italVal}`, alphaVal };
        });

        updates.forEach(u => {
          if (!u) return;
          if (u.span.style.fontVariationSettings !== u.fvs) { u.span.style.fontVariationSettings = u.fvs; changed = true; }
          if (alpha && u.span.style.opacity !== u.alphaVal) u.span.style.opacity = u.alphaVal;
        });
      }
      settled = changed ? 0 : settled + 1;
      if (settled < 30 && onScreen) rafId = requestAnimationFrame(animate);
    };

    const events = ['mousemove', 'touchmove', 'scroll', 'resize'];
    events.forEach((e) => window.addEventListener(e, wake, { passive: true }));
    const visibility = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; wake(); });
    visibility.observe(containerRef.current);
    const size = new ResizeObserver(wake); // the font loading or resizing moves the letters
    size.observe(titleRef.current);
    return () => {
      cancelAnimationFrame(rafId);
      events.forEach((e) => window.removeEventListener(e, wake));
      visibility.disconnect();
      size.disconnect();
    };
  }, [width, weight, italic, alpha]);

  const styleEl = useMemo(() => (
    <style dangerouslySetInnerHTML={{ __html: `
      @font-face {
        font-family: '${fontFamily}';
        src: url('${fontUrl}') format('woff2');
        font-style: normal;
      }
      .tp-stroke span { position: relative; color: ${textColor}; }
      .tp-stroke span::after {
        content: attr(data-char);
        position: absolute; left: 0; top: 0;
        color: transparent; z-index: -1;
        -webkit-text-stroke-width: ${strokeWidth}px;
        -webkit-text-stroke-color: ${strokeColor};
      }
    ` }} />
  ), [fontFamily, fontUrl, textColor, strokeColor, strokeWidth]);

  return (
    <div ref={containerRef} className="relative w-full h-full bg-transparent" style={{overflow:"visible"}}>
      {styleEl}
      <h1 className="sr-only">{text}</h1>
      <div
        ref={titleRef}
        aria-hidden="true"
        className={`${className} ${flex ? 'flex justify-between' : ''} ${stroke ? 'tp-stroke' : ''} uppercase`}
        style={{
          fontFamily: `"${fontFamily}", sans-serif`,
          fontSize,
          lineHeight,
          transform: `scale(1, ${scaleY})`,
          transformOrigin: 'center top',
          margin: 0,
          fontWeight: 100,
          color: stroke ? undefined : textColor,
        }}
      >
        {chars.map((char, i) => (
          <span key={i} ref={el => (spansRef.current[i] = el)} data-char={char} className="inline-block">
            {char === ' ' ? '\u00A0' : char}
          </span>
        ))}
      </div>
    </div>
  );
};

export default TextPressure;
