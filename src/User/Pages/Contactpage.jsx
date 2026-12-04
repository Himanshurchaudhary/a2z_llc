// src/Pages/ContactPage.jsx
import { useState } from "react";
import { Helmet } from "react-helmet-async";
import { Phone, Mail, MapPin, MessageCircle, Send, CheckCircle2, AlertTriangle } from "lucide-react";

// ─── EmailJS credentials ──────────────────────────────────────────────────────
// Replace these with your EmailJS credentials to enable real email delivery
const EMAILJS_SERVICE_ID = "YOUR_SERVICE_ID";
const EMAILJS_TEMPLATE_ID = "YOUR_TEMPLATE_ID";
const EMAILJS_PUBLIC_KEY = "YOUR_PUBLIC_KEY";

const PHONE_DISPLAY = "+971 56 957 5751";
const PHONE_LINK = "tel:+971569575751";
const WHATSAPP_URL = "https://wa.me/971569575751";
const EMAIL = "Cpnafoodstuff@gmail.com";
const ADDRESS = "Al Aweer Vegetables & Fruits Market, Dubai, United Arab Emirates";

const EMPTY_FORM = { fullName: "", phone: "", subject: "", message: "" };

// ─── Small field wrapper ──────────────────────────────────────────────────────
const Field = ({ label, required, children, full }) => (
  <div className={`cp-field ${full ? "cp-full" : ""}`}>
    <label>
      {label}
      {required && <span className="cp-req">*</span>}
    </label>
    {children}
  </div>
);

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ContactPage() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error | demo
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.fullName.trim() || !form.phone.trim() || !form.subject.trim() || !form.message.trim()) {
      setErrorMsg("Please fill in all required fields.");
      setStatus("error");
      return;
    }

    setStatus("sending");
    setErrorMsg("");

    try {
      if (!window.emailjs) {
        await new Promise((resolve, reject) => {
          const s = document.createElement("script");
          s.src = "https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js";
          s.onload = resolve;
          s.onerror = reject;
          document.head.appendChild(s);
        });
        window.emailjs.init(EMAILJS_PUBLIC_KEY);
      }

      await window.emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        {
          from_name: form.fullName,
          phone: form.phone,
          subject: form.subject,
          message: form.message,
        },
        EMAILJS_PUBLIC_KEY
      );

      setStatus("success");
      setForm(EMPTY_FORM);
    } catch (err) {
      console.error(err);
      if (EMAILJS_SERVICE_ID === "YOUR_SERVICE_ID" || EMAILJS_PUBLIC_KEY === "YOUR_PUBLIC_KEY") {
        setStatus("demo");
      } else {
        setErrorMsg("Failed to send message. Please try again.");
        setStatus("error");
      }
    }
  };

  return (
    <>
      <Helmet>
        <title>Contact Us - CPNA Food Stuff | Get in Touch</title>
        <meta
          name="description"
          content="Have questions? Contact CPNA Food Stuff by phone, WhatsApp or email."
        />
        <link rel="canonical" href="https://shop.cpnafoods.com/user/contact" />
      </Helmet>

      <style>{CSS}</style>

      <div className="cp">
        <header className="cp-head">
          <div className="cp-head-in">
            <h1>Contact us</h1>
            <p>Send us your question and our team will get back to you. You can also reach us directly below.</p>
          </div>
        </header>

        <div className="cp-wrap">
          <div className="cp-grid">
            {/* ── Form card ── */}
            <section className="cp-card">
              <h2>Send a message</h2>
              <p className="cp-sub">Fields marked <span className="cp-req">*</span> are required.</p>

              <form className="cp-form" onSubmit={handleSubmit} noValidate>
                <div className="cp-row">
                  <Field label="Full name" required>
                    <input
                      name="fullName"
                      value={form.fullName}
                      onChange={handleChange}
                      placeholder="Your full name"
                      autoComplete="name"
                    />
                  </Field>
                  <Field label="Phone number" required>
                    <input
                      name="phone"
                      type="tel"
                      value={form.phone}
                      onChange={handleChange}
                      placeholder="Your phone number"
                      autoComplete="tel"
                    />
                  </Field>
                </div>

                <Field label="Subject" required full>
                  <input
                    name="subject"
                    value={form.subject}
                    onChange={handleChange}
                    placeholder="What is this about?"
                  />
                </Field>

                <Field label="Message" required full>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    placeholder="Write your message"
                    rows={6}
                  />
                </Field>

                {status === "error" && (
                  <p className="cp-alert error">
                    <AlertTriangle size={16} /> {errorMsg}
                  </p>
                )}
                {status === "success" && (
                  <p className="cp-alert success">
                    <CheckCircle2 size={16} /> Message sent. We will get back to you soon.
                  </p>
                )}
                {status === "demo" && (
                  <div className="cp-alert warn">
                    <p>
                      <strong>Demo mode:</strong> email was not sent. Add your EmailJS Service ID,
                      Template ID and Public Key at the top of this file to enable delivery.
                    </p>
                  </div>
                )}

                <div>
                  <button type="submit" className="cp-submit" disabled={status === "sending"}>
                    <Send size={16} />
                    {status === "sending" ? "Sending..." : "Send message"}
                  </button>
                </div>
              </form>
            </section>

            {/* ── Info card ── */}
            <aside className="cp-card cp-info">
              <h2>Contact details</h2>
              <p className="cp-sub">Prefer to talk? Reach us directly.</p>

              <ul className="cp-list">
                <li>
                  <span className="cp-ico"><Phone size={16} /></span>
                  <div>
                    <small>Phone</small>
                    <a href={PHONE_LINK}>{PHONE_DISPLAY}</a>
                  </div>
                </li>
                <li>
                  <span className="cp-ico"><MessageCircle size={16} /></span>
                  <div>
                    <small>WhatsApp</small>
                    <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">
                      Chat with us
                    </a>
                  </div>
                </li>
                <li>
                  <span className="cp-ico"><Mail size={16} /></span>
                  <div>
                    <small>Email</small>
                    <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
                  </div>
                </li>
                <li>
                  <span className="cp-ico"><MapPin size={16} /></span>
                  <div>
                    <small>Address</small>
                    <span>{ADDRESS}</span>
                  </div>
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Figtree:wght@400;500;600;700&display=swap');

.cp {
  --ink:#0b2a33; --teal:#0aa5bb; --teal-d:#078a9c; --teal-soft:#e9f6f8;
  --saffron:#ffb41f; --bg:#f5f7f7; --line:#e3e9ea;
  --muted:#5f7379; --danger:#d9434a; --ok:#1f8a5e; --warn:#b8741a;
  font-family:'Figtree',system-ui,sans-serif; color:var(--ink); background:var(--bg);
  min-height:100vh; padding-bottom:56px;
}
.cp *, .cp *::before, .cp *::after { box-sizing:border-box; }
.cp button, .cp input, .cp textarea { font:inherit; color:inherit; }
.cp button { cursor:pointer; }
.cp h1, .cp h2 { font-family:'Bricolage Grotesque','Figtree',sans-serif; margin:0; }
.cp :focus-visible { outline:2px solid var(--teal); outline-offset:2px; }

/* Header */
.cp-head { background:#fff; border-bottom:1px solid var(--line); padding:24px 16px; }
.cp-head-in { max-width:1100px; margin:0 auto; }
.cp-head h1 { font-size:26px; font-weight:800; letter-spacing:-.01em; }
.cp-head p { margin:6px 0 0; font-size:14px; color:var(--muted); max-width:620px; }

/* Layout */
.cp-wrap { max-width:1100px; margin:0 auto; padding:24px 16px; }
.cp-grid { display:grid; grid-template-columns:minmax(0,1.6fr) minmax(0,1fr); gap:20px; align-items:start; }

/* Cards */
.cp-card { background:#fff; border:1px solid var(--line); border-radius:12px; padding:24px; }
.cp-card h2 { font-size:19px; font-weight:800; }
.cp-sub { margin:4px 0 20px; font-size:13px; color:var(--muted); }

/* Form */
.cp-form { display:flex; flex-direction:column; gap:16px; }
.cp-row { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
.cp-field { display:flex; flex-direction:column; gap:6px; min-width:0; }
.cp-field.cp-full { width:100%; }
.cp-field label { font-size:13px; font-weight:600; color:var(--ink); }
.cp-req { color:var(--danger); margin-left:3px; }
.cp-field input, .cp-field textarea {
  width:100%; padding:11px 12px; border:1px solid var(--line); border-radius:8px;
  background:#fff; font-size:15px; outline:none; transition:border-color .2s;
}
.cp-field textarea { resize:vertical; min-height:130px; }
.cp-field input:focus, .cp-field textarea:focus { border-color:var(--teal); }
.cp-field input::placeholder, .cp-field textarea::placeholder { color:#9aaeb3; }

.cp-submit {
  display:inline-flex; align-items:center; gap:8px; height:46px; padding:0 22px;
  border:0; border-radius:8px; background:var(--ink); color:#fff; font-weight:700; font-size:15px;
  transition:background .2s;
}
.cp-submit:hover:not(:disabled) { background:#143d48; }
.cp-submit:disabled { opacity:.6; cursor:not-allowed; }

/* Alerts */
.cp-alert {
  display:flex; align-items:flex-start; gap:8px; margin:0; padding:10px 12px;
  border-radius:8px; font-size:14px; line-height:1.5;
}
.cp-alert.error { background:#fff0f1; color:var(--danger); border:1px solid #f7cdd0; }
.cp-alert.success { background:#e9f7f1; color:var(--ok); border:1px solid #c9ead9; }
.cp-alert.warn { display:block; background:#fff8e8; color:var(--warn); border:1px solid #f6e0b0; }
.cp-alert.warn p { margin:0; }

/* Info card */
.cp-info { background:var(--ink); border-color:var(--ink); color:#fff; }
.cp-info h2 { color:#fff; }
.cp-info .cp-sub { color:#a9c3c8; }
.cp-list { list-style:none; margin:0; padding:0; display:grid; gap:18px; }
.cp-list li { display:flex; align-items:flex-start; gap:12px; }
.cp-list small { display:block; font-size:12px; color:#a9c3c8; font-weight:600; margin-bottom:2px; }
.cp-list a, .cp-list span:not(.cp-ico) { color:#fff; font-size:14px; font-weight:600; text-decoration:none; line-height:1.5; overflow-wrap:anywhere; }
.cp-list a:hover { color:var(--saffron); }
.cp-ico {
  width:34px; height:34px; border-radius:8px; flex:none; display:grid; place-items:center;
  background:rgba(255,255,255,.08); color:var(--saffron);
}

/* Responsive */
@media (max-width:860px) {
  .cp-grid { grid-template-columns:1fr; }
}
@media (max-width:560px) {
  .cp-head { padding:18px 14px; }
  .cp-head h1 { font-size:22px; }
  .cp-wrap { padding:14px 12px; }
  .cp-card { padding:18px; }
  .cp-row { grid-template-columns:1fr; gap:14px; }
  .cp-submit { width:100%; justify-content:center; }
}
`;