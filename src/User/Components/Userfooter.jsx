// src/components/UserFooter.jsx
import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  ArrowUpRight,
  Leaf,
  Plane,
  Tag,
  ShieldCheck,
  Clock,
  Sparkles,
} from 'lucide-react';

const BRAND_NAME = 'A2Z Trading LLC';
const PHONE_DISPLAY = '+971 55 862 9343';
const WHATSAPP_URL = 'https://wa.me/971558629343';
const EMAIL = 'info@a2ztradinguae.com';
const ADDRESS = 'Sharjah Media City (Shams) - Entry - E88 - Sharjah - United Arab Emirates';
const PLAY_URL = 'adefe'; // A2Z ki Play Store app ka link aaye toh yahan daalo
const FACEBOOK_URL = 'fsf';  // A2Z ka Facebook page link
const INSTAGRAM_URL = 'insta'; // A2Z ka Instagram link
const LINKEDIN_URL = 'linkedin';  // A2Z ka LinkedIn company page link
const ANDS_CLOUD_URL = 'https://andscloud.com/';

const highlights = [
  { title: 'Wholesale & Retail', sub: 'Food, household goods & machinery', Icon: Leaf },
  { title: 'Air & Container', sub: 'Fast, reliable shipments', Icon: Plane },
  { title: 'Best Prices', sub: 'Direct from exporters', Icon: Tag },
  { title: 'Safe Payments', sub: 'Secure & trusted checkout', Icon: ShieldCheck },
  { title: 'Always Open', sub: 'Reach us anytime', Icon: Clock },
];

const companyLinks = [
  { label: 'About Us', href: '/user/about' },
  { label: 'Privacy Policy', href: '/user/privacy' },
  { label: 'Terms & Conditions', href: '/user/termcondition' },
  { label: 'Contact Us', href: '/user/contect' },
  { label: 'Delete Account', href: '/user/deleteaccount' },
];

const accountLinks = [
  { label: 'Sign In', href: '/user/login' },
  { label: 'My Orders', href: '/user/orders' },
  { label: 'My Wishlist', href: '/user/wishlist' },
  { label: 'Track My Order', href: '/user/track' },
  { label: 'Help & Support', href: '/user/contect' },
];

const corporateLinks = [
  { label: 'Products', href: '/user/product' },
  { label: 'Blogs', href: '/user/blog' },
  { label: 'Become a Supplier', href: '/user/vendor' },
  { label: 'Affiliate Program', href: '/user/affiliate' },
  { label: 'Promotions', href: '/user/promotions' },
];

const columns = [
  { title: 'Company', links: companyLinks },
  { title: 'Account', links: accountLinks },
  { title: 'Corporate', links: corporateLinks },
];

const socials = [
  { label: 'Facebook', href: FACEBOOK_URL },
  { label: 'Instagram', href: INSTAGRAM_URL },
  { label: 'LinkedIn', href: LINKEDIN_URL },
  { label: 'WhatsApp', href: WHATSAPP_URL },
].filter((s) => s.href);

const external = { target: '_blank', rel: 'noopener noreferrer' };

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;600;700&display=swap');

.ft {
  --ink:#0b2a33; --ink-2:#0f3640; --teal:#0aa5bb; --teal-2:#42d3e6;
  --saffron:#ffb41f; --soft:#a9c3c8; --live:#2fe38a;
  --mx:50%; --my:0%;
  width:100%; font-family:'Figtree',system-ui,sans-serif; color:var(--ink); overflow-x:clip;
}
.ft *, .ft *::before, .ft *::after { box-sizing:border-box; }
.ft a { text-decoration:none; }
.ft a:focus-visible, .ft button:focus-visible { outline:3px solid var(--saffron); outline-offset:2px; }
.ft h2, .ft h3, .ft-word { font-family:'Bricolage Grotesque','Figtree',sans-serif; }
.ft-wrap { max-width:1352px; margin:0 auto; padding-left:16px; padding-right:16px; }

/* ---------- Scroll reveal ---------- */
.ft.ft-js [data-reveal] { opacity:0; transform:translateY(22px); transition:opacity .8s cubic-bezier(.2,.7,.2,1), transform .8s cubic-bezier(.2,.7,.2,1); }
.ft.ft-js [data-reveal].is-in { opacity:1; transform:none; }
.ft.ft-js [data-reveal][data-delay="1"] { transition-delay:.1s; }
.ft.ft-js [data-reveal][data-delay="2"] { transition-delay:.2s; }
.ft.ft-js [data-reveal][data-delay="3"] { transition-delay:.3s; }

