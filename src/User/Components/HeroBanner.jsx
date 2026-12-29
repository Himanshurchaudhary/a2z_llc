import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const API = import.meta.env.VITE_API_URL;
const CACHE = "hp-banners";

const readCache = () => {
  try { return JSON.parse(localStorage.getItem(CACHE)) || []; } catch { return []; }
};

const CSS = `
.hp-slide { position:absolute; inset:0; opacity:0; pointer-events:none; transition:opacity .5s; }
.hp-slide.on { opacity:1; pointer-events:auto; }
.hp-slide > img, .hp-slide > video { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
`;

const Chevron = ({ d }) => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d={d} /></svg>
);

// Poster niche dikhta rehta hai, video play hote hi upar aa jata hai
const SlideVideo = ({ src, active, loop, onPlay, onStall, onEnd }) => {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const v = ref.current;
    v.muted = true; // autoplay ke liye zaroori
    if (active) v.play().catch(() => {}); // autoplay block ho to poster hi rahega
    else { v.pause(); v.currentTime = 0; } // agla video: sirf load hoga
  }, [active]);

  return (
    <video ref={ref} src={src} muted playsInline preload="auto" loop={loop}
      style={{ opacity: ready ? 1 : 0 }}
      onPlaying={() => { setReady(true); if (active) onPlay(); }}
      onWaiting={() => active && onStall()} onError={() => active && onStall()} onEnded={() => active && onEnd()} />
  );
};

export default function Hero() {
  const navigate = useNavigate();
  const [slides, setSlides] = useState(readCache);
  const [loading, setLoading] = useState(() => !readCache().length);
  const [ads, setAds] = useState([]);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [calm] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [lite] = useState(() => calm || !!navigator.connection?.saveData);
  const [mobile] = useState(() => window.matchMedia("(max-width: 600px)").matches);

  const current = index < slides.length ? index : 0;

  useEffect(() => {
    fetch(`${API}/api/banner/list`)
      .then((r) => r.json())
      .then((d) => {
        if (!d.success) return;
        const active = d.data.filter((b) => b.status === "Active");
        setSlides(active);
        try { localStorage.setItem(CACHE, JSON.stringify(active)); } catch { /* ignore */ }
      })
      .catch((err) => console.error("Banner fetch failed:", err))
      .finally(() => setLoading(false));
    fetch(`${API}/api/ad/`)
      .then((r) => r.json())
      .then((d) => setAds((d.ads || []).filter((a) => a.isActive && a.image)))
      .catch(() => {});
  }, []);

  const goTo = (n) => {
    setPlaying(false);
    setIndex((n + slides.length) % slides.length);
  };

  // Image slide: 5 sec. Video slide: video khatam hone par aage badhta hai
  useEffect(() => {
    if (slides.length < 2 || calm || playing) return;
    const t = setTimeout(() => goTo(current + 1), 5000);
    return () => clearTimeout(t);
  }, [current, slides.length, playing]);

  const open = (s) => {
    if (!s.link) return;
    if (/^https?:\/\//i.test(s.link)) window.open(s.link, "_blank", "noopener,noreferrer");
    else navigate(s.link);
  };

  return (
    <section className="hp-hero">
      <style>{CSS}</style>
      {loading ? <div className="hp-stage hp-skel" /> : slides.length > 0 && (
        <div className="hp-stage">
          {slides.map((s, i) => (
            <div key={s.id || i} className={`hp-slide${i === current ? " on" : ""}`}
              onClick={() => open(s)} style={{ cursor: s.link ? "pointer" : "default" }}>
              <img src={s.bannerImage} alt={s.title || ""} />
              {!lite && s.videoUrl && (i === current || (i === (current + 1) % slides.length && (playing || !slides[current].videoUrl))) && (
                <SlideVideo
                  active={i === current}
                  src={mobile ? s.videoUrl.replace(/w_\d+/, "w_1280") : s.videoUrl}
                  loop={slides.length < 2}
                  onPlay={() => setPlaying(true)}
                  onStall={() => setPlaying(false)}
                  onEnd={() => goTo(current + 1)}
                />
              )}
            </div>
          ))}
          {slides.length > 1 && (
            <div className="hp-stage-ctrl">
              <button type="button" onClick={() => goTo(current - 1)} aria-label="Previous banner"><Chevron d="M15 18l-6-6 6-6" /></button>
              <span>{current + 1} / {slides.length}</span>
              <button type="button" onClick={() => goTo(current + 1)} aria-label="Next banner"><Chevron d="M9 18l6-6-6-6" /></button>
            </div>
          )}
        </div>
      )}

      {ads.length > 0 && (
        <div className="hp-promos">
          {ads.slice(0, 3).map((a, i) => (
            <figure key={a.id || i}><img src={a.image} alt={a.title || "Offer"} loading="lazy" /></figure>
          ))}
        </div>
      )}
    </section>
  );
}