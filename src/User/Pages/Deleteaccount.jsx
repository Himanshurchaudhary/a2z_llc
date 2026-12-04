import { useEffect, useState } from "react";

const BRAND = "A2Z Trading LLC";
const PHONE_DISPLAY = "+971 55 862 9343";
const PHONE_TEL = "+971558629343";
const WHATSAPP = "https://wa.me/971558629343";
const EMAIL = "info@a2ztradinguae.com";
const WEBSITE = "https://a2ztradinguae.shop";
const WEBSITE_DISPLAY = "a2ztradinguae.shop";
const ADDRESS = "Sharjah Media City (Shams) - Entry - E88 - Sharjah - United Arab Emirates";
const LICENSE_NO = "2429837.01";
const LAST_UPDATED = "December 2026";
const VERSION = "1.0";

const sections = [
  {
    id: "overview",
    title: "Overview",
    content: `At ${BRAND}, we respect your right to control your personal data. If you wish to delete your account and all associated information, you can request deletion at any time using the process outlined below.

Once we receive your deletion request, our team will process it within 7 business days and send you a confirmation email once your account and data have been permanently removed from our platform.`,
  },
  {
    id: "how-to-request",
    title: "How to Request Account Deletion",
    content: `To request deletion of your ${BRAND} account, please follow these steps:

1. Send an email to ${EMAIL} from your registered email address, or mention your registered phone number in the email.
2. Use the subject line: "Account Deletion Request"
3. Include your full name, company name (if applicable) and registered mobile number for identity verification.
4. Our team will verify your identity and process the request within 7 business days.

Alternatively, you can WhatsApp or call us at ${PHONE_DISPLAY} to initiate the request directly.`,
  },
  {
    id: "data-deleted",
    title: "What Data Will Be Deleted",
    content: `Upon successful verification of your request, the following data associated with your account will be permanently deleted:

• Your profile information (name, company name, email address, phone number)
• Saved delivery addresses and location details
• Account credentials and login information
• Saved settings and notification preferences
• Saved cart, wishlist, product lists and enquiries`,
  },
  {
    id: "data-retained",
    title: "What Data May Be Retained",
    content: `In certain cases, we may be required to retain some information even after account deletion, in accordance with applicable laws and for legitimate business purposes:

• Order history and transaction records (purchases, payments, invoices, shipment and import documents) are retained for the period required by UAE tax, accounting, customs and legal rules. Once that period ends, they are permanently deleted.
• Information necessary to resolve open disputes, enforce our supplier/buyer agreements, or comply with legal obligations may be retained for the period required by applicable law.

Once the applicable retention period has passed, all remaining data will be permanently and irreversibly deleted from our systems.`,
  },
  {
    id: "contact",
    title: "Contact Us",
    content: `If you have any questions about the account deletion process or need help with your orders or shipments before proceeding, please reach out to us:

Email: ${EMAIL}
WhatsApp / Phone: ${PHONE_DISPLAY}
Website: ${WEBSITE_DISPLAY}
Address: ${ADDRESS}
Licence No.: ${LICENSE_NO}`,
  },
];

const heroBg = {
  background:
    "radial-gradient(ellipse at 85% 20%, rgba(34,195,216,0.35) 0%, transparent 50%), radial-gradient(ellipse at 0% 100%, rgba(14,165,192,0.25) 0%, transparent 50%), #052a33",
  position: "relative",
  overflow: "hidden",
};

const accentBg = {
  background: "linear-gradient(135deg, #0b7a91 0%, #05515f 100%)",
  position: "relative",
  overflow: "hidden",
};

const glassBtn = {
  borderColor: "rgba(255,255,255,0.3)",
  background: "rgba(255,255,255,0.15)",
  backdropFilter: "blur(4px)",
};

