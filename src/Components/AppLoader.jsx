// src/Components/AppLoader.jsx
import { useEffect, useState } from 'react';

const BRAND_NAME = 'A2Z Trading LLC';

const MIN_SHOW_MS = 1800; // loader kam se kam itni der dikhega, taaki poora logo animation khatam ho
const MAX_WAIT_MS = 3500; // ye time ke baad loader zaroor hatega, chahe kuch atke
const FADE_MS = 450;

// Loader kab hatana hai: page load aur fonts ready hone par, min/max time ke andar
export const useAppReady = () => {
  const [ready, setReady] = useState(false);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const timers = [];
    let finished = false;
    let cancelled = false;

    const finish = () => {
      if (finished || cancelled) return;
      finished = true;
      const wait = Math.max(0, MIN_SHOW_MS - (performance.now() - start));
      timers.push(
        setTimeout(() => {
          setFading(true);
          timers.push(setTimeout(() => setReady(true), FADE_MS));
        }, wait)
      );
    };

    const pageLoaded =
      document.readyState === 'complete'
        ? Promise.resolve()
        : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }));

    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();

    timers.push(setTimeout(finish, MAX_WAIT_MS));
    Promise.all([pageLoaded, fontsReady]).then(finish);

    return () => {
      cancelled = true;
      timers.forEach(clearTimeout);
    };
  }, []);

  return { ready, fading };
};

const CSS = `
.al-root {
  position: fixed; inset: 0; z-index: 9999;
  display: flex; align-items: center; justify-content: center;
  overflow: hidden;
  background: radial-gradient(ellipse at 50% 40%, #ffffff 0%, #f3fbfd 60%, #e2f5fa 100%);
  transition: opacity .45s ease;
  font-family: Arial, Helvetica, sans-serif;
}

.al-glow {
  position: absolute;
  width: min(520px, 90vw); height: min(520px, 90vw); border-radius: 50%;
  background: radial-gradient(circle, rgba(0,169,204,.20) 0%, transparent 65%);
  animation: al-pulse 2.4s ease-in-out infinite;
}

.al-card {
  position: relative;
  display: flex; flex-direction: column; align-items: center; gap: 22px;
  padding: 24px;
}

.al-logo { display: flex; flex-direction: column; align-items: center; }

.al-word {
  display: flex;
  font-family: "Arial Black", Arial, Helvetica, sans-serif;
  font-weight: 900;
  font-size: clamp(72px, 20vw, 132px);
  line-height: .95;
  letter-spacing: -.02em;
  color: #00A9CC;
}
.al-word span {
  display: inline-block; opacity: 0;
  animation: al-rise .7s cubic-bezier(.2,.8,.2,1) forwards;
}

.al-sub {
  margin-top: 8px;
  font-weight: 700;
  font-size: clamp(16px, 4vw, 26px);
  letter-spacing: .04em;
  color: #00A9CC;
  opacity: 0;
  animation: al-fade .6s .45s ease forwards;
}

.al-swoosh {
  width: clamp(240px, 70vw, 400px); height: 26px; margin-top: 2px; overflow: visible;
}
.al-swoosh path {
  fill: #00A9CC;
  transform-box: fill-box; transform-origin: center;
  opacity: 0;
  animation: al-sweep .9s .6s cubic-bezier(.2,.8,.2,1) forwards;
}

.al-bar {
  position: relative;
  width: 180px; height: 3px; border-radius: 99px;
  background: rgba(0,169,204,.15); overflow: hidden;
}
.al-bar span {
  position: absolute; top: 0; left: 0; bottom: 0;
  width: 40%; border-radius: 99px;
  background: linear-gradient(90deg, transparent, #00A9CC, transparent);
  animation: al-slide 1.1s ease-in-out infinite;
}

@keyframes al-rise {
  from { opacity: 0; transform: translateY(26px) scale(.94); }
  to   { opacity: 1; transform: none; }
}
@keyframes al-fade {
  from { opacity: 0; transform: translateY(6px); }
  to   { opacity: 1; transform: none; }
}
@keyframes al-sweep {
  from { opacity: 0; transform: scaleX(0); }
  to   { opacity: 1; transform: scaleX(1); }
}
@keyframes al-slide {
  from { transform: translateX(-100%); }
  to   { transform: translateX(250%); }
}
@keyframes al-pulse {
  0%, 100% { transform: scale(.92); opacity: .7; }
  50%      { transform: scale(1.05); opacity: 1; }
}

@media (prefers-reduced-motion: reduce) {
  .al-glow, .al-bar span { animation: none; }
  .al-word span, .al-sub, .al-swoosh path { animation: none; opacity: 1; }
}
`;

const LETTERS = ['A', '2', 'Z'];

const AppLoader = ({ fading = false }) => (
  <div
    className="al-root"
    role="status"
    aria-live="polite"
    aria-label={`Loading ${BRAND_NAME}`}
    style={{ opacity: fading ? 0 : 1, pointerEvents: fading ? 'none' : 'auto' }}
  >
    <style>{CSS}</style>
    <div className="al-glow" aria-hidden="true" />

    <div className="al-card">
      <div className="al-logo" aria-hidden="true">
        <div className="al-word">
          {LETTERS.map((ch, i) => (
            <span key={ch + i} style={{ animationDelay: `${i * 110}ms` }}>{ch}</span>
          ))}
        </div>
        <div className="al-sub">Trading LLC</div>
        <svg className="al-swoosh" viewBox="0 0 360 30" preserveAspectRatio="none">
          <path d="M4 6 Q180 36 356 6 Q180 22 4 6 Z" />
        </svg>
      </div>
      <div className="al-bar"><span /></div>
    </div>
  </div>
);

export default AppLoader;