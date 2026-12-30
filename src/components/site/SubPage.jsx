import WhatsAppButton from "../shared/WhatsAppButton";
import Kite, { KITE as K } from "./Kite";
import SiteFooter from "./SiteFooter";
import SiteHeader from "./SiteHeader";
import "../../styles/site.css";

// Each inner page flies its own colours. `dark` skies carry white text.
export const SKIES = {
  marigold: { bg: K.marigold, colors: [K.blue, K.magenta, K.paper, K.ink, K.blue] },
  lime: { bg: K.lime, colors: [K.magenta, K.blue, K.marigold, K.paper, K.magenta] },
  orange: { bg: K.orange, colors: [K.ink, K.marigold, K.paper, K.blue, K.ink] },
  sky: { bg: "#8fc0ff", colors: [K.magenta, K.marigold, K.lime, K.blue, K.orange] },
  rose: { bg: "#c80a58", dark: true, colors: [K.marigold, K.blue, K.lime, K.orange, K.marigold] },
  blue: { bg: K.blue, dark: true, colors: [K.marigold, K.magenta, K.lime, K.orange, K.magenta] },
};

export default function SubPage({ sky, title, intro, actions, photo, art, children }) {
  const { bg, dark, colors } = SKIES[sky];
  return (
    <div className="vp sub">
      <SiteHeader ink={!dark} />
      <main>
        <section className="sub-hero" data-dark={dark} style={{ "--bg": bg }}>
          <div className="wrap">
            <div className="sub-copy">
              <h1>{title}</h1>
              {intro && <p className="lede">{intro}</p>}
              {actions && <div className="sub-actions">{actions}</div>}
            </div>
            {art || (
              <div className="sub-kite">
                <Kite colors={colors} style={{ "--tilt": "9deg" }}>{photo && <img src={photo.src} alt={photo.alt} style={{ "--ar": photo.ratio }} />}</Kite>
              </div>
            )}
          </div>
        </section>
        {children}
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}

// The closing invitation, shared by every inner page.
export function TryOne({ title = "Try one session", text = "60 minutes, small group, paid at the studio." }) {
  return (
    <section className="section try">
      <Kite className="try-kite" colors={SKIES.blue.colors} style={{ "--tilt": "-14deg" }} />
      <div className="wrap">
        <h2>{title}</h2>
        <p className="lede">{text}</p>
        <a href="/#trial" className="btn btn-sun">Book a trial for ₹1,000</a>
      </div>
    </section>
  );
}
