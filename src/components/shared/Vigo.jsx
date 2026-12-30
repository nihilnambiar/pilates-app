import "../../styles/vigo.css";

// Vigo, the studio's red panda. The parts live in one picture, /site/vigo.webp,
// and styles/vigo.css poses and moves them.
// mood: idle | wave | listen | think | talk | happy | sorry
export default function Vigo({ mood = "idle", className = "" }) {
  return (
    <span className={`vigo ${className}`} data-mood={mood} aria-hidden="true">
      <span className="vigo-part vigo-tail" />
      <span className="vigo-arm vigo-arm-l"><span className="vigo-part" /></span>
      <span className="vigo-arm vigo-arm-r"><span className="vigo-part" /></span>
      <span className="vigo-part vigo-body" />
      <span className="vigo-head">
        <span className="vigo-nod">
          <span className="vigo-part vigo-face" />
          <span className="vigo-part vigo-lids" />
          <span className="vigo-part vigo-shut" />
        </span>
      </span>
    </span>
  );
}
