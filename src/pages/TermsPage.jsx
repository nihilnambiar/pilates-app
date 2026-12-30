import SubPage from "../components/site/SubPage";

const sections = [
  {
    title: "Membership & Class Packages",
    items: [
      "All memberships and class packages are non-transferable and intended for individual use only.",
      "Packages are valid for a fixed duration, as communicated at the time of purchase.",
      "Any unused sessions will expire after the validity period unless otherwise stated.",
    ],
  },
  {
    title: "Booking & Attendance",
    items: [
      "All sessions must be pre-booked via our booking system or WhatsApp.",
      "Clients are requested to arrive on time. Late arrivals may result in reduced session time or denial of entry.",
      "Instructors reserve the right to refuse participation if a client is unfit for the session due to health or safety concerns.",
    ],
  },
  {
    title: "Cancellation & Rescheduling",
    items: [
      "Sessions must be cancelled or rescheduled at least 12 hours in advance.",
      "Late cancellations or no-shows will result in the session being deducted from your package.",
      "Emergency exceptions may be considered at the discretion of management.",
    ],
  },
  {
    title: "Freezing Policy",
    items: [
      "Clients are allowed to freeze their membership up to 3 times per month.",
      "Each freeze request must be communicated in advance via WhatsApp or email.",
      "Freeze periods will extend the validity of the package accordingly.",
      "Freezing is not applicable for trial sessions or single-session bookings.",
      "Vigour Pilates reserves the right to approve or deny freeze requests based on misuse or policy violations.",
    ],
  },
  {
    title: "Payments & Refunds",
    items: [
      "All payments must be made in advance.",
      "Fees once paid are non-refundable and non-transferable.",
      "In exceptional cases, management may provide credit notes at its sole discretion.",
    ],
  },
  {
    title: "Health & Safety",
    items: [
      "Clients must disclose any medical conditions, injuries, or physical limitations prior to sessions.",
      "Vigour Pilates is not liable for any injuries sustained due to undisclosed health conditions or improper execution of exercises outside instructor guidance.",
      "Clients are responsible for listening to their bodies and informing instructors of discomfort.",
    ],
  },
  {
    title: "Code of Conduct",
    items: [
      "Clients are expected to maintain a respectful and positive environment.",
      "Any form of misconduct, harassment, or disruptive behaviour may result in termination of membership without refund.",
    ],
  },
  {
    title: "Studio Rules",
    items: [
      "Proper workout attire is required.",
      "Mobile phones should be kept on silent during sessions.",
      "Equipment must be handled with care.",
    ],
  },
  {
    title: "Changes to Schedule & Services",
    items: [
      "Vigour Pilates reserves the right to modify class schedules, change instructors, and adjust pricing or packages.",
      "Clients will be informed of significant changes in advance where possible.",
    ],
  },
  {
    title: "Liability Waiver",
    items: [
      "Pilates involves physical activity with inherent risks.",
      "You voluntarily participate at your own risk.",
      "Vigour Pilates and its instructors are not liable for injuries, damages, or losses incurred during sessions.",
    ],
  },
  {
    title: "Privacy Policy",
    items: [
      "Personal information collected will be used solely for booking, communication, and improving services.",
      "We do not share client data with third parties without consent.",
    ],
  },
];

const slug = (title) => title.toLowerCase().replace(/[^a-z]+/g, "-");

export default function TermsPage() {
  return (
    <SubPage sky="sky" title={<>Terms &amp; Conditions</>} intro="Vigour Pilates Studio. Last updated: April 2026">
      <div className="wrap terms">
        <nav aria-label="On this page">
          {sections.map((s) => <a key={s.title} href={`#${slug(s.title)}`}>{s.title}</a>)}
          <a href="#contact">Contact Information</a>
        </nav>
        <div>
          <p className="lede">
            Welcome to Vigour Pilates Studio. By enrolling in our classes, purchasing a package, or using our services, you agree to the following Terms &amp; Conditions. Please read them carefully.
          </p>
          {sections.map((s) => (
            <section key={s.title} id={slug(s.title)}>
              <h2>{s.title}</h2>
              <ul className="ticks">{s.items.map((item) => <li key={item}>{item}</li>)}</ul>
            </section>
          ))}
          <section id="contact">
            <h2>Contact Information</h2>
            <dl className="contact">
              <dt>Email</dt><dd><a className="link" href="mailto:hello@vigourpilates.com">hello@vigourpilates.com</a></dd>
              <dt>WhatsApp</dt><dd><a className="link" href="https://wa.me/917070211070">7070211070</a></dd>
              <dt>Website</dt><dd><a className="link" href="https://vigourpilates.com">vigourpilates.com</a></dd>
            </dl>
          </section>
          <p className="soft">By enrolling in our services, you confirm that you have read, understood, and agreed to these Terms &amp; Conditions.</p>
        </div>
      </div>
    </SubPage>
  );
}