/* ---------- Ticker band ---------- */
.ft-ticker {
  position:relative; overflow:hidden; border-bottom:1px solid #d6e9ec;
  background:linear-gradient(90deg,#eef6f6,#d9f1f4,#fff4dc,#d9f1f4,#eef6f6);
  background-size:300% 100%; animation:ft-bg 14s linear infinite;
}
@keyframes ft-bg { to { background-position:300% 0; } }
.ft-track { display:flex; width:max-content; animation:ft-marq 38s linear infinite; }
.ft-ticker:hover .ft-track { animation-play-state:paused; }
.ft-tick { display:flex; align-items:center; gap:12px; padding:14px 0; white-space:nowrap; transition:transform .3s; }
.ft-tick:hover { transform:translateY(-2px); }
.ft-ico {
  width:38px; height:38px; border-radius:12px; background:var(--ink); color:var(--saffron);
  display:grid; place-items:center; transform:rotate(-6deg); transition:transform .4s cubic-bezier(.3,1.4,.5,1); flex:none;
}
.ft-tick:hover .ft-ico { transform:rotate(0) scale(1.12); }
.ft-tick b { font-family:'Bricolage Grotesque','Figtree',sans-serif; font-size:16px; font-weight:700; }
.ft-tick em { font-style:normal; font-size:14px; color:#4d6870; }
.ft-tick::after { content:''; width:8px; height:8px; border-radius:50%; background:var(--saffron); margin:0 30px; flex:none; box-shadow:0 0 0 4px rgba(255,180,31,.2); }
@keyframes ft-marq { to { transform:translateX(-50%); } }

/* ---------- Body with animated mesh ---------- */
.ft-body {
  position:relative; isolation:isolate; overflow:hidden;
  color:#fff; background:var(--ink); border-radius:36px 36px 0 0; margin-top:-1px;
}
.ft-body::before {
  content:''; position:absolute; inset:0; z-index:-1; pointer-events:none;
  background:
    radial-gradient(600px circle at var(--mx) var(--my), rgba(66,211,230,.14), transparent 55%),
    radial-gradient(800px circle at 0% 100%, rgba(10,165,187,.12), transparent 60%),
    radial-gradient(700px circle at 100% 0%, rgba(255,180,31,.08), transparent 60%);
  transition:background .3s;
}
.ft-blob { position:absolute; border-radius:50%; filter:blur(70px); pointer-events:none; z-index:-1; }
.ft-blob.b1 { width:360px; height:360px; background:var(--teal); top:-140px; left:-120px; opacity:.28; animation:ft-float 16s ease-in-out infinite; }
.ft-blob.b2 { width:300px; height:300px; background:var(--saffron); bottom:80px; right:-140px; opacity:.16; animation:ft-float 19s ease-in-out infinite reverse; }
.ft-blob.b3 { width:220px; height:220px; background:var(--teal-2); top:45%; left:45%; opacity:.1; animation:ft-float 22s ease-in-out infinite; }
@keyframes ft-float {
  0%,100% { transform:translate(0,0) scale(1); }
  33% { transform:translate(50px,-35px) scale(1.08); }
  66% { transform:translate(-30px,25px) scale(.95); }
}

/* ---------- CTA ---------- */
.ft-cta-box { max-width:1352px; margin:44px auto 0; padding:0 16px; }
.ft-cta {
  position:relative; isolation:isolate; overflow:hidden; border-radius:28px;
  background:linear-gradient(120deg,var(--teal) 0%,#36c8dc 55%,var(--teal) 100%);
  padding:34px clamp(20px,4vw,48px); display:flex; align-items:center; justify-content:space-between; gap:20px; flex-wrap:wrap;
  box-shadow:0 24px 60px -20px rgba(10,165,187,.55);
}
.ft-cta::before {
  content:''; position:absolute; inset:-60%; z-index:-1; pointer-events:none; opacity:.35;
  background:conic-gradient(from 0deg, transparent 0 290deg, rgba(255,255,255,.9) 325deg, transparent 360deg);
  animation:ft-spin 9s linear infinite;
}
@keyframes ft-spin { to { transform:rotate(360deg); } }
.ft-cta::after {
  content:''; position:absolute; top:0; left:-60%; width:35%; height:100%; z-index:-1; pointer-events:none;
  background:linear-gradient(100deg, transparent, rgba(255,255,255,.35), transparent);
  transform:skewX(-20deg); animation:ft-sweep 5.5s ease-in-out infinite;
}
@keyframes ft-sweep { 0%,50% { left:-60%; } 100% { left:130%; } }
.ft-cta > div { position:relative; }
.ft-cta h2 { margin:0; font-size:clamp(26px,3.6vw,44px); line-height:1.05; font-weight:800; letter-spacing:-.025em; color:var(--ink); }
.ft-cta p { margin:10px 0 0; font-weight:600; color:var(--ink); opacity:.85; }
.ft-actions { display:flex; gap:10px; flex-wrap:wrap; }
.ft-btn {
  position:relative; display:inline-flex; align-items:center; justify-content:center; gap:8px;
  min-height:50px; padding:13px 22px; border-radius:999px; font-weight:700; font-size:15px;
  transition:transform .25s cubic-bezier(.3,1.4,.5,1), box-shadow .25s, background .25s, color .25s;
}
.ft-btn:hover { transform:translateY(-3px); }
.ft-btn:active { transform:scale(.97); }
.ft-btn svg.ft-arr { transition:transform .3s cubic-bezier(.3,1.4,.5,1); }
.ft-btn:hover svg.ft-arr { transform:translate(3px,-3px) rotate(0); }
.ft .ft-btn-dark { background:var(--ink); color:#fff; animation:ft-ring 2.4s ease-out infinite; }
.ft .ft-btn-dark:hover { animation:none; box-shadow:0 14px 30px rgba(11,42,51,.4); }
.ft .ft-btn-light { background:#fff; color:var(--ink); }
.ft .ft-btn-light:hover { box-shadow:0 14px 30px rgba(0,0,0,.2); }
@keyframes ft-ring {
  0% { box-shadow:0 0 0 0 rgba(255,180,31,.6); }
  80%,100% { box-shadow:0 0 0 16px rgba(255,180,31,0); }
}

/* ---------- Grid ---------- */
.ft-grid { position:relative; display:grid; grid-template-columns:1.8fr 1fr 1fr 1fr; gap:32px; padding-top:56px; padding-bottom:40px; }
.ft-grid > * { min-width:0; }
.ft-brand { display:inline-flex; align-items:center; gap:14px; background:none; border:0; padding:0; cursor:pointer; color:#fff; font:inherit; }
.ft-brand img {
  width:56px; height:56px; object-fit:contain; background:#fff; padding:6px;
  border-radius:999px 999px 14px 14px; transition:transform .6s cubic-bezier(.3,1.5,.5,1), box-shadow .4s;
  box-shadow:0 0 0 0 rgba(255,180,31,.5);
}
.ft-brand:hover img { transform:rotate(-10deg) scale(1.08); box-shadow:0 0 0 8px rgba(255,180,31,.15); }
.ft-brand span { font-family:'Bricolage Grotesque','Figtree',sans-serif; font-size:22px; font-weight:800; letter-spacing:-.01em; }
.ft-about { color:var(--soft); font-size:14px; line-height:1.75; max-width:420px; margin:18px 0 22px; }

/* live status */
.ft-live {
  position:relative; display:inline-flex; align-items:center; gap:10px; overflow:hidden;
  background:rgba(15,54,64,.7); backdrop-filter:blur(8px); -webkit-backdrop-filter:blur(8px);
  border:1px solid rgba(255,255,255,.12); border-radius:999px; padding:9px 16px;
  font-size:13px; color:#fff; margin-bottom:22px; font-variant-numeric:tabular-nums;
}
.ft-live::after {
  content:''; position:absolute; inset:0; pointer-events:none;
  background:linear-gradient(100deg, transparent 30%, rgba(47,227,138,.18) 50%, transparent 70%);
  transform:translateX(-100%); animation:ft-scan 3.6s ease-in-out infinite;
}
@keyframes ft-scan { 0%,40% { transform:translateX(-100%); } 100% { transform:translateX(100%); } }
.ft-live i { position:relative; width:9px; height:9px; border-radius:50%; background:var(--live); flex:none; animation:ft-pulse 1.8s infinite; }
.ft-live span { font-weight:700; color:var(--live); }
.ft-live small { color:var(--soft); font-size:13px; }
@keyframes ft-pulse {
  0% { box-shadow:0 0 0 0 rgba(47,227,138,.7); }
  70%,100% { box-shadow:0 0 0 9px rgba(47,227,138,0); }
}

.ft-contact { list-style:none; margin:0; padding:0; display:grid; gap:14px; font-size:14px; }
.ft-contact li { display:flex; gap:10px; align-items:flex-start; overflow-wrap:anywhere; color:#e6f2f4; }
.ft-contact svg { flex:none; margin-top:2px; color:var(--saffron); }
.ft .ft-contact a { color:#fff; transition:color .2s; }
.ft .ft-contact a:hover { color:var(--saffron); }

.ft-col h3 { position:relative; margin:0 0 18px; font-size:19px; font-weight:700; padding-bottom:12px; }
.ft-col h3::after {
  content:''; position:absolute; left:0; bottom:0; width:28px; height:3px; border-radius:3px;
  background:linear-gradient(90deg,var(--saffron),var(--teal-2)); transition:width .5s cubic-bezier(.2,.7,.2,1);
}
.ft-col:hover h3::after { width:70px; }
.ft-col ul { list-style:none; margin:0; padding:0; display:grid; gap:2px; }
.ft .ft-col a {
  display:inline-flex; align-items:center; gap:0; min-height:32px; padding:6px 0;
  color:var(--soft); font-size:14px; transition:color .25s, transform .3s cubic-bezier(.3,1.4,.5,1), gap .3s;
}
.ft .ft-col a::before {
  content:''; width:0; height:2px; border-radius:2px; background:var(--saffron); margin-right:0;
  transition:width .3s cubic-bezier(.2,.7,.2,1), margin .3s;
}
.ft .ft-col a:hover { color:#fff; transform:translateX(2px); }
.ft .ft-col a:hover::before { width:14px; margin-right:8px; }

/* ---------- Extras ---------- */
.ft-extra { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:18px; padding-top:24px; padding-bottom:24px; border-top:1px solid rgba(255,255,255,.12); }
.ft-chips { display:flex; align-items:center; flex-wrap:wrap; gap:8px; font-size:13px; color:var(--soft); }
.ft .ft-chips a {
  position:relative; overflow:hidden; color:#fff; border:1px solid rgba(255,255,255,.25); border-radius:999px;
  padding:9px 18px; min-height:42px; display:inline-flex; align-items:center; font-weight:600;
  transition:color .3s, border-color .3s, transform .3s cubic-bezier(.3,1.4,.5,1);
}
.ft .ft-chips a::before {
  content:''; position:absolute; inset:0; z-index:-1; background:#fff; border-radius:inherit;
  transform:scaleX(0); transform-origin:left; transition:transform .4s cubic-bezier(.2,.7,.2,1);
}
.ft .ft-chips a { isolation:isolate; }
.ft .ft-chips a:hover { color:var(--ink); border-color:#fff; transform:translateY(-3px); }
.ft .ft-chips a:hover::before { transform:scaleX(1); }
.ft-pay { background:#fff; color:var(--ink); border-radius:6px; padding:5px 10px; font-weight:700; font-size:12px; }

/* ---------- Wordmark: letter reveal + wave ---------- */
.ft-word {
  display:block; text-align:center; white-space:nowrap; overflow:hidden; font-weight:800;
  font-size:clamp(30px,9.4vw,140px); line-height:1; letter-spacing:-.04em; padding:12px 8px 8px; user-select:none;
}
.ft-letter {
  display:inline-block; color:rgba(255,255,255,.1);
  animation:ft-wave 4s ease-in-out infinite; animation-delay:calc(var(--i) * 90ms + 1s);
}
@keyframes ft-wave {
  0%,100% { color:rgba(255,255,255,.1); }
  12% { color:rgba(255,180,31,.9); }
  30% { color:rgba(255,255,255,.1); }
}
.ft.ft-js .ft-word:not(.is-in) .ft-letter { opacity:0; }
.ft-word.is-in .ft-letter { animation:ft-rise .9s cubic-bezier(.2,.7,.2,1) both, ft-wave 4s ease-in-out infinite; animation-delay:calc(var(--i) * 45ms), calc(var(--i) * 90ms + 1.2s); }
@keyframes ft-rise {
  from { opacity:0; transform:translateY(60%) rotate(6deg); }
  to { opacity:1; transform:none; }
}

/* ---------- Legal ---------- */
.ft-legal {
  position:relative; z-index:1; display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;
  padding-top:16px; padding-bottom:22px; font-size:13px; color:var(--soft);
  border-top:1px solid rgba(255,255,255,.06);
}

/* Credit highlight pill */
.ft-credit {
  position:relative; display:inline-flex; align-items:center; gap:8px; flex-wrap:wrap;
  padding:8px 16px; border-radius:999px; overflow:hidden; isolation:isolate;
  background:linear-gradient(120deg, rgba(255,180,31,.16), rgba(66,211,230,.12));
  border:1px solid rgba(255,180,31,.55); color:#fff; font-weight:600;
  box-shadow:0 0 0 0 rgba(255,180,31,.35);
  animation:ft-credit-glow 3.2s ease-in-out infinite;
}
.ft-credit::after {
  content:''; position:absolute; top:0; left:-60%; width:40%; height:100%; z-index:-1; pointer-events:none;
  background:linear-gradient(100deg, transparent, rgba(255,255,255,.25), transparent);
  transform:skewX(-20deg); animation:ft-sweep 4.5s ease-in-out infinite;
}
.ft-credit svg { color:var(--saffron); flex:none; }
.ft .ft-credit-link {
  position:relative; color:var(--saffron); font-weight:800; padding-bottom:1px;
  background:linear-gradient(var(--saffron), var(--saffron)) left bottom / 0% 2px no-repeat;
  transition:background-size .35s cubic-bezier(.2,.7,.2,1), color .25s;
}
.ft .ft-credit-link:hover { color:#fff; background-size:100% 2px; }
@keyframes ft-credit-glow {
  0%,100% { box-shadow:0 0 0 0 rgba(255,180,31,.35); }
  50% { box-shadow:0 0 0 6px rgba(255,180,31,0); }
}

/* ---------- Responsive ---------- */
@media (max-width:1100px) {
  .ft-grid { grid-template-columns:1.4fr 1fr 1fr 1fr; gap:28px; }
}
@media (max-width:900px) {
  .ft-grid { grid-template-columns:repeat(3,1fr); gap:30px 18px; }
  .ft-about-col { grid-column:1 / -1; }
}
@media (max-width:640px) {
  .ft-tick { gap:10px; }
  .ft-ico { width:34px; height:34px; border-radius:11px; }
  .ft-tick b { font-size:15px; }
  .ft-tick em { font-size:13px; }
  .ft-tick::after { margin:0 18px; }
  .ft-blob.b3 { display:none; }
}
@media (max-width:540px) {
  .ft-body { border-radius:24px 24px 0 0; }
  .ft-cta-box { margin-top:22px; padding:0 12px; }
  .ft-cta { padding:26px 20px; border-radius:22px; }
  .ft-actions { width:100%; }
  .ft-actions .ft-btn { flex:1 1 100%; width:100%; }
  .ft-grid { grid-template-columns:1fr 1fr; gap:30px 16px; padding-top:36px; padding-bottom:28px; }
  .ft-about-col { grid-column:1 / -1; }
  .ft-col:last-child { grid-column:1 / -1; }
  .ft-col ul { grid-template-columns:1fr 1fr; column-gap:12px; }
  .ft-chips { width:100%; }
  .ft .ft-chips a { flex:1 1 auto; justify-content:center; }
  .ft-legal { justify-content:center; text-align:center; }
  .ft-credit { justify-content:center; }
}

/* ---------- Reduced motion: keep content, drop motion ---------- */
@media (prefers-reduced-motion: reduce) {
  .ft *, .ft *::before, .ft *::after { animation:none !important; transition:none !important; }
  .ft.ft-js [data-reveal] { opacity:1; transform:none; }
  .ft-blob { display:none; }
  .ft-ticker { overflow-x:auto; }
  .ft-dup { display:none; }
  .ft.ft-js .ft-word:not(.is-in) .ft-letter { opacity:1; }
  .ft-letter { color:#fff; }
}
`;

const useDubaiTime = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Dubai',
  });
};

const UserFooter = () => {
  const navigate = useNavigate();
  const footerRef = useRef(null);
  const bodyRef = useRef(null);
  const dubaiTime = useDubaiTime();
  const tel = `tel:${PHONE_DISPLAY.replace(/\s/g, '')}`;
  const year = new Date().getFullYear();

  // Scroll reveal
  useEffect(() => {
    const root = footerRef.current;
    if (!root) return;
    const items = root.querySelectorAll('[data-reveal]');

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-in'));
      return;
    }

    // rootMargin 0 so elements at the very bottom of the page can still intersect
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px' }
    );

    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Cursor spotlight (desktop with fine pointer only)
  useEffect(() => {
    const el = bodyRef.current;
    if (!el || !window.matchMedia('(pointer: fine)').matches) return;

    let frame = null;
    const onMove = (e) => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mx', `${e.clientX - r.left}px`);
        el.style.setProperty('--my', `${e.clientY - r.top}px`);
        frame = null;
      });
    };

    el.addEventListener('pointermove', onMove);
    return () => {
      el.removeEventListener('pointermove', onMove);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const loopItems = [...highlights, ...highlights];

  return (
    <footer ref={footerRef} className="ft ft-js">
      <style>{CSS}</style>

      <div className="ft-ticker" data-reveal>
        <div className="ft-track">
          {loopItems.map(({ title, sub, Icon }, i) => (
            <span
              key={`${title}-${i}`}
              className={`ft-tick${i >= highlights.length ? ' ft-dup' : ''}`}
              aria-hidden={i >= highlights.length ? 'true' : undefined}
            >
              <span className="ft-ico"><Icon size={18} /></span>
              <b>{title}</b>
              <em>{sub}</em>
            </span>
          ))}
        </div>
      </div>

      <div className="ft-body" ref={bodyRef}>
        <div className="ft-blob b1" aria-hidden="true" />
        <div className="ft-blob b2" aria-hidden="true" />
        <div className="ft-blob b3" aria-hidden="true" />

        <div className="ft-cta-box" data-reveal>
          <div className="ft-cta">
            <div>
              <h2>Order on WhatsApp</h2>
              <p>Send us your list or ask about today's products.</p>
            </div>
            <div className="ft-actions">
              <a className="ft-btn ft-btn-dark" href={WHATSAPP_URL} {...external}>
                <MessageCircle size={18} /> Chat on WhatsApp
                <ArrowUpRight size={16} className="ft-arr" />
              </a>
              <a className="ft-btn ft-btn-light" href={tel}>
                <Phone size={18} /> {PHONE_DISPLAY}
              </a>
            </div>
          </div>
        </div>

        <div className="ft-wrap ft-grid">
          <div className="ft-about-col" data-reveal>
            <button type="button" className="ft-brand" onClick={() => navigate('/')}>
              <img src="/UserLogo.png" alt="" />
              <span>{BRAND_NAME}</span>
            </button>
            <p className="ft-about">
              {BRAND_NAME} is a wholesale and online trading company based in Sharjah Media City, supplying food and beverages, household goods, and machinery and equipment across the UAE.
            </p>
            <div className="ft-live">
              <i aria-hidden="true" />
              <span>Open now</span>
              <small>Sharjah · {dubaiTime}</small>
            </div>
            <ul className="ft-contact">
              <li><MapPin size={16} />{ADDRESS}</li>
              <li><Mail size={16} /><a href={`mailto:${EMAIL}`}>{EMAIL}</a></li>
            </ul>
          </div>

          {columns.map((c, idx) => (
            <nav
              key={c.title}
              className="ft-col"
              aria-label={c.title}
              data-reveal
              data-delay={String(idx + 1)}
            >
              <h3>{c.title}</h3>
              <ul>
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.href}>{l.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="ft-wrap" data-reveal>
          <div className="ft-extra">
            <div className="ft-chips">
              {PLAY_URL && <a href={PLAY_URL} {...external}>Get it on Google Play</a>}
              {socials.map((s) => (
                <a key={s.label} href={s.href} {...external}>{s.label}</a>
              ))}
            </div>
            <div className="ft-chips">
              Secured payments
              <span className="ft-pay">VISA</span>
              <span className="ft-pay">MasterCard</span>
            </div>
          </div>
        </div>

        <div className="ft-word" data-reveal aria-hidden="true">
          {BRAND_NAME.split('').map((ch, i) => (
            <span
              key={`${ch}-${i}`}
              className="ft-letter"
              style={{ '--i': i }}
            >
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          ))}
        </div>

        {/* Legal row: no data-reveal, so it is always visible */}
        <div className="ft-wrap ft-legal">
          <span>© {year} {BRAND_NAME}. All rights reserved.</span>
          <span className="ft-credit">
            <Sparkles size={14} aria-hidden="true" />
            Design &amp; Development by{' '}
            <a
              href={ANDS_CLOUD_URL}
              {...external}
              className="ft-credit-link"
            >
              Ands Cloud
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default UserFooter;