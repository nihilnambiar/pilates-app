// An Indian paper kite: four tissue panels, a bamboo spine and bow, a small tail.
// Anything passed as children sits upright in front of the kite, whole and uncropped.
// Give a photo its own shape with --ar (width / height); the default is 4:5.
// `colors` runs top-left, top-right, bottom-right, bottom-left, tail.
export const KITE = { magenta: "#f0146e", marigold: "#ffb300", orange: "#ff5a1f", lime: "#b5d334", blue: "#0b57d0", ink: "#081a4a", paper: "#fff7fb" };

export default function Kite({ colors, children, className = "", style }) {
  const [tl, tr, br, bl, tail] = colors;
  return (
    <div className={`kite ${className}`} style={style} aria-hidden={children ? undefined : true}>
      <svg viewBox="-450 -450 900 900" aria-hidden="true">
        <path d="M0-450 0 0-450 0Z" fill={tl} /><path d="M0-450 450 0 0 0Z" fill={tr} />
        <path d="M450 0 0 450 0 0Z" fill={br} /><path d="M-450 0 0 450 0 0Z" fill={bl} />
        <path d="M0-450V450M-450 0Q0-330 450 0" fill="none" stroke="#4a2409" strokeWidth="7" />
        <path d="M0 448-72 548H72Z" fill={tail} />
      </svg>
      {children && <div className="kite-front">{children}</div>}
    </div>
  );
}
