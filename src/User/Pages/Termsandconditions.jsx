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

const highlights = [
  { icon: "✅", text: "Orders are confirmed by us before they are final" },
  { icon: "🚚", text: "Delivery times depend on stock, shipping and customs" },
  { icon: "🔁", text: "Report damaged or wrong goods as soon as you can" },
  { icon: "⚖️", text: "UAE law applies to all dealings with us" },
];

const sections = [
  {
    id: "acceptance",
    icon: "📝",
    title: "Acceptance of terms",
    lead: "Using our website or services means you agree to these terms.",
    content: [
      {
        subtitle: "Your agreement",
        text: `By accessing or using the ${BRAND} website or any of our services, you confirm that you have read, understood and agree to be bound by these Terms & Conditions. If you do not agree, please stop using our website and services.`,
      },
      {
        subtitle: "Who these terms cover",
        text: `These terms apply to all visitors, buyers, suppliers and business partners of ${BRAND}.`,
      },
      {
        subtitle: "Updates",
        text: "We may update these terms at any time. Continued use of our website or services means you accept the revised terms.",
      },
    ],
  },
  {
    id: "about",
    icon: "🏢",
    title: `About ${BRAND}`,
    lead: "A licensed trading company serving wholesale and online customers in the UAE.",
    content: [
      {
        subtitle: "Who we are",
        text: `${BRAND} is a Limited Liability Company licensed by Sharjah Media City (Shams), Licence No. ${LICENSE_NO}, based at ${ADDRESS}.`,
      },
      {
        subtitle: "What we sell",
        text: "We trade in food and beverages, household goods, consumer electronics, and machinery and equipment, through wholesale supply and our online store.",
      },
      {
        subtitle: "Written agreements",
        text: "Specific commercial terms with wholesale buyers and suppliers are agreed in writing and may add to these Terms & Conditions.",
      },
    ],
  },
  {
    id: "eligibility",
    icon: "👤",
    title: "Eligibility and account",
    lead: "You must be an adult or a registered business to buy from us.",
    content: [
      {
        subtitle: "Who can order",
        text: "You must be at least 18 years old and legally able to enter into a binding contract, or act on behalf of a registered business.",
      },
      {
        subtitle: "Accurate information",
        text: "By creating an account or placing an order, you confirm that the information you give us is accurate, current and complete.",
      },
      {
        subtitle: "Account security",
        text: `You are responsible for keeping your login details private and for all activity under your account. Tell us immediately about any unauthorised use. ${BRAND} is not liable for losses caused by your failure to protect your login details.`,
      },
    ],
  },
  {
    id: "orders",
    icon: "🛒",
    title: "Orders and payments",
    lead: "Every order is confirmed by us, at the price and terms we state.",
    content: [
      {
        subtitle: "Order confirmation",
        text: `All orders are subject to availability and to confirmation by ${BRAND}. We may cancel or refuse any order, including for suspected fraud, inaccurate information or pricing errors.`,
      },
      {
        subtitle: "Prices",
        text: "Prices are shown in UAE Dirhams (AED) unless stated otherwise. Prices and availability can change without notice. The price on your confirmed order, quotation or invoice applies.",
      },
      {
        subtitle: "Payment",
        text: "Payment must be made by the methods we accept and on the terms stated for each order. Wholesale payment terms are set out in the quotation or invoice.",
      },
    ],
  },
  {
    id: "delivery",
    icon: "🚚",
    title: "Shipment and delivery",
    lead: "We aim to deliver on time, but some things are outside our control.",
    content: [
      {
        subtitle: "Delivery times",
        text: "We try to deliver within the time we give you at confirmation. Timelines can change because of stock, shipping schedules, customs clearance, weather and public holidays.",
      },
      {
        subtitle: "Charges and pick-up",
        text: "Delivery charges, any free delivery threshold (for example on orders over AED 100) and pick-up options, where available, are shown before you confirm your order.",
      },
      {
        subtitle: "Risk and ownership",
        text: "Risk of loss and ownership of the goods pass to you on delivery or collection, unless we agree otherwise in writing.",
      },
    ],
  },
  {
    id: "returns",
    icon: "🔁",
    title: "Claims, returns and refunds",
    lead: "If something is wrong with your order, tell us quickly and we will put it right.",
    content: [
      {
        subtitle: "Reporting a problem",
        text: "If you receive damaged, defective or incorrect goods, contact us promptly, ideally within 48 hours of delivery, with photos and your order details.",
      },
      {
        subtitle: "Perishable goods",
        text: "Food and beverage items are perishable and cannot be returned unless they arrive damaged, spoiled or not as described.",
      },
      {
        subtitle: "Electronics, household goods and machinery",
        text: "Products must be unused and in original packaging to be returned, unless faulty. Manufacturer warranties apply where offered.",
      },
      {
        subtitle: "Resolution",
        text: "When a claim is approved, we will arrange a replacement, credit or refund as agreed with you.",
      },
    ],
  },
  {
    id: "prohibited",
    icon: "🚫",
    title: "Prohibited activities",
    lead: "Please use our website and services honestly and safely.",
    content: [
      {
        subtitle: "What is not allowed",
        text: `You must not disrupt, damage or impair our website or services. This includes placing fraudulent orders, giving false business or shipment information, scraping data without permission, impersonating other users or ${BRAND} staff, uploading malicious content, or trying to access our systems without authorisation.`,
      },
      {
        subtitle: "Consequences",
        text: "Breaking these rules may lead to immediate suspension of services and legal action where applicable.",
      },
    ],
  },
  {
    id: "ip",
    icon: "©️",
    title: "Intellectual property",
    lead: "Our brand and website content belong to us.",
    content: [
      {
        subtitle: "Ownership",
        text: `All content on the ${BRAND} website, including logos, text, images, graphics and software, belongs to ${BRAND} or its licensors and is protected by applicable intellectual property laws.`,
      },
      {
        subtitle: "Permission needed",
        text: `You may not copy, distribute, modify or create new works from our content without written permission from ${BRAND}.`,
      },
    ],
  },
  {
    id: "privacy",
    icon: "🔒",
    title: "Privacy and data",
    lead: "How we handle your data is set out in our Privacy Policy.",
    content: [
      {
        subtitle: "Privacy Policy",
        text: `${BRAND} collects and uses personal data as described in our Privacy Policy. By using our website and services, you agree to that collection and use.`,
      },
      {
        subtitle: "Security limits",
        text: "We use industry-standard security measures. No method of sending data over the internet is completely secure, so we cannot guarantee absolute security.",
      },
    ],
  },
  {
    id: "liability",
    icon: "🛡️",
    title: "Limitation of liability",
    lead: "Our responsibility has limits, as permitted by law.",
    content: [
      {
        subtitle: "Indirect losses",
        text: `To the maximum extent permitted by law, ${BRAND} is not liable for indirect, incidental, special or consequential damages from your use of, or inability to use, our website or services. This includes delays caused by airlines, shipping lines, customs or other events beyond our control.`,
      },
      {
        subtitle: "Liability cap",
        text: "Our total liability for any claim connected with these terms will not exceed the amount you paid for the specific order that caused the claim.",
      },
    ],
  },
  {
    id: "governing",
    icon: "⚖️",
    title: "Governing law",
    lead: "UAE law applies, and disputes go to the UAE courts.",
    content: [
      {
        subtitle: "Applicable law",
        text: "These Terms & Conditions are governed by the laws of the Emirate of Sharjah and the federal laws of the United Arab Emirates.",
      },
      {
        subtitle: "Disputes",
        text: "Any dispute connected with these terms is subject to the jurisdiction of the competent courts of the United Arab Emirates.",
      },
      {
        subtitle: "If a term is unenforceable",
        text: "If any part of these terms cannot be enforced, the remaining parts stay in full effect.",
      },
    ],
  },
  {
    id: "contact",
    icon: "📬",
    title: "Contact us",
    lead: "Questions about these terms? We are happy to help.",
    content: [
      { subtitle: "Email", text: EMAIL },
      { subtitle: "Phone and WhatsApp", text: PHONE_DISPLAY },
      { subtitle: "Website", text: WEBSITE.replace("https://", "") },
      { subtitle: "Address", text: ADDRESS },
    ],
  },
];

const DISPLAY = "'Sora', sans-serif";
const BODY = "'Inter', sans-serif";

export default function TermsAndConditions() {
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
        <title>Terms & Conditions - A2Z Trading LLC | User Agreement</title>
        <meta
          name="description"
          content="Read the Terms & Conditions of A2Z Trading LLC, a wholesale and online trading company in Sharjah Media City, UAE."
        />
        <link rel="canonical" href={`${WEBSITE}/terms`} />
      </Helmet>

      <div style={{ fontFamily: BODY, background: "#f7fcfd", color: "#36565f", minHeight: "100vh" }}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@600;700;800&display=swap');

          * { box-sizing: border-box; }
          body { margin: 0; }
          html { scroll-behavior: smooth; }

          .tc-progress {
            position: fixed; top: 0; left: 0; height: 4px; z-index: 60;
            background: linear-gradient(90deg, #0ea5c0, #67e8f9);
            transition: width 0.1s linear;
          }

          .tc-hero {
            position: relative; overflow: hidden;
            background:
              radial-gradient(ellipse at 85% 20%, rgba(34,195,216,0.35) 0%, transparent 50%),
              radial-gradient(ellipse at 0% 100%, rgba(14,165,192,0.25) 0%, transparent 50%),
              #052a33;
          }
          .tc-ring {
            position: absolute; border-radius: 50%;
            border: 1.5px solid rgba(103,232,249,0.22);
            pointer-events: none;
          }
          .tc-hero-in { animation: tcRise 0.8s cubic-bezier(.2,.7,.2,1) both; }
          .tc-hero-in.d2 { animation-delay: 0.15s; }
          @keyframes tcRise {
            from { opacity: 0; transform: translateY(22px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .tc-panel {
            background: rgba(255,255,255,0.07);
            border: 1px solid rgba(255,255,255,0.18);
            backdrop-filter: blur(10px);
            border-radius: 28px;
          }

          .tc-index {
            position: sticky; top: 0; z-index: 40;
            display: flex; gap: 8px; overflow-x: auto;
            padding: 12px 16px; background: rgba(247,252,253,0.94);
            backdrop-filter: blur(8px); border-bottom: 1px solid #cfe9ee;
            scrollbar-width: none;
          }
          .tc-index::-webkit-scrollbar { display: none; }
          .tc-link {
            flex: 0 0 auto; display: flex; align-items: center; gap: 10px;
            border: 0; background: transparent; cursor: pointer; text-align: left;
            padding: 8px 14px; border-radius: 999px; white-space: nowrap;
            font-family: ${BODY}; font-size: 14px; font-weight: 500; color: #4b727c;
            transition: background 0.2s, color 0.2s;
          }
          .tc-link:hover { background: #e3f6f9; color: #07667c; }
          .tc-link.on { background: #0b8aa3; color: #ffffff; font-weight: 600; }
          .tc-link:focus-visible, .tc-btn:focus-visible {
            outline: 3px solid #22c3d8; outline-offset: 2px;
          }

          @media (min-width: 1024px) {
            .tc-index {
              top: 32px; flex-direction: column; gap: 2px; overflow: visible;
              padding: 0; background: transparent; backdrop-filter: none; border: 0;
            }
            .tc-link { border-radius: 14px; white-space: normal; width: 100%; }
          }

          .tc-clause {
            display: grid; gap: 20px; padding: 44px 0;
            border-top: 1px solid #cfe9ee; scroll-margin-top: 80px;
          }
          @media (min-width: 768px) {
            .tc-clause { grid-template-columns: 110px 1fr; gap: 28px; }
          }
          .tc-num {
            font-family: ${DISPLAY}; font-weight: 800; font-size: 3.6rem; line-height: 1;
            color: transparent; -webkit-text-stroke: 1.6px #0ea5c0;
          }
          .tc-row {
            display: grid; gap: 6px; padding: 18px 0; border-top: 1px dashed #bfe3ea;
          }
          @media (min-width: 640px) {
            .tc-row { grid-template-columns: 210px 1fr; gap: 24px; }
          }

          .tc-btn {
            display: inline-flex; align-items: center; gap: 8px; text-decoration: none;
            padding: 12px 20px; border-radius: 999px; font-weight: 600; font-size: 14px;
            font-family: ${BODY}; cursor: pointer; transition: transform 0.2s, background 0.2s;
          }
          .tc-btn:hover { transform: translateY(-2px); }
          .tc-btn.solid { background: #ffffff; color: #07667c; border: 0; }
          .tc-btn.solid:hover { background: #e3f6f9; }
          .tc-btn.line { background: transparent; color: #ffffff; border: 1.5px solid rgba(255,255,255,0.5); }
          .tc-btn.line:hover { background: rgba(255,255,255,0.14); }

          @media (prefers-reduced-motion: reduce) {
            .tc-hero-in { animation: none; }
            html { scroll-behavior: auto; }
            .tc-btn, .tc-link, .tc-progress { transition: none; }
          }
          @media print {
            .tc-index, .tc-progress, .tc-btn { display: none !important; }
          }
        `}</style>

        <div className="tc-progress" style={{ width: `${progress}%` }} aria-hidden="true" />

        {/* Hero */}
        <header className="tc-hero" style={{ color: "#ffffff" }}>
          <div className="tc-ring" style={{ width: 520, height: 520, right: -160, top: -200 }} />
          <div className="tc-ring" style={{ width: 340, height: 340, right: -70, top: -110 }} />
          <div className="tc-ring" style={{ width: 260, height: 260, left: -110, bottom: 40 }} />

          <div
            style={{
              position: "relative", zIndex: 2, maxWidth: 1152, margin: "0 auto",
              padding: "64px 24px 120px", display: "grid", gap: 48,
              gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", alignItems: "center",
            }}
          >
            <div className="tc-hero-in">
              <nav aria-label="Breadcrumb" style={{ fontSize: 14, color: "rgba(255,255,255,0.7)", marginBottom: 22 }}>
                <a href="/" style={{ color: "#a5f3fc", textDecoration: "none", fontWeight: 600 }}>Home</a>
                <span style={{ margin: "0 8px" }}>/</span>
                <span>Terms &amp; Conditions</span>
              </nav>
              <h1
                style={{
                  fontFamily: DISPLAY, fontWeight: 800, margin: 0,
                  fontSize: "clamp(2.5rem, 6vw, 4.4rem)", lineHeight: 1.04, letterSpacing: "-0.03em",
                }}
              >
                Clear terms, fair business.
              </h1>
              <p style={{ fontSize: "1.08rem", lineHeight: 1.75, color: "rgba(255,255,255,0.82)", maxWidth: 520, margin: "20px 0 28px" }}>
                Please read these terms before you use our website or buy from {BRAND}. By continuing, you agree to what follows.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                <button type="button" className="tc-btn solid" onClick={() => window.print()}>
                  🖨️ Print these terms
                </button>
                <span style={{ fontSize: 14, color: "rgba(255,255,255,0.7)" }}>Last updated December 2026 · Version 1.0</span>
              </div>
            </div>

            <aside className="tc-panel tc-hero-in d2" style={{ padding: 28 }}>
              <p style={{ fontFamily: DISPLAY, fontWeight: 700, fontSize: "1.15rem", margin: "0 0 18px" }}>
                The short version
              </p>
              <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 14 }}>
                {highlights.map((p) => (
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
            <nav className="tc-index" aria-label="Terms sections">
              {sections.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  className={`tc-link ${active === s.id ? "on" : ""}`}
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
              These Terms &amp; Conditions govern your use of the <strong style={{ color: "#07667c" }}>{BRAND}</strong> website and services. By placing an order or doing business with us, you legally agree to these terms. If you have questions, email <strong style={{ color: "#07667c" }}>{EMAIL}</strong> before you order.
            </p>

            {sections.map((s, idx) => (
              <section key={s.id} id={s.id} className="tc-clause">
                <div>
                  <div className="tc-num" aria-hidden="true">{String(idx + 1).padStart(2, "0")}</div>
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
                    <div key={item.subtitle} className="tc-row">
                      <h3 style={{ margin: 0, fontSize: "0.98rem", fontWeight: 600, color: "#0b8aa3", lineHeight: 1.5 }}>
                        {item.subtitle}
                      </h3>
                      <p style={{ margin: 0, fontSize: "0.97rem", lineHeight: 1.8, maxWidth: 620, wordBreak: "break-word" }}>{item.text}</p>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </main>
        </div>

        {/* Contact */}
        <footer style={{ background: "#052a33", color: "#ffffff", position: "relative", overflow: "hidden" }}>
          <div className="tc-ring" style={{ width: 420, height: 420, left: -140, bottom: -220 }} />
          <div
            style={{
              position: "relative", zIndex: 2, maxWidth: 1152, margin: "0 auto",
              padding: "72px 24px", display: "grid", gap: 40,
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", alignItems: "end",
            }}
          >
            <div>
              <h2 style={{ fontFamily: DISPLAY, fontWeight: 800, fontSize: "clamp(1.9rem, 4vw, 2.8rem)", lineHeight: 1.1, letterSpacing: "-0.02em", margin: "0 0 16px" }}>
                Need help with an order?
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
              <a href={`tel:${PHONE_TEL}`} className="tc-btn solid">📞 {PHONE_DISPLAY}</a>
              <a href={WHATSAPP} target="_blank" rel="noopener noreferrer" className="tc-btn line">💬 WhatsApp</a>
              <a href={`mailto:${EMAIL}`} className="tc-btn line">✉️ Email us</a>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
}