export default function DeleteAccount() {
  const [activeId, setActiveId] = useState(sections[0].id);

  // Scroll spy: keep the sidebar highlight in sync with the section in view
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActiveId(e.target.id);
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

  const handleNav = (id) => {
    setActiveId(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Sora:wght@600;700;800&display=swap');

        .body-font { font-family: 'Inter', sans-serif; }
        .display-font { font-family: 'Sora', sans-serif; }

        .hero-overlay::before {
          content: '';
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse at 25% 60%, rgba(255,255,255,0.10) 0%, transparent 55%),
            radial-gradient(ellipse at 80% 10%, rgba(255,255,255,0.06) 0%, transparent 40%);
          pointer-events: none;
        }

        .ap-pill {
          background: rgba(255,255,255,0.18);
          border: 1px solid rgba(255,255,255,0.35);
          backdrop-filter: blur(4px);
        }

        .watermark {
          position: absolute;
          font-family: 'Sora', sans-serif;
          font-weight: 900;
          font-size: 6rem;
          color: rgba(255,255,255,0.08);
          line-height: 1;
          letter-spacing: -4px;
          user-select: none;
          pointer-events: none;
        }

        .sidebar-btn-active {
          background-color: #e3f6f9;
          color: #07667c;
          font-weight: 700;
        }
        .sidebar-btn-inactive {
          color: #4b727c;
        }
        .sidebar-btn-inactive:hover {
          background-color: #f0fbfd;
          color: #07667c;
        }

        @media (prefers-reduced-motion: reduce) {
          html { scroll-behavior: auto; }
        }
      `}</style>

      {/* ── HERO ── */}
      <div className="w-full py-16 px-4 text-center hero-overlay body-font" style={heroBg}>
        <span className="watermark" style={{ left: "24px", top: "50%", transform: "translateY(-50%)" }}>📦</span>
        <span className="watermark" style={{ right: "24px", bottom: "-10px" }}>A2Z</span>

        <div className="relative z-10 inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 ap-pill">
          <span className="text-sm">📦</span>
          <span className="text-xs font-semibold tracking-widest uppercase text-white">
            {BRAND} · Wholesale & Online Trading
          </span>
        </div>

        <h1 className="relative z-10 text-4xl md:text-5xl font-bold text-white mb-4 display-font">
          Delete Your{" "}
          <span style={{ color: "#67e8f9" }}>Account</span>
        </h1>
        <p className="relative z-10 text-sm md:text-base max-w-lg mx-auto leading-relaxed body-font" style={{ color: "rgba(255,255,255,0.85)" }}>
          We're sorry to see you go. Here's how you can request deletion of your {BRAND} account and all associated data.
        </p>

        <div className="relative z-10 flex flex-wrap justify-center gap-6 mt-8 body-font">
          {[`📅 Last Updated: ${LAST_UPDATED}`, `📄 Version ${VERSION}`].map((text) => (
            <div key={text} className="flex items-center gap-2 text-xs" style={{ color: "rgba(255,255,255,0.75)" }}>
              {text}
            </div>
          ))}
        </div>
      </div>

      {/* ── BODY ── */}
      <div className="max-w-5xl mx-auto px-4 py-10 flex flex-col lg:flex-row gap-8 body-font">

        {/* Sidebar */}
        <aside className="lg:w-60 shrink-0">
          <div className="lg:sticky lg:top-6 rounded-2xl overflow-hidden border border-gray-200 shadow-sm">
            <div className="px-4 py-3" style={accentBg}>
              <p className="text-xs font-bold tracking-widest uppercase text-white">
                Table of Contents
              </p>
            </div>
            <div className="bg-white p-2">
              {sections.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => handleNav(s.id)}
                  className={`w-full text-left rounded-lg px-3 py-2 mb-0.5 text-xs leading-snug transition-colors ${
                    activeId === s.id ? "sidebar-btn-active" : "sidebar-btn-inactive"
                  }`}
                >
                  {i + 1}. {s.title}
                </button>
              ))}
            </div>
          </div>

          {/* Quick contact card */}
          <div className="mt-4 rounded-2xl border border-cyan-100 bg-cyan-50 p-4">
            <p className="text-xs font-bold text-[#07667c] uppercase tracking-widest mb-3">Quick Contact</p>
            <a href={`tel:${PHONE_TEL}`} className="flex items-center gap-2 text-xs text-gray-700 hover:text-[#07667c] mb-2">
              <span>📞</span> {PHONE_DISPLAY}
            </a>
            <a href={`mailto:${EMAIL}`} className="flex items-center gap-2 text-xs text-gray-700 hover:text-[#07667c] mb-2 break-all">
              <span>✉️</span> {EMAIL}
            </a>
            <p className="flex items-center gap-2 text-xs text-gray-500">
              <span>📍</span> Sharjah Media City, Sharjah
            </p>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">

          {/* Warning banner */}
          <div className="rounded-2xl p-4 mb-8 flex gap-3" style={{ backgroundColor: "#fffbeb", border: "1px solid #fcd34d" }}>
            <span className="text-xl shrink-0 mt-0.5">⚠️</span>
            <p className="text-sm leading-relaxed" style={{ color: "#92400e" }}>
              Account deletion is <strong>permanent and cannot be undone.</strong> All your saved addresses, preferences, cart and saved lists will be lost. Records we are legally required to keep, such as invoices, are retained as described in section 4. Questions? Email{" "}
              <strong>{EMAIL}</strong>
            </p>
          </div>

          {/* Sections */}
          <div className="space-y-4">
            {sections.map((section, index) => (
              <div
                key={section.id}
                id={section.id}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden scroll-mt-6"
              >
                <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                  <span
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 text-white"
                    style={accentBg}
                  >
                    {index + 1}
                  </span>
                  <h2 className="font-bold text-gray-900 text-base display-font">{section.title}</h2>
                </div>

                <div className="px-5 py-4">
                  {section.content.split("\n\n").map((para, i) => (
                    <p key={i} className="text-sm text-gray-600 leading-relaxed mb-3 last:mb-0 whitespace-pre-line break-words">
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer CTA */}
          <div className="mt-10 rounded-2xl p-8 text-center hero-overlay" style={heroBg}>
            <span className="watermark" style={{ right: "20px", bottom: "-10px", fontSize: "5rem" }}>📦</span>

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-4 ap-pill">
                <span className="text-sm">🤝</span>
                <span className="text-xs font-semibold tracking-widest uppercase text-white">
                  Need Help Instead?
                </span>
              </div>

              <h3 className="font-bold text-2xl mb-2 display-font" style={{ color: "#ffffff" }}>
                We'd love to{" "}
                <span style={{ color: "#67e8f9" }}>keep you</span>
              </h3>
              <p className="text-sm max-w-md mx-auto leading-relaxed mb-6 body-font" style={{ color: "rgba(255,255,255,0.85)" }}>
                Having trouble with your orders or shipments? Our team at {BRAND} is happy to help before you decide to leave.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <a
                  href={`mailto:${EMAIL}`}
                  className="bg-white font-semibold text-sm px-5 py-2.5 rounded-xl transition-colors hover:bg-cyan-50 body-font"
                  style={{ color: "#07667c" }}
                >
                  ✉️ {EMAIL}
                </a>
                <a href={`tel:${PHONE_TEL}`} className="border text-white font-semibold text-sm px-5 py-2.5 rounded-xl body-font" style={glassBtn}>
                  📞 {PHONE_DISPLAY}
                </a>
                <a
                  href={WHATSAPP}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="border text-white font-semibold text-sm px-5 py-2.5 rounded-xl body-font"
                  style={glassBtn}
                >
                  💬 WhatsApp
                </a>
              </div>

              <p className="mt-6 text-xs" style={{ color: "rgba(255,255,255,0.6)" }}>
                📍 {ADDRESS} · Licence No. {LICENSE_NO}
              </p>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
}