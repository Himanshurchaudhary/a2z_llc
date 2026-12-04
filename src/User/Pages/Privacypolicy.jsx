import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";

const BRAND = "A2Z Trading LLC";
const PHONE_DISPLAY = "+971 55 862 9343";
const PHONE_TEL = "+971558629343";
const WHATSAPP = "https://wa.me/971558629343";
const EMAIL = "info@a2ztradinguae.com";
const WEBSITE = "https://a2ztradinguae.shop";
const ADDRESS = "Sharjah Media City (Shams) - Entry - E88 - Sharjah - United Arab Emirates";
const LICENSE_NO = "2429837.01";

const promises = [
  { icon: "🚫", text: "We never sell your personal data" },
  { icon: "🔐", text: "SSL/TLS encryption on every page" },
  { icon: "💳", text: "No full card details stored with us" },
  { icon: "🗑️", text: "Ask us to delete your data anytime" },
];

const sections = [
  {
    id: "information",
    icon: "🗂️",
    title: "Information we collect",
    lead: "We only collect what we need to serve your order and run the store.",
    content: [
      {
        subtitle: "Account and contact details",
        text: `When you create an account, place an order or contact ${BRAND}, we may collect your name, company name, email address, phone number and delivery or business address so we can process your request.`,
      },
      {
        subtitle: "Orders, wishlist and cart",
        text: "We store the products you add to your cart or wishlist, your order history, quantities, delivery details and related invoices so you can track and repeat purchases easily.",
      },
      {
        subtitle: "Usage data",
        text: "We automatically collect information about how you use our website, such as pages visited, search terms, language and country selection, and device and browser details, to improve your shopping experience.",
      },
      {
        subtitle: "Payment information",
        text: `Payments are handled through secure banking or third-party payment providers. ${BRAND} does not store your full card details on our servers.`,
      },
    ],
  },
  {
    id: "usage",
    icon: "⚙️",
    title: "How we use your information",
    lead: "Your data is used to deliver orders, support you and improve the store.",
    content: [
      {
        subtitle: "Order processing",
        text: "We use your data to confirm, process and deliver your orders, arrange shipments, and send updates about your purchases.",
      },
      {
        subtitle: "Customer support",
        text: "We use your contact details to answer questions, resolve issues and handle returns or complaints through email, phone or WhatsApp.",
      },
      {
        subtitle: "Business and wholesale enquiries",
        text: "We use your details to respond to wholesale, supply and partnership enquiries across our food, household goods and machinery categories.",
      },
      {
        subtitle: "Service improvement",
        text: "Aggregated usage data helps us improve our website, product range and services for all customers.",
      },
    ],
  },
  {
    id: "sharing",
    icon: "🤝",
    title: "Information sharing",
    lead: "We share the minimum needed, and only with partners who help us deliver.",
    content: [
      {
        subtitle: "Logistics and service partners",
        text: "We share only the details needed to fulfil your order, such as your name, address and phone number, with delivery, freight and customs clearing partners.",
      },
      {
        subtitle: "No selling of personal data",
        text: `${BRAND} does not sell, rent or trade your personal information to third-party marketers or advertisers.`,
      },
      {
        subtitle: "Legal obligations",
        text: `We may disclose your information if required by UAE law, a court order or a regulatory authority, or to protect the rights and safety of ${BRAND}, our customers or the public.`,
      },
    ],
  },
  {
    id: "security",
    icon: "🔒",
    title: "Data security",
    lead: "Technical and organisational safeguards protect your information.",
    content: [
      {
        subtitle: "Encryption",
        text: "Data sent between your device and our website is protected with industry-standard SSL/TLS encryption.",
      },
      {
        subtitle: "Access control",
        text: `Only authorised ${BRAND} personnel can access your personal data, and only as far as their work requires.`,
      },
      {
        subtitle: "Breach response",
        text: "If a data breach affects your information, we will notify you promptly and take immediate steps to limit any harm.",
      },
    ],
  },
  {
    id: "rights",
    icon: "✋",
    title: "Your rights",
    lead: "You stay in control of the information you give us.",
    content: [
      {
        subtitle: "Access and correction",
        text: "You can ask to see the personal information we hold about you and request corrections if anything is inaccurate or incomplete.",
      },
      {
        subtitle: "Deletion",
        text: `You can request deletion of your account and associated data at any time by emailing ${EMAIL}.`,
      },
      {
        subtitle: "Opt out of marketing",
        text: "You can stop promotional emails and messages at any time by contacting us or using the unsubscribe link in any marketing email.",
      },
    ],
  },
  {
    id: "cookies",
    icon: "🍪",
    title: "Cookies and tracking",
    lead: "Cookies keep the store working and help us make it better.",
    content: [
      {
        subtitle: "Essential cookies",
        text: "These keep you logged in and remember your cart, wishlist, language and country so the website works correctly.",
      },
      {
        subtitle: "Analytics cookies",
        text: "These help us understand how visitors use our site so we can improve performance. You can disable them in your browser settings.",
      },
      {
        subtitle: "Marketing cookies",
        text: "We may use marketing cookies to show you relevant content. You can manage your cookie preferences at any time in your browser settings.",
      },
    ],
  },
  {
    id: "children",
    icon: "👶",
    title: "Children's privacy",
    lead: "Our store is built for adults and businesses.",
    content: [
      {
        subtitle: "Age restriction",
        text: `${BRAND} is not directed at children under 18. We do not knowingly collect personal information from children.`,
      },
      {
        subtitle: "Parental action",
        text: "If you believe your child has given us personal data, please contact us and we will delete it from our systems.",
      },
    ],
  },
  {
    id: "updates",
    icon: "📋",
    title: "Policy updates",
    lead: "If this policy changes, you will hear about it.",
    content: [
      {
        subtitle: "Changes",
        text: "We may update this Privacy Policy to reflect changes in our practices or applicable laws. The updated policy will be posted on this page with a revised date.",
      },
      {
        subtitle: "Notification",
        text: "For significant changes, we will notify registered users by email or with a clear notice on our website before the changes take effect.",
      },
    ],
  },
];

const DISPLAY = "'Sora', sans-serif";
const BODY = "'Inter', sans-serif";

export default function PrivacyPolicy() {
  const [active, setActive] = useState(sections[0].id);
  const [progress, setProgress] = useState(0);

  // Reading progress bar
  useEffect(() => {
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Highlight the section currently being read
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-20% 0px -70% 0px" }
    );
    sections.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const goTo = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <Helmet>
        <title>Privacy Policy - A2Z Trading LLC | Your Data is Safe With Us</title>
        <meta
          name="description"
          content="Read the Privacy Policy of A2Z Trading LLC, a wholesale and online trading company in Sharjah Media City, UAE."
        />
        <link rel="canonical" href={`${WEBSITE}/privacy`} />
      </Helmet>

      <div style={{ fontFamily: BODY, background: "#f7fcfd", color: "#36565f", minHeight: "100vh" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@600;700;800&display=swap');

          * { box-sizing: border-box; }
          body { margin: 0; }
          html { scroll-behavior: smooth; }

          .pp-progress {
            position: fixed; top: 0; left: 0; height: 4px; z-index: 60;
            background: linear-gradient(90deg, #0ea5c0, #67e8f9);
            transition: width 0.1s linear;
          }

          .pp-hero {
            position: relative; overflow: hidden;
            background:
              radial-gradient(ellipse at 85% 20%, rgba(34,195,216,0.35) 0%, transparent 50%),
              radial-gradient(ellipse at 0% 100%, rgba(14,165,192,0.25) 0%, transparent 50%),
              #052a33;
          }
          .pp-ring {
            position: absolute; border-radius: 50%;
            border: 1.5px solid rgba(103,232,249,0.22);
            pointer-events: none;
          }
          .pp-hero-in { animation: ppRise 0.8s cubic-bezier(.2,.7,.2,1) both; }
          .pp-hero-in.d2 { animation-delay: 0.15s; }
          @keyframes ppRise {
            from { opacity: 0; transform: translateY(22px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .pp-panel {
            background: rgba(255,255,255,0.07);
            border: 1px solid rgba(255,255,255,0.18);
            backdrop-filter: blur(10px);
            border-radius: 28px;
          }

          .pp-index {
            position: sticky; top: 0; z-index: 40;
            display: flex; gap: 8px; overflow-x: auto;
            padding: 12px 16px; background: rgba(247,252,253,0.94);
            backdrop-filter: blur(8px); border-bottom: 1px solid #cfe9ee;
            scrollbar-width: none;
          }
          .pp-index::-webkit-scrollbar { display: none; }
          .pp-link {
            flex: 0 0 auto; display: flex; align-items: center; gap: 10px;
            border: 0; background: transparent; cursor: pointer; text-align: left;
            padding: 8px 14px; border-radius: 999px; white-space: nowrap;
            font-family: ${BODY}; font-size: 14px; font-weight: 500; color: #4b727c;
            transition: background 0.2s, color 0.2s;
          }
          .pp-link:hover { background: #e3f6f9; color: #07667c; }
          .pp-link.on { background: #0b8aa3; color: #ffffff; font-weight: 600; }
          .pp-link:focus-visible, .pp-btn:focus-visible {
            outline: 3px solid #22c3d8; outline-offset: 2px;
          }

          @media (min-width: 1024px) {
            .pp-index {
              top: 32px; flex-direction: column; gap: 2px; overflow: visible;
              padding: 0; background: transparent; backdrop-filter: none; border: 0;
            }
            .pp-link { border-radius: 14px; white-space: normal; width: 100%; }
          }

          .pp-clause {
            display: grid; gap: 20px; padding: 44px 0;
            border-top: 1px solid #cfe9ee; scroll-margin-top: 80px;
          }
          @media (min-width: 768px) {
            .pp-clause { grid-template-columns: 110px 1fr; gap: 28px; }
          }
          .pp-num {
            font-family: ${DISPLAY}; font-weight: 800; font-size: 3.6rem; line-height: 1;
            color: transparent; -webkit-text-stroke: 1.6px #0ea5c0;
          }
          .pp-row {
            display: grid; gap: 6px; padding: 18px 0; border-top: 1px dashed #bfe3ea;
          }
          @media (min-width: 640px) {
            .pp-row { grid-template-columns: 210px 1fr; gap: 24px; }
          }

          .pp-btn {
            display: inline-flex; align-items: center; gap: 8px; text-decoration: none;
            padding: 12px 20px; border-radius: 999px; font-weight: 600; font-size: 14px;
            font-family: ${BODY}; cursor: pointer; transition: transform 0.2s, background 0.2s;
          }
          .pp-btn:hover { transform: translateY(-2px); }
          .pp-btn.solid { background: #ffffff; color: #07667c; border: 0; }
          .pp-btn.solid:hover { background: #e3f6f9; }
          .pp-btn.line { background: transparent; color: #ffffff; border: 1.5px solid rgba(255,255,255,0.5); }
          .pp-btn.line:hover { background: rgba(255,255,255,0.14); }

          @media (prefers-reduced-motion: reduce) {
            .pp-hero-in { animation: none; }
            html { scroll-behavior: auto; }
            .pp-btn, .pp-link, .pp-progress { transition: none; }
          }
          @media print {
            .pp-index, .pp-progress, .pp-btn { display: none !important; }
          }
        `}</style>

        <div className="pp-progress" style={{ width: `${progress}%` }} aria-hidden="true" />

        {/* Hero */}
        <header className="pp-hero" style={{ color: "#ffffff" }}>
          <div className="pp-ring" style={{ width: 520, height: 520, right: -160, top: -200 }} />
          <div className="pp-ring" style={{ width: 340, height: 340, right: -70, top: -110 }} />
          <div className="pp-ring" style={{ width: 260, height: 260, left: -110, bottom: 40 }} />

          <div
            style={{
              position: "relative", zIndex: 2, maxWidth: 1152, margin: "0 auto",
              padding: "64px 24px 120px", display: "grid", gap: 48,
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", alignItems: "center",
            }}
          >
            <div className="pp-hero-in">
              <nav aria-label="Breadcrumb" style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", marginBottom: 22 }}>
                <a href="/" style={{ color: "#a5f3fc", textDecoration: "none", fontWeight: 600 }}>Home</a>
                <span style={{ margin: "0 8px" }}>/</span>
                <span>Privacy Policy</span>
              </nav>
              <h1
                style={{
                  fontFamily: DISPLAY, fontWeight: 800, margin: 0,
                  fontSize: "clamp(2.5rem, 6vw, 4.4rem)", lineHeight: 1.04, letterSpacing: "-0.03em",
                }}
              >
                Your data stays yours.
              </h1>
              <p style={{ fontSize: "1.08rem", lineHeight: 1.75, color: "rgba(255,255,255,0.82)", maxWidth: 520, margin: "20px 0 28px" }}>
                This policy explains in plain language what {BRAND} collects when you shop or do business with us, why we collect it, and how you can control it.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                <button type="button" className="pp-btn solid" onClick={() => window.print()}>
                  🖨️ Print this policy
                </button>
                <span style={{ fontSize: 14, color: "rgba(255,255,255,0.7)" }}>Last updated December 2026</span>
              </div>
            </div>

            <aside className="pp-panel pp-hero-in d2" style={{ padding: 28 }}>
              <p style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: "1.15rem", margin: "0 0 18px" }}>
                Our promises to you
              </p>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 14 }}>
                {promises.map((p) => (
                  <li key={p.text} style={{ display: "flex", gap: 14, alignItems: "center", fontSize: "0.98rem" }}>
                    <span
                      style={{
                        width: 40, height: 40, borderRadius: 14, flexShrink: 0,
                        display: "flex", alignItems: "center", justifyContent: "center",
                        background: "rgba(103,232,249,0.18)", fontSize: 18,
                      }}
                    >
                      {p.icon}
                    </span>
                    {p.text}
                  </li>
                ))}
              </ul>
            </aside>
          </div>

          {/* Curved edge into the page */}
          <svg
            viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"
            style={{ position: "absolute", bottom: -1, left: 0, width: "100%", height: 70, display: "block" }}
          >
            <path d="M0,90 L0,50 C360,-10 900,100 1440,20 L1440,90 Z" fill="#f7fcfd" />
          </svg>
        </header>

        {/* Body */}
        <div style={{ maxWidth: 1152, margin: "0 auto" }} className="lg:flex lg:gap-14 lg:px-6">
          <aside className="lg:w-64 lg:shrink-0 lg:pt-6">
            <nav className="pp-index" aria-label="Privacy policy sections">
              {sections.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  className={`pp-link ${active === s.id ? "on" : ""}`}
                  onClick={() => goTo(s.id)}
                >
                  <span aria-hidden="true">{s.icon}</span>
                  {s.title}
                </button>
              ))}
            </nav>
          </aside>

          <main className="flex-1 min-w-0 px-5 lg:px-0" style={{ paddingBottom: 56 }}>
            <p style={{ fontSize: "1.02rem", lineHeight: 1.85, margin: "24px 0 40px", maxWidth: 680 }}>
              This Privacy Policy explains how <strong style={{ color: "#07667c" }}>{BRAND}</strong> ("we", "our" or "us") collects, uses, shares and protects information from users ("you") of our website and services. By using our website or doing business with us, you agree to the practices described here. It applies to all our wholesale and online retail activities in the United Arab Emirates, including food and beverages, household goods, and machinery and equipment.
            </p>

            {sections.map((s, idx) => (
              <section key={s.id} id={s.id} className="pp-clause">
                <div>
                  <div className="pp-num" aria-hidden="true">{String(idx + 1).padStart(2, "0")}</div>
                </div>
                <div>
                  <h2
                    style={{
                      fontFamily: DISPLAY, fontWeight: 700, color: "#062a33", margin: 0,
                      fontSize: "clamp(1.5rem, 3vw, 2rem)", letterSpacing: "-0.02em", lineHeight: 1.2,
                    }}
                  >
                    <span aria-hidden="true" style={{ marginRight: 12 }}>{s.icon}</span>
                    {s.title}
                  </h2>
                  <p style={{ margin: "10px 0 24px", fontSize: "1.02rem", color: "#4b727c", lineHeight: 1.7 }}>{s.lead}</p>
                  {s.content.map((item) => (
                    <div key={item.subtitle} className="pp-row">
                      <h3 style={{ margin: 0, fontSize: "0.98rem", fontWeight: 600, color: "#0b8aa3", lineHeight: 1.5 }}>
                        {item.subtitle}
                      </h3>
                      <p style={{ margin: 0, fontSize: "0.97rem", lineHeight: 1.8, maxWidth: 620 }}>{item.text}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </main>
        </div>

        {/* Contact */}
        <footer style={{ background: "#052a33", color: "#ffffff", position: "relative", overflow: "hidden" }}>
          <div className="pp-ring" style={{ width: 420, height: 420, left: -140, bottom: -220 }} />
          <div
            style={{
              position: "relative", zIndex: 2, maxWidth: 1152, margin: "0 auto",
              padding: "72px 24px", display: "grid", gap: 40,
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", alignItems: "end",
            }}
          >
            <div>
              <h2 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: "clamp(1.9rem, 4vw, 2.8rem)", lineHeight: 1.1, letterSpacing: "-0.02em", margin: "0 0 16px" }}>
                Questions about your privacy?
              </h2>
              <a
                href={`mailto:${EMAIL}`}
                style={{ color: "#67e8f9", fontWeight: 600, fontSize: "1.15rem", textDecoration: "none", wordBreak: "break-all" }}
              >
                {EMAIL}
              </a>
              <p style={{ margin: "18px 0 0", fontSize: 14, lineHeight: 1.7, color: "rgba(255,255,255,0.65)" }}>
                {ADDRESS}
                <br />
                {BRAND} - Licence No. {LICENSE_NO}
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <a href={`tel:${PHONE_TEL}`} className="pp-btn solid">📞 {PHONE_DISPLAY}</a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="pp-btn line">💬 WhatsApp</a>
              <a href={`mailto:${EMAIL}`} className="pp-btn line">✉️ Email us</a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}