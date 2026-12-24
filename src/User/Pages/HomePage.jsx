// import { useState, useEffect, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { Helmet } from "react-helmet-async";
// import FlashSalePage from "./FlashSalePage";
// import { openLoginModal } from "../utils/authEvents";
// import { addToCart, toggleWishlist, fetchWishlist } from "../utils/cartWishlist";

// const API_BASEA = import.meta.env.VITE_API_URL;
// const isLoggedIn = () => !!localStorage.getItem("userToken");
// const aed = (n) => `AED ${Number(n || 0).toFixed(2)}`;

// // ─── Icons ────────────────────────────────────────────────────────────────────
// const Icon = ({ d, size = 18, fill = "none" }) => (
//   <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
//     <path d={d} />
//   </svg>
// );
// const PATH = {
//   left: "M15 18l-6-6 6-6",
//   right: "M9 18l6-6-6-6",
//   plus: "M12 5v14M5 12h14",
//   check: "M20 6L9 17l-5-5",
//   heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.500 5.500 0 0 0 0-7.800z",
//   basket: "M5 10h14l-1.5 10h-11zM8 10l4-6 4 6M3 10h18",
// };

// // ─── Product helpers ──────────────────────────────────────────────────────────
// const readProduct = (p) => {
//   const price = Number(p.oldPrice || p.sellingPrice || 0);
//   // Cut price is shown only when MRP is higher than the current price (buyingPrice is never shown to customers)
//   const was = Number(p.price) > price ? Number(p.price) : 0;
//   const stock = p.stockQuantity ?? 0;
//   return {
//     price,
//     was,
//     off: was ? Math.round((1 - price / was) * 100) : 0,
//     stock,
//     out: stock === 0,
//     name: p.name || p.title || "Product",
//     unit: p.unit || p.weight || "1 KG",
//     image: p.image || p.thumbnail || p.images?.[0],
//     category: typeof p.category === "object" ? p.category?.name || "" : "",
//   };
// };

// const getCatId = (p) => (!p.category ? "" : typeof p.category === "object" ? p.category.id || "" : p.category);

// // Wishlist is fetched once (not a separate request per card)
// function useWishlist() {
//   const [ids, setIds] = useState(() => new Set());

//   useEffect(() => {
//     const apply = (list) => setIds(new Set((list || []).map((p) => p.id || p)));
//     if (isLoggedIn()) fetchWishlist().then((d) => apply(d.products)).catch(() => { });
//     const onUpdate = (e) => apply(e.detail?.products);
//     window.addEventListener("wishlist-updated", onUpdate);
//     return () => window.removeEventListener("wishlist-updated", onUpdate);
//   }, []);

//   const toggle = async (id) => {
//     if (!isLoggedIn()) { openLoginModal(); return; }
//     const had = ids.has(id);
//     try {
//       await toggleWishlist(id, had);
//       setIds((prev) => {
//         const next = new Set(prev);
//         had ? next.delete(id) : next.add(id);
//         return next;
//       });
//     } catch {
//       alert("Failed to update wishlist. Please try again.");
//     }
//   };

//   return { ids, toggle };
// }

// // ─── Add to cart button ───────────────────────────────────────────────────────
// const AddButton = ({ product }) => {
//   const [state, setState] = useState("idle");
//   const { out, name, image } = readProduct(product);

//   const add = async (e) => {
//     e.stopPropagation();
//     if (!isLoggedIn()) { openLoginModal(); return; }
//     if (state === "busy") return;
//     setState("busy");
//     try {
//       await addToCart(product.id);
//       setState("done");
//       window.dispatchEvent(new CustomEvent("cart:added", { detail: { name, image } }));
//       setTimeout(() => setState("idle"), 1600);
//     } catch {
//       setState("idle");
//       alert("Failed to add to cart. Please try again.");
//     }
//   };

//   return (
//     <button type="button" className={`hp-add ${state}`} onClick={add} disabled={out || state === "busy"}
//       aria-label={out ? `${name} is out of stock` : `Add ${name} to cart`}>
//       {state === "busy" ? <span className="hp-spin" /> : <Icon d={state === "done" ? PATH.check : PATH.plus} />}
//     </button>
//   );
// };

// const Picture = ({ src, alt }) => {
//   const [broken, setBroken] = useState(false);
//   if (!src || broken) return <span className="hp-noimg"><Icon d={PATH.basket} size={34} /></span>;
//   return <img src={src} alt={alt} loading="lazy" onError={() => setBroken(true)} />;
// };

// // ─── Cart toast ───────────────────────────────────────────────────────────────
// const CartToast = () => {
//   const [toast, setToast] = useState(null);

//   useEffect(() => {
//     let timer;
//     const handler = (e) => {
//       setToast(e.detail || {});
//       clearTimeout(timer);
//       timer = setTimeout(() => setToast(null), 2600);
//     };
//     window.addEventListener("cart:added", handler);
//     return () => { clearTimeout(timer); window.removeEventListener("cart:added", handler); };
//   }, []);

//   return (
//     <div className={`hp-toast${toast ? " show" : ""}`} role="status">
//       {toast && <><Icon d={PATH.check} /> <span><b>{toast.name}</b> added to cart</span></>}
//     </div>
//   );
// };

// // ─── Hero: full width slider + promo row ──────────────────────────────────────
// const Hero = () => {
//   const navigate = useNavigate();
//   const [slides, setSlides] = useState([]);
//   const [ads, setAds] = useState([]);
//   const [index, setIndex] = useState(0);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     fetch(`${API_BASEA}/api/banner/list`)
//       .then((r) => r.json())
//       .then((d) => { if (d.success) setSlides(d.data.filter((b) => b.status === "Active")); })
//       .catch((err) => console.error("Banner fetch failed:", err))
//       .finally(() => setLoading(false));
//     fetch(`${API_BASEA}/api/ad/`)
//       .then((r) => r.json())
//       .then((d) => setAds((d.ads || []).filter((a) => a.isActive && a.image)))
//       .catch(() => { });
//   }, []);

//   useEffect(() => {
//     if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
//     const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 5000);
//     return () => clearTimeout(t);
//   }, [index, slides.length]);

//   const step = (n) => setIndex((i) => (i + n + slides.length) % slides.length);

//   // Internal paths (/user/...) use the router; full URLs open in a new tab
//   const openSlide = (s) => {
//     if (!s.link) return;
//     if (/^https?:\/\//i.test(s.link)) {
//       window.open(s.link, "_blank", "noopener,noreferrer");
//     } else {
//       navigate(s.link);
//     }
//   };

//   return (
//     <section className="hp-hero">
//       {loading ? <div className="hp-stage hp-skel" /> : slides.length > 0 && (
//         <div className="hp-stage">
//           {slides.map((s, i) => (
//             <img
//               key={s.id || i}
//               src={s.bannerImage}
//               alt={s.title || ""}
//               className={i === index ? "on" : ""}
//               onClick={() => openSlide(s)}
//               style={{
//                 cursor: s.link ? "pointer" : "default",
//                 // Hidden slides are still stacked, so they must not capture clicks
//                 pointerEvents: i === index ? "auto" : "none",
//               }}
//             />
//           ))}
//           {slides.length > 1 && (
//             <div className="hp-stage-ctrl">
//               <button type="button" onClick={() => step(-1)} aria-label="Previous banner"><Icon d={PATH.left} size={16} /></button>
//               <span>{index + 1} / {slides.length}</span>
//               <button type="button" onClick={() => step(1)} aria-label="Next banner"><Icon d={PATH.right} size={16} /></button>
//             </div>
//           )}
//         </div>
//       )}

//       {ads.length > 0 && (
//         <div className="hp-promos">
//           {ads.slice(0, 3).map((a, i) => (
//             <figure key={a.id || i}><img src={a.image} alt={a.title || "Offer"} loading="lazy" /></figure>
//           ))}
//         </div>
//       )}
//     </section>
//   );
// };

// // ─── Categories: arch (mehraab) tiles ─────────────────────────────────────────
// const ARCH_TINTS = ["#d5f0ee", "#ffe9b8", "#fadbe0", "#e1ecc8", "#dde6fb"];

// const Categories = ({ categories, loading }) => {
//   const navigate = useNavigate();
//   const rail = useRef(null);
//   const list = categories.filter((c) => c.isActive !== false);

//   const open = (cat) => {
//     const hasSubs = (cat.subCategories || []).some((s) => s.isActive !== false);
//     navigate(hasSubs ? `/user/categories/${cat.id}` : `/user/product?categories=${cat.id}`);
//   };
//   const scroll = (dir) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

//   return (
//     <section id="feature-categories" className="hp-section">
//       <header className="hp-head">
//         <h2>Walk the aisles</h2>
//         <div className="hp-head-actions">
//           <button type="button" className="hp-textlink" onClick={() => navigate("/user/categories")}>All categories</button>
//           <button type="button" className="hp-round" onClick={() => scroll(-1)} aria-label="Scroll categories left"><Icon d={PATH.left} /></button>
//           <button type="button" className="hp-round" onClick={() => scroll(1)} aria-label="Scroll categories right"><Icon d={PATH.right} /></button>
//         </div>
//       </header>

//       <div className="hp-rail" ref={rail}>
//         {loading
//           ? Array.from({ length: 7 }).map((_, i) => <div key={i} className="hp-arch-item"><div className="hp-arch hp-skel" /></div>)
//           : list.map((cat, i) => (
//             <button type="button" key={cat.id || i} className="hp-arch-item" onClick={() => open(cat)}>
//               <span className="hp-arch" style={{ background: ARCH_TINTS[i % ARCH_TINTS.length] }}>
//                 <Picture src={cat.thumbnail || cat.image} alt="" />
//               </span>
//               <span className="hp-arch-name">{cat.name}</span>
//             </button>
//           ))}
//       </div>
//     </section>
//   );
// };

// // ─── Flash sale band (live countdown) ─────────────────────────────────────────
// const timeLeft = (sale, now) => {
//   if (!sale?.endDate) return null;
//   const end = new Date(`${String(sale.endDate).slice(0, 10)}T${sale.endTime || "23:59"}`).getTime();
//   const s = Math.floor((end - now) / 1000);
//   if (!(s > 0)) return null;
//   return [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24], ["Mins", Math.floor(s / 60) % 60], ["Secs", s % 60]];
// };

// const FlashSale = ({ onOpen }) => {
//   const [sales, setSales] = useState([]);
//   const [current, setCurrent] = useState(0);
//   const [now, setNow] = useState(Date.now());

//   useEffect(() => {
//     const target = window.matchMedia("(max-width: 599px)").matches ? "mobile" : "web";
//     fetch(`${API_BASEA}/api/flash/all?target=${target}`)
//       .then((r) => r.json())
//       .then((d) => setSales((d.sales || d.flashSales || d.data || []).filter((s) => s.isActive)))
//       .catch(() => { });
//   }, []);

//   useEffect(() => {
//     if (!sales.length) return;
//     const t = setInterval(() => setNow(Date.now()), 1000);
//     return () => clearInterval(t);
//   }, [sales.length]);

//   if (!sales.length) return null;
//   const sale = sales[current];
//   const clock = timeLeft(sale, now);
//   const image = sale.thumbnail || sale.image;

//   return (
//     <section className="hp-section">
//       <div className="hp-flash">
//         <div className="hp-flash-copy">
//           <h2>{sale.name || "Flash sale"}</h2>
//           {sale.minDiscount ? <p>At least {sale.minDiscount}% off while the sale lasts.</p> : <p>Limited time prices.</p>}
//           {clock && (
//             <div className="hp-clock">
//               {clock.map(([label, v]) => <span key={label}><b>{String(v).padStart(2, "0")}</b>{label}</span>)}
//             </div>
//           )}
//           <button type="button" className="hp-btn" onClick={() => onOpen(sale.id)}>Shop the sale</button>
//           {sales.length > 1 && (
//             <div className="hp-flash-tabs">
//               {sales.map((s, i) => (
//                 <button type="button" key={s.id || i} className={i === current ? "on" : ""} onClick={() => setCurrent(i)} aria-label={`Show ${s.name}`} />
//               ))}
//             </div>
//           )}
//         </div>
//         {image && <div className="hp-flash-img" onClick={() => onOpen(sale.id)}><img src={image} alt={sale.name || "Flash sale"} /></div>}
//       </div>
//     </section>
//   );
// };

// // ─── Popular products: aisle list + shelf ─────────────────────────────────────
// const ProductTile = ({ product, wishlist }) => {
//   const navigate = useNavigate();
//   const { price, was, off, stock, out, name, unit, image, category } = readProduct(product);
//   const wished = wishlist.ids.has(product.id);
//   const go = () => product.slug && navigate(`/products/${product.slug}`);

//   return (
//     <article className={`hp-tile${out ? " out" : ""}`}>
//       <div className="hp-tile-media">
//         <button type="button" className="hp-tile-img" onClick={go} aria-label={`View ${name}`}><Picture src={image} alt={name} /></button>
//         {off > 0 && <span className="hp-off">-{off}%</span>}
//         <button type="button" className={`hp-heart${wished ? " on" : ""}`} onClick={() => wishlist.toggle(product.id)} aria-pressed={wished} aria-label={`Save ${name} to wishlist`}>
//           <Icon d={PATH.heart} size={17} fill={wished ? "currentColor" : "none"} />
//         </button>
//         <AddButton product={product} />
//       </div>
//       <div className="hp-price"><b>{aed(price)}</b>{was > 0 && <s>{aed(was)}</s>}</div>
//       <button type="button" className="hp-name" onClick={go}>{name}</button>
//       <div className="hp-meta">
//         <span>{unit}{category ? `, ${category}` : ""}</span>
//         {out ? <em>Out of stock</em> : stock <= 10 ? <em>Only {stock} left</em> : null}
//       </div>
//     </article>
//   );
// };

// const Popular = ({ products, categories, loading, wishlist }) => {
//   const navigate = useNavigate();
//   const [active, setActive] = useState("all");
//   const cats = categories.filter((c) => c.isActive);

//   let shown;
//   if (active === "all") {
//     const mixed = cats.flatMap((c) => products.filter((p) => getCatId(p) === c.id).slice(0, 2));
//     shown = (mixed.length ? mixed : products).slice(0, 8);
//   } else {
//     shown = products.filter((p) => getCatId(p) === active).slice(0, 8);
//   }

//   return (
//     <section id="popular-product" className="hp-section">
//       <header className="hp-head">
//         <h2>Most popular</h2>
//         <button type="button" className="hp-textlink" onClick={() => navigate("/user/product")}>View all products</button>
//       </header>

//       <div className="hp-aisle">
//         <nav className="hp-aisle-list" aria-label="Filter by category">
//           {[{ id: "all", name: "Everything" }, ...cats].map((c) => (
//             <button type="button" key={c.id} className={active === c.id ? "on" : ""} aria-pressed={active === c.id} onClick={() => setActive(c.id)}>{c.name}</button>
//           ))}
//         </nav>

//         <div className="hp-grid">
//           {loading
//             ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="hp-skel hp-tile-skel" />)
//             : shown.length
//               ? shown.map((p, i) => <ProductTile key={p.id || i} product={p} wishlist={wishlist} />)
//               : <p className="hp-empty">Nothing in this aisle yet. Pick another category.</p>}
//         </div>
//       </div>
//     </section>
//   );
// };

// // ─── Just for you: compact list ───────────────────────────────────────────────
// const JustForYou = ({ products, loading, wishlist }) => {
//   const navigate = useNavigate();
//   const [count, setCount] = useState(12);

//   return (
//     <section className="hp-section">
//       <header className="hp-head"><h2>Picked for your basket</h2></header>

//       <div className="hp-list">
//         {loading
//           ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="hp-skel hp-row-skel" />)
//           : products.slice(0, count).map((p, i) => {
//             const { price, was, name, unit, image, out } = readProduct(p);
//             const wished = wishlist.ids.has(p.id);
//             const go = () => p.slug && navigate(`/products/${p.slug}`);
//             return (
//               <article key={p.id || i} className={`hp-row${out ? " out" : ""}`}>
//                 <button type="button" className="hp-row-img" onClick={go} aria-label={`View ${name}`}><Picture src={image} alt={name} /></button>
//                 <div className="hp-row-body">
//                   <button type="button" className="hp-name" onClick={go}>{name}</button>
//                   <div className="hp-meta"><span>{unit}</span>{out && <em>Out of stock</em>}</div>
//                   <div className="hp-price"><b>{aed(price)}</b>{was > 0 && <s>{aed(was)}</s>}</div>
//                 </div>
//                 <button type="button" className={`hp-heart${wished ? " on" : ""}`} onClick={() => wishlist.toggle(p.id)} aria-pressed={wished} aria-label={`Save ${name} to wishlist`}>
//                   <Icon d={PATH.heart} size={17} fill={wished ? "currentColor" : "none"} />
//                 </button>
//                 <AddButton product={p} />
//               </article>
//             );
//           })}
//       </div>

//       {!loading && count < products.length && (
//         <button type="button" className="hp-btn hp-btn-line" onClick={() => setCount((c) => c + 12)}>Load more products</button>
//       )}
//     </section>
//   );
// };

// // ─── Styles ───────────────────────────────────────────────────────────────────
// const CSS = `
// @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;600;700&display=swap');

// .hp { --ink:#0b2a33; --teal:#0aa5bb; --teal-d:#067485; --saffron:#ffb41f; --rose:#c42a4f; --mist:#eef6f6; --mute:#5d737a;
//   max-width:1352px; margin:0 auto; padding:12px 16px 56px; color:var(--ink); font-family:'Figtree',system-ui,sans-serif; }
// .hp *, .hp *::before, .hp *::after { box-sizing:border-box; }
// .hp h2, .hp-price b, .hp-clock b { font-family:'Bricolage Grotesque','Figtree',sans-serif; }
// .hp button { font:inherit; color:inherit; cursor:pointer; border:0; background:none; padding:0; }
// .hp button:disabled { cursor:not-allowed; }
// .hp button:focus-visible { outline:3px solid var(--saffron); outline-offset:2px; }
// .hp-section { margin-top:64px; scroll-margin-top:140px; }
// .hp-head { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-bottom:22px; }
// .hp-head h2 { margin:0; font-size:clamp(28px,4vw,46px); line-height:1; font-weight:800; letter-spacing:-.025em; }
// .hp-head-actions { display:flex; align-items:center; gap:8px; }
// .hp .hp-textlink { font-weight:700; font-size:14px; color:var(--teal-d); text-decoration:underline; text-underline-offset:4px; margin-right:6px; white-space:nowrap; }
// .hp .hp-round { width:40px; height:40px; border-radius:50%; background:var(--mist); display:flex; align-items:center; justify-content:center; }
// .hp .hp-round:hover { background:var(--ink); color:#fff; }
// .hp .hp-btn { background:var(--ink); color:#fff; font-weight:700; padding:13px 28px; border-radius:999px; }
// .hp .hp-btn:hover { background:var(--teal-d); }
// .hp .hp-btn-line { display:block; margin:28px auto 0; background:#fff; color:var(--ink); box-shadow:inset 0 0 0 2px var(--ink); }
// .hp .hp-btn-line:hover { color:#fff; background:var(--ink); }
// .hp-skel { background:var(--mist); animation:hp-pulse 1.3s ease-in-out infinite; }
// @keyframes hp-pulse { 50% { opacity:.5; } }

// /* Hero */
// .hp-stage { position:relative; width:100%; aspect-ratio:43/19; border-radius:28px; overflow:hidden; background:var(--mist); }
// .hp-stage > img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0; transition:opacity .6s; }
// .hp-stage > img.on { opacity:1; }
// .hp-stage-ctrl { position:absolute; right:16px; bottom:16px; display:flex; align-items:center; gap:4px; background:#fff; border-radius:999px; padding:4px; font-size:13px; font-weight:700; }
// .hp .hp-stage-ctrl button { width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; }
// .hp .hp-stage-ctrl button:hover { background:var(--mist); }
// .hp-promos { display:grid; grid-template-columns:43fr 81.7fr 81.7fr; gap:14px; margin-top:14px; }
// .hp-promos figure { margin:0; border-radius:20px; overflow:hidden; background:var(--mist); }
// .hp-promos figure:first-child { aspect-ratio:43/38; }
// .hp-promos figure { position:relative; }
// .hp-promos img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }

// /* Arch categories */
// .hp-rail { display:flex; gap:18px; overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none; padding:4px 2px; }
// .hp-rail::-webkit-scrollbar, .hp-aisle-list::-webkit-scrollbar { display:none; }
// .hp .hp-arch-item { flex:0 0 156px; scroll-snap-align:start; display:flex; flex-direction:column; align-items:center; gap:12px; }
// .hp-arch { display:flex; align-items:flex-end; justify-content:center; width:100%; height:204px; border-radius:999px 999px 14px 14px; overflow:hidden; padding:46px 14px 14px; transition:padding .25s; }
// .hp-arch img { width:100%; height:100%; object-fit:contain; object-position:bottom; mix-blend-mode:multiply; }
// .hp-arch-item:hover .hp-arch { padding:34px 8px 10px; }
// .hp-arch-name { font-weight:700; font-size:15px; text-align:center; line-height:1.25; }
// .hp-noimg { display:flex; width:100%; height:100%; align-items:center; justify-content:center; color:var(--teal-d); opacity:.55; }

// /* Flash sale */
// .hp-flash { display:grid; grid-template-columns:1fr 1fr; background:var(--saffron); border-radius:28px; overflow:hidden; min-height:340px; }
// .hp-flash-copy { padding:44px clamp(22px,5vw,60px); display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:18px; }
// .hp-flash-copy h2 { margin:0; font-size:clamp(34px,5vw,62px); line-height:.98; letter-spacing:-.03em; font-weight:800; overflow-wrap:anywhere; }
// .hp-flash-copy p { margin:0; font-weight:600; }
// .hp-clock { display:flex; gap:8px; }
// .hp-clock span { width:68px; padding:10px 0 8px; background:#fff; border-radius:14px; text-align:center; font-size:12px; font-weight:600; color:var(--mute); }
// .hp-clock b { display:block; font-size:28px; color:var(--ink); font-variant-numeric:tabular-nums; line-height:1.1; }
// .hp-flash-img { position:relative; cursor:pointer; }
// .hp-flash-img img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
// .hp-flash-tabs { display:flex; gap:6px; }
// .hp .hp-flash-tabs button { width:26px; height:6px; border-radius:6px; background:rgba(11,42,51,.25); }
// .hp .hp-flash-tabs button.on { background:var(--ink); }

// /* Popular */
// .hp-aisle { display:grid; grid-template-columns:200px minmax(0,1fr); gap:28px; align-items:start; }
// .hp-aisle-list { position:sticky; top:140px; display:flex; flex-direction:column; gap:2px; max-height:calc(100vh - 160px); overflow:auto; }
// .hp .hp-aisle-list button { text-align:left; padding:11px 16px; border-radius:12px; font-weight:600; font-size:15px; }
// .hp .hp-aisle-list button:hover { background:var(--mist); }
// .hp .hp-aisle-list button.on { background:var(--ink); color:#fff; }
// .hp-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:30px 16px; }
// .hp-tile { min-width:0; }
// .hp-tile-media { position:relative; aspect-ratio:1; background:var(--mist); border-radius:20px; margin-bottom:12px; }
// .hp .hp-tile-img { display:block; width:100%; height:100%; border-radius:20px; overflow:hidden; }
// .hp-tile-img img { width:100%; height:100%; object-fit:cover; transition:transform .3s; }
// .hp-tile-img:hover img { transform:scale(1.05); }
// .hp-tile.out img, .hp-row.out img { filter:grayscale(1); opacity:.5; }
// .hp-off { position:absolute; left:0; top:14px; background:var(--rose); color:#fff; font-weight:700; font-size:12px; padding:4px 10px; border-radius:0 999px 999px 0; }
// .hp .hp-heart { width:34px; height:34px; flex:none; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; }
// .hp .hp-heart.on { color:var(--rose); }
// .hp-tile-media .hp-heart { position:absolute; right:10px; top:10px; }
// .hp .hp-add { width:42px; height:42px; flex:none; border-radius:50%; background:var(--ink); color:#fff; display:flex; align-items:center; justify-content:center; }
// .hp .hp-add:hover:not(:disabled) { background:var(--teal-d); }
// .hp .hp-add.done { background:var(--teal); }
// .hp .hp-add:disabled { opacity:.35; }
// .hp-tile-media .hp-add { position:absolute; right:10px; bottom:10px; box-shadow:0 0 0 4px #fff; }
// .hp-spin { width:16px; height:16px; border:2px solid rgba(255,255,255,.4); border-top-color:#fff; border-radius:50%; animation:hp-spin .7s linear infinite; }
// @keyframes hp-spin { to { transform:rotate(360deg); } }
// .hp-price { display:flex; flex-wrap:wrap; align-items:baseline; gap:2px 8px; }
// .hp-price b { font-size:20px; font-weight:800; }
// .hp-price s { font-size:13px; color:var(--mute); }
// .hp .hp-name { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; text-align:left; font-weight:600; font-size:15px; line-height:1.3; margin:2px 0; }
// .hp-meta { display:flex; flex-wrap:wrap; gap:2px 10px; font-size:13px; color:var(--mute); }
// .hp-meta em { font-style:normal; font-weight:700; color:var(--rose); }
// .hp-tile-skel { aspect-ratio:3/4; border-radius:20px; }
// .hp-empty { grid-column:1/-1; color:var(--mute); padding:40px 0; }

// /* Just for you */
// .hp-list { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
// .hp-row { display:flex; align-items:center; gap:12px; padding:10px 12px 10px 10px; background:var(--mist); border-radius:20px; min-width:0; }
// .hp .hp-row-img { width:88px; height:88px; flex:none; border-radius:14px; overflow:hidden; background:#fff; }
// .hp-row-img img { width:100%; height:100%; object-fit:cover; }
// .hp-row-body { flex:1; min-width:0; }
// .hp .hp-row-body .hp-name { -webkit-line-clamp:1; }
// .hp-row .hp-price b { font-size:17px; }
// .hp-row-skel { height:108px; border-radius:20px; }

// .hp-toast { position:fixed; left:50%; bottom:20px; z-index:60; display:flex; gap:10px; align-items:center; max-width:calc(100vw - 24px); padding:13px 20px; border-radius:999px; background:#0b2a33; color:#fff; font:500 14px 'Figtree',sans-serif; transform:translate(-50%,200%); visibility:hidden; transition:transform .3s, visibility .3s; }
// .hp-toast.show { transform:translate(-50%,0); visibility:visible; }

// @media (max-width:1100px) {
//   .hp-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
//   .hp-list { grid-template-columns:repeat(2,minmax(0,1fr)); }
// }
// @media (max-width:860px) {
//   .hp-aisle { grid-template-columns:minmax(0,1fr); gap:18px; }
//   .hp-aisle-list { position:static; flex-direction:row; overflow-x:auto; scrollbar-width:none; }
//   .hp .hp-aisle-list button { flex:none; padding:8px 16px; border-radius:999px; background:var(--mist); font-size:14px; }
//   .hp .hp-aisle-list button.on { background:var(--ink); }
//   .hp-flash { grid-template-columns:1fr; }
//   .hp-flash-img { height:200px; order:-1; }
// }
// @media (max-width:600px) {
//   .hp { padding:10px 12px 40px; }
//   .hp-section { margin-top:44px; }
//   .hp-stage { border-radius:16px; }
//   .hp-stage-ctrl { right:8px; bottom:8px; transform:scale(.8); transform-origin:bottom right; }
//   .hp-promos { display:flex; overflow-x:auto; scroll-snap-type:x mandatory; gap:10px; scrollbar-width:none; margin-top:10px; }
//   .hp-promos figure, .hp-promos figure:first-child, .hp-promos figure:not(:first-child) { flex:none; height:150px; align-self:auto; scroll-snap-align:start; border-radius:14px; }
//   .hp-promos figure:first-child { aspect-ratio:43/38; }
//   .hp-promos figure:not(:first-child) { aspect-ratio:43/20; }
//   .hp-head .hp-round { display:none; }
//   .hp .hp-arch-item { flex-basis:104px; }
//   .hp-arch { height:136px; padding:30px 10px 10px; }
//   .hp-arch-name { font-size:13px; }
//   .hp-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:22px 10px; }
//   .hp-list { grid-template-columns:minmax(0,1fr); }
//   .hp-price b { font-size:17px; }
//   .hp-clock span { width:60px; }
//   .hp .hp-row-img { width:72px; height:72px; }
// }
// @media (prefers-reduced-motion:reduce) { .hp *, .hp-toast { animation:none !important; transition:none !important; } }
// `;

// // ─── Page ─────────────────────────────────────────────────────────────────────
// export default function HomePage() {
//   const [categories, setCategories] = useState([]);
//   const [products, setProducts] = useState([]);
//   const [catLoading, setCatLoading] = useState(true);
//   const [prodLoading, setProdLoading] = useState(true);
//   const [error, setError] = useState(null);
//   const [page, setPage] = useState(null);
//   const [flashSaleId, setFlashSaleId] = useState(null);
//   const wishlist = useWishlist();

//   useEffect(() => {
//     if (window.location.hash === "#feature-categories") {
//       const timer = setTimeout(() => {
//         document.getElementById("feature-categories")?.scrollIntoView({ behavior: "smooth", block: "start" });
//       }, 150);
//       return () => clearTimeout(timer);
//     }
//   }, []);

//   useEffect(() => {
//     fetch(`${API_BASEA}/api/Category/all`)
//       .then((r) => r.json())
//       .then((d) => setCategories(Array.isArray(d) ? d : d.categories || d.data || []))
//       .catch(() => setError("Could not load categories. Refresh the page to try again."))
//       .finally(() => setCatLoading(false));

//     const fetchAllProducts = async () => {
//       try {
//         let all = [], p = 1, totalPages = 1;
//         do {
//           const res = await fetch(`${API_BASEA}/api/Products/allFree?page=${p}&limit=100`);
//           const data = await res.json();
//           all = all.concat(Array.isArray(data) ? data : data.products || data.data || []);
//           totalPages = data.totalPages || 1;
//           p++;
//         } while (p <= totalPages);
//         setProducts(all);
//       } catch (err) {
//         console.error(err);
//         setError("Could not load products. Refresh the page to try again.");
//       } finally {
//         setProdLoading(false);
//       }
//     };
//     fetchAllProducts();
//   }, []);

//   const openFlash = (id) => {
//     setFlashSaleId(id);
//     setPage("flash");
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };
//   const closeFlash = () => {
//     setPage(null);
//     setFlashSaleId(null);
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   return (
//     <>
//       <Helmet>
//         <title>A2Z Trading LLC — Fresh Groceries Delivered to Your Door</title>
//         <meta name="description" content="Order fresh fruits, vegetables, dairy, and daily essentials online at A2Z Trading LLC. Fast delivery, best prices, and 100% freshness guaranteed. Shop now at a2ztradinguae.shop." />
//         <link rel="canonical" href="https://a2ztradinguae.shop" />
//       </Helmet>
//       <style>{CSS}</style>

//       {page === "flash" && <FlashSalePage flashSaleId={flashSaleId} onBack={closeFlash} />}

//       <main className="hp" style={page === "flash" ? { padding: 0 } : undefined}>
//         <CartToast />
//         {page === null && (
//           <>
//             {error && <p role="alert" style={{ background: "#fff1d1", padding: "12px 16px", borderRadius: 12 }}>{error}</p>}
//             <Hero />
//             <Categories categories={categories} loading={catLoading} />
//             <FlashSale onOpen={openFlash} />
//             <Popular products={products} categories={categories} loading={prodLoading} wishlist={wishlist} />
//             <JustForYou products={products} loading={prodLoading} wishlist={wishlist} />
//           </>
//         )}
//       </main>
//     </>
//   );
// }

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import FlashSalePage from "./FlashSalePage";
import { openLoginModal } from "../utils/authEvents";
import { addToCart, toggleWishlist, fetchWishlist } from "../utils/cartWishlist";
import { ChristmasBackdrop, christmasStyles } from "./ChristmasScene";

const API_BASEA = import.meta.env.VITE_API_URL;
const isLoggedIn = () => !!localStorage.getItem("userToken");
const aed = (n) => `AED ${Number(n || 0).toFixed(2)}`;

// ─── Christmas theme (set to false to turn it off) ────────────────────────────
const CHRISTMAS = true;

// ─── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 18, fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const PATH = {
  left: "M15 18l-6-6 6-6",
  right: "M9 18l6-6-6-6",
  plus: "M12 5v14M5 12h14",
  check: "M20 6L9 17l-5-5",
  heart: "M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21.2l7.8-7.7 1-1.1a5.500 5.500 0 0 0 0-7.800z",
  basket: "M5 10h14l-1.5 10h-11zM8 10l4-6 4 6M3 10h18",
};

// ─── Product helpers ──────────────────────────────────────────────────────────
const readProduct = (p) => {
  const price = Number(p.oldPrice || p.sellingPrice || 0);
  // Cut price is shown only when MRP is higher than the current price (buyingPrice is never shown to customers)
  const was = Number(p.price) > price ? Number(p.price) : 0;
  const stock = p.stockQuantity ?? 0;
  return {
    price,
    was,
    off: was ? Math.round((1 - price / was) * 100) : 0,
    stock,
    out: stock === 0,
    name: p.name || p.title || "Product",
    unit: p.unit || p.weight || "1 KG",
    image: p.image || p.thumbnail || p.images?.[0],
    category: typeof p.category === "object" ? p.category?.name || "" : "",
  };
};

const getCatId = (p) => (!p.category ? "" : typeof p.category === "object" ? p.category.id || "" : p.category);

// Wishlist is fetched once (not a separate request per card)
function useWishlist() {
  const [ids, setIds] = useState(() => new Set());

  useEffect(() => {
    const apply = (list) => setIds(new Set((list || []).map((p) => p.id || p)));
    if (isLoggedIn()) fetchWishlist().then((d) => apply(d.products)).catch(() => { });
    const onUpdate = (e) => apply(e.detail?.products);
    window.addEventListener("wishlist-updated", onUpdate);
    return () => window.removeEventListener("wishlist-updated", onUpdate);
  }, []);

  const toggle = async (id) => {
    if (!isLoggedIn()) { openLoginModal(); return; }
    const had = ids.has(id);
    try {
      await toggleWishlist(id, had);
      setIds((prev) => {
        const next = new Set(prev);
        had ? next.delete(id) : next.add(id);
        return next;
      });
    } catch {
      alert("Failed to update wishlist. Please try again.");
    }
  };

  return { ids, toggle };
}

// ─── Add to cart button ───────────────────────────────────────────────────────
const AddButton = ({ product }) => {
  const [state, setState] = useState("idle");
  const { out, name, image } = readProduct(product);

  const add = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn()) { openLoginModal(); return; }
    if (state === "busy") return;
    setState("busy");
    try {
      await addToCart(product.id);
      setState("done");
      window.dispatchEvent(new CustomEvent("cart:added", { detail: { name, image } }));
      setTimeout(() => setState("idle"), 1600);
    } catch {
      setState("idle");
      alert("Failed to add to cart. Please try again.");
    }
  };

  return (
    <button type="button" className={`hp-add ${state}`} onClick={add} disabled={out || state === "busy"}
      aria-label={out ? `${name} is out of stock` : `Add ${name} to cart`}>
      {state === "busy" ? <span className="hp-spin" /> : <Icon d={state === "done" ? PATH.check : PATH.plus} />}
    </button>
  );
};

const Picture = ({ src, alt }) => {
  const [broken, setBroken] = useState(false);
  if (!src || broken) return <span className="hp-noimg"><Icon d={PATH.basket} size={34} /></span>;
  return <img src={src} alt={alt} loading="lazy" onError={() => setBroken(true)} />;
};

// ─── Cart toast ───────────────────────────────────────────────────────────────
const CartToast = () => {
  const [toast, setToast] = useState(null);

  useEffect(() => {
    let timer;
    const handler = (e) => {
      setToast(e.detail || {});
      clearTimeout(timer);
      timer = setTimeout(() => setToast(null), 2600);
    };
    window.addEventListener("cart:added", handler);
    return () => { clearTimeout(timer); window.removeEventListener("cart:added", handler); };
  }, []);

  return (
    <div className={`hp-toast${toast ? " show" : ""}`} role="status">
      {toast && <><Icon d={PATH.check} /> <span><b>{toast.name}</b> added to cart</span></>}
    </div>
  );
};

// ─── Hero: full width slider + promo row ──────────────────────────────────────
const Hero = () => {
  const navigate = useNavigate();
  const [slides, setSlides] = useState([]);
  const [ads, setAds] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASEA}/api/banner/list`)
      .then((r) => r.json())
      .then((d) => { if (d.success) setSlides(d.data.filter((b) => b.status === "Active")); })
      .catch((err) => console.error("Banner fetch failed:", err))
      .finally(() => setLoading(false));
    fetch(`${API_BASEA}/api/ad/`)
      .then((r) => r.json())
      .then((d) => setAds((d.ads || []).filter((a) => a.isActive && a.image)))
      .catch(() => { });
  }, []);

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % slides.length), 5000);
    return () => clearTimeout(t);
  }, [index, slides.length]);

  const step = (n) => setIndex((i) => (i + n + slides.length) % slides.length);

  // Internal paths (/user/...) use the router; full URLs open in a new tab
  const openSlide = (s) => {
    if (!s.link) return;
    if (/^https?:\/\//i.test(s.link)) {
      window.open(s.link, "_blank", "noopener,noreferrer");
    } else {
      navigate(s.link);
    }
  };

  return (
    <section className="hp-hero">
      {loading ? <div className="hp-stage hp-skel" /> : slides.length > 0 && (
        <div className="hp-stage">
          {slides.map((s, i) => (
            <img
              key={s.id || i}
              src={s.bannerImage}
              alt={s.title || ""}
              className={i === index ? "on" : ""}
              onClick={() => openSlide(s)}
              style={{
                cursor: s.link ? "pointer" : "default",
                // Hidden slides are still stacked, so they must not capture clicks
                pointerEvents: i === index ? "auto" : "none",
              }}
            />
          ))}
          {slides.length > 1 && (
            <div className="hp-stage-ctrl">
              <button type="button" onClick={() => step(-1)} aria-label="Previous banner"><Icon d={PATH.left} size={16} /></button>
              <span>{index + 1} / {slides.length}</span>
              <button type="button" onClick={() => step(1)} aria-label="Next banner"><Icon d={PATH.right} size={16} /></button>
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
};

// ─── Categories: arch (mehraab) tiles ─────────────────────────────────────────
const ARCH_TINTS = ["#d5f0ee", "#ffe9b8", "#fadbe0", "#e1ecc8", "#dde6fb"];

const Categories = ({ categories, loading }) => {
  const navigate = useNavigate();
  const rail = useRef(null);
  const list = categories.filter((c) => c.isActive !== false);

  const open = (cat) => {
    const hasSubs = (cat.subCategories || []).some((s) => s.isActive !== false);
    navigate(hasSubs ? `/user/categories/${cat.id}` : `/user/product?categories=${cat.id}`);
  };
  const scroll = (dir) => rail.current?.scrollBy({ left: dir * rail.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section id="feature-categories" className="hp-section">
      <header className="hp-head">
        <h2 className={CHRISTMAS ? "xs-h" : undefined}>Walk the aisles</h2>
        <div className="hp-head-actions">
          <button type="button" className="hp-textlink" onClick={() => navigate("/user/categories")}>All categories</button>
          <button type="button" className="hp-round" onClick={() => scroll(-1)} aria-label="Scroll categories left"><Icon d={PATH.left} /></button>
          <button type="button" className="hp-round" onClick={() => scroll(1)} aria-label="Scroll categories right"><Icon d={PATH.right} /></button>
        </div>
      </header>

      <div className="hp-rail" ref={rail}>
        {loading
          ? Array.from({ length: 7 }).map((_, i) => <div key={i} className="hp-arch-item"><div className="hp-arch hp-skel" /></div>)
          : list.map((cat, i) => (
            <button type="button" key={cat.id || i} className="hp-arch-item" onClick={() => open(cat)}>
              <span className="hp-arch" style={{ background: ARCH_TINTS[i % ARCH_TINTS.length] }}>
                <Picture src={cat.thumbnail || cat.image} alt="" />
              </span>
              <span className="hp-arch-name">{cat.name}</span>
            </button>
          ))}
      </div>
    </section>
  );
};

// ─── Flash sale band (live countdown) ─────────────────────────────────────────
const timeLeft = (sale, now) => {
  if (!sale?.endDate) return null;
  const end = new Date(`${String(sale.endDate).slice(0, 10)}T${sale.endTime || "23:59"}`).getTime();
  const s = Math.floor((end - now) / 1000);
  if (!(s > 0)) return null;
  return [["Days", Math.floor(s / 86400)], ["Hours", Math.floor(s / 3600) % 24], ["Mins", Math.floor(s / 60) % 60], ["Secs", s % 60]];
};

const FlashSale = ({ onOpen }) => {
  const [sales, setSales] = useState([]);
  const [current, setCurrent] = useState(0);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const target = window.matchMedia("(max-width: 599px)").matches ? "mobile" : "web";
    fetch(`${API_BASEA}/api/flash/all?target=${target}`)
      .then((r) => r.json())
      .then((d) => setSales((d.sales || d.flashSales || d.data || []).filter((s) => s.isActive)))
      .catch(() => { });
  }, []);

  useEffect(() => {
    if (!sales.length) return;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [sales.length]);

  if (!sales.length) return null;
  const sale = sales[current];
  const clock = timeLeft(sale, now);
  const image = sale.thumbnail || sale.image;

  return (
    <section className="hp-section">
      <div className="hp-flash">
        <div className="hp-flash-copy">
          <h2 className={CHRISTMAS ? "xs-h xs-h--light" : undefined}>{sale.name || "Flash sale"}</h2>
          {sale.minDiscount ? <p>At least {sale.minDiscount}% off while the sale lasts.</p> : <p>Limited time prices.</p>}
          {clock && (
            <div className="hp-clock">
              {clock.map(([label, v]) => <span key={label}><b>{String(v).padStart(2, "0")}</b>{label}</span>)}
            </div>
          )}
          <button type="button" className="hp-btn" onClick={() => onOpen(sale.id)}>Shop the sale</button>
          {sales.length > 1 && (
            <div className="hp-flash-tabs">
              {sales.map((s, i) => (
                <button type="button" key={s.id || i} className={i === current ? "on" : ""} onClick={() => setCurrent(i)} aria-label={`Show ${s.name}`} />
              ))}
            </div>
          )}
        </div>
        {image && <div className="hp-flash-img" onClick={() => onOpen(sale.id)}><img src={image} alt={sale.name || "Flash sale"} /></div>}
      </div>
    </section>
  );
};

// ─── Popular products: aisle list + shelf ─────────────────────────────────────
const ProductTile = ({ product, wishlist }) => {
  const navigate = useNavigate();
  const { price, was, off, stock, out, name, unit, image, category } = readProduct(product);
  const wished = wishlist.ids.has(product.id);
  const go = () => product.slug && navigate(`/products/${product.slug}`);

  return (
    <article className={`hp-tile${out ? " out" : ""}`}>
      <div className="hp-tile-media">
        <button type="button" className="hp-tile-img" onClick={go} aria-label={`View ${name}`}><Picture src={image} alt={name} /></button>
        {off > 0 && <span className="hp-off">-{off}%</span>}
        <button type="button" className={`hp-heart${wished ? " on" : ""}`} onClick={() => wishlist.toggle(product.id)} aria-pressed={wished} aria-label={`Save ${name} to wishlist`}>
          <Icon d={PATH.heart} size={17} fill={wished ? "currentColor" : "none"} />
        </button>
        <AddButton product={product} />
      </div>
      <div className="hp-price"><b>{aed(price)}</b>{was > 0 && <s>{aed(was)}</s>}</div>
      <button type="button" className="hp-name" onClick={go}>{name}</button>
      <div className="hp-meta">
        <span>{unit}{category ? `, ${category}` : ""}</span>
        {out ? <em>Out of stock</em> : stock <= 10 ? <em>Only {stock} left</em> : null}
      </div>
    </article>
  );
};

const Popular = ({ products, categories, loading, wishlist }) => {
  const navigate = useNavigate();
  const [active, setActive] = useState("all");
  const cats = categories.filter((c) => c.isActive);

  let shown;
  if (active === "all") {
    const mixed = cats.flatMap((c) => products.filter((p) => getCatId(p) === c.id).slice(0, 2));
    shown = (mixed.length ? mixed : products).slice(0, 8);
  } else {
    shown = products.filter((p) => getCatId(p) === active).slice(0, 8);
  }

  return (
    <section id="popular-product" className="hp-section">
      <header className="hp-head">
        <h2 className={CHRISTMAS ? "xs-h" : undefined}>Most popular</h2>
        <button type="button" className="hp-textlink" onClick={() => navigate("/user/product")}>View all products</button>
      </header>

      <div className="hp-aisle">
        <nav className="hp-aisle-list" aria-label="Filter by category">
          {[{ id: "all", name: "Everything" }, ...cats].map((c) => (
            <button type="button" key={c.id} className={active === c.id ? "on" : ""} aria-pressed={active === c.id} onClick={() => setActive(c.id)}>{c.name}</button>
          ))}
        </nav>

        <div className="hp-grid">
          {loading
            ? Array.from({ length: 8 }).map((_, i) => <div key={i} className="hp-skel hp-tile-skel" />)
            : shown.length
              ? shown.map((p, i) => <ProductTile key={p.id || i} product={p} wishlist={wishlist} />)
              : <p className="hp-empty">Nothing in this aisle yet. Pick another category.</p>}
        </div>
      </div>
    </section>
  );
};

// ─── Just for you: compact list ───────────────────────────────────────────────
const JustForYou = ({ products, loading, wishlist }) => {
  const navigate = useNavigate();
  const [count, setCount] = useState(12);

  return (
    <section className="hp-section">
      <header className="hp-head">
        <h2 className={CHRISTMAS ? "xs-h" : undefined}>Picked for your basket</h2>
      </header>

      <div className="hp-list">
        {loading
          ? Array.from({ length: 6 }).map((_, i) => <div key={i} className="hp-skel hp-row-skel" />)
          : products.slice(0, count).map((p, i) => {
            const { price, was, name, unit, image, out } = readProduct(p);
            const wished = wishlist.ids.has(p.id);
            const go = () => p.slug && navigate(`/products/${p.slug}`);
            return (
              <article key={p.id || i} className={`hp-row${out ? " out" : ""}`}>
                <button type="button" className="hp-row-img" onClick={go} aria-label={`View ${name}`}><Picture src={image} alt={name} /></button>
                <div className="hp-row-body">
                  <button type="button" className="hp-name" onClick={go}>{name}</button>
                  <div className="hp-meta"><span>{unit}</span>{out && <em>Out of stock</em>}</div>
                  <div className="hp-price"><b>{aed(price)}</b>{was > 0 && <s>{aed(was)}</s>}</div>
                </div>
                <button type="button" className={`hp-heart${wished ? " on" : ""}`} onClick={() => wishlist.toggle(p.id)} aria-pressed={wished} aria-label={`Save ${name} to wishlist`}>
                  <Icon d={PATH.heart} size={17} fill={wished ? "currentColor" : "none"} />
                </button>
                <AddButton product={p} />
              </article>
            );
          })}
      </div>

      {!loading && count < products.length && (
        <button type="button" className="hp-btn hp-btn-line" onClick={() => setCount((c) => c + 12)}>Load more products</button>
      )}
    </section>
  );
};

// ─── Styles ───────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,600;12..96,800&family=Figtree:wght@400;500;600;700&display=swap');

.hp { --ink:#0b2a33; --teal:#0aa5bb; --teal-d:#067485; --saffron:#ffb41f; --rose:#c42a4f; --mist:#eef6f6; --mute:#5d737a;
  position:relative; max-width:1352px; margin:0 auto; padding:12px 16px 56px; color:var(--ink); font-family:'Figtree',system-ui,sans-serif; }
.hp *, .hp *::before, .hp *::after { box-sizing:border-box; }
.hp h2, .hp-price b, .hp-clock b { font-family:'Bricolage Grotesque','Figtree',sans-serif; }
.hp button { font:inherit; color:inherit; cursor:pointer; border:0; background:none; padding:0; }
.hp button:disabled { cursor:not-allowed; }
.hp button:focus-visible { outline:3px solid var(--saffron); outline-offset:2px; }
.hp-section { margin-top:64px; scroll-margin-top:140px; }
.hp-head { display:flex; align-items:flex-end; justify-content:space-between; gap:12px; margin-bottom:22px; }
.hp-head h2 { margin:0; font-size:clamp(28px,4vw,46px); line-height:1; font-weight:800; letter-spacing:-.025em; }
.hp-head-actions { display:flex; align-items:center; gap:8px; }
.hp .hp-textlink { font-weight:700; font-size:14px; color:var(--teal-d); text-decoration:underline; text-underline-offset:4px; margin-right:6px; white-space:nowrap; }
.hp .hp-round { width:40px; height:40px; border-radius:50%; background:var(--mist); display:flex; align-items:center; justify-content:center; transition:background .2s, color .2s, transform .2s; }
.hp .hp-round:hover { background:var(--ink); color:#fff; transform:scale(1.08); }
.hp .hp-btn { background:var(--ink); color:#fff; font-weight:700; padding:13px 28px; border-radius:999px; position:relative; overflow:hidden; transition:background .2s, transform .2s; }
.hp .hp-btn:hover { background:var(--teal-d); transform:translateY(-2px); }
.hp .hp-btn-line { display:block; margin:28px auto 0; background:#fff; color:var(--ink); box-shadow:inset 0 0 0 2px var(--ink); }
.hp .hp-btn-line:hover { color:#fff; background:var(--ink); }
.hp-skel { background:var(--mist); animation:hp-pulse 1.3s ease-in-out infinite; }
@keyframes hp-pulse { 50% { opacity:.5; } }

/* Hero */
.hp-stage { position:relative; width:100%; aspect-ratio:43/19; border-radius:28px; overflow:hidden; background:var(--mist); }
.hp-stage > img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; opacity:0; transform:scale(1.04); transition:opacity .8s ease, transform 6s ease; }
.hp-stage > img.on { opacity:1; transform:scale(1); }
.hp-stage-ctrl { position:absolute; right:16px; bottom:16px; display:flex; align-items:center; gap:4px; background:#fff; border-radius:999px; padding:4px; font-size:13px; font-weight:700; box-shadow:0 6px 18px rgba(0,0,0,.12); }
.hp .hp-stage-ctrl button { width:32px; height:32px; border-radius:50%; display:flex; align-items:center; justify-content:center; transition:background .2s; }
.hp .hp-stage-ctrl button:hover { background:var(--mist); }
.hp-promos { display:grid; grid-template-columns:43fr 81.7fr 81.7fr; gap:14px; margin-top:14px; }
.hp-promos figure { position:relative; margin:0; border-radius:20px; overflow:hidden; background:var(--mist); }
.hp-promos figure:first-child { aspect-ratio:43/38; }
.hp-promos img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:transform .5s ease; }
.hp-promos figure:hover img { transform:scale(1.05); }

/* Arch categories */
.hp-rail { display:flex; gap:18px; overflow-x:auto; scroll-snap-type:x mandatory; scrollbar-width:none; padding:4px 2px; }
.hp-rail::-webkit-scrollbar, .hp-aisle-list::-webkit-scrollbar { display:none; }
.hp .hp-arch-item { flex:0 0 156px; scroll-snap-align:start; display:flex; flex-direction:column; align-items:center; gap:12px; }
.hp-arch { display:flex; align-items:flex-end; justify-content:center; width:100%; height:204px; border-radius:999px 999px 14px 14px; overflow:hidden; padding:46px 14px 14px; transition:padding .25s, box-shadow .3s, transform .4s; }
.hp-arch img { width:100%; height:100%; object-fit:contain; object-position:bottom; mix-blend-mode:multiply; }
.hp-arch-item:hover .hp-arch { padding:34px 8px 10px; }
.hp-arch-name { font-weight:700; font-size:15px; text-align:center; line-height:1.25; }
.hp-noimg { display:flex; width:100%; height:100%; align-items:center; justify-content:center; color:var(--teal-d); opacity:.55; }

/* Flash sale */
.hp-flash { display:grid; grid-template-columns:1fr 1fr; background:var(--saffron); border-radius:28px; overflow:hidden; min-height:340px; }
.hp-flash-copy { padding:44px clamp(22px,5vw,60px); display:flex; flex-direction:column; align-items:flex-start; justify-content:center; gap:18px; }
.hp-flash-copy h2 { margin:0; font-size:clamp(34px,5vw,62px); line-height:.98; letter-spacing:-.03em; font-weight:800; overflow-wrap:anywhere; }
.hp-flash-copy p { margin:0; font-weight:600; }
.hp-clock { display:flex; gap:8px; }
.hp-clock span { width:68px; padding:10px 0 8px; background:#fff; border-radius:14px; text-align:center; font-size:12px; font-weight:600; color:var(--mute); }
.hp-clock b { display:block; font-size:28px; color:var(--ink); font-variant-numeric:tabular-nums; line-height:1.1; }
.hp-flash-img { position:relative; cursor:pointer; min-height:260px; }
.hp-flash-img img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; transition:transform .6s ease; }
.hp-flash-img:hover img { transform:scale(1.04); }
.hp-flash-tabs { display:flex; gap:6px; }
.hp .hp-flash-tabs button { width:26px; height:6px; border-radius:6px; background:rgba(11,42,51,.25); transition:background .2s, width .3s; }
.hp .hp-flash-tabs button.on { background:var(--ink); width:40px; }

/* Popular */
.hp-aisle { display:grid; grid-template-columns:200px minmax(0,1fr); gap:28px; align-items:start; }
.hp-aisle-list { position:sticky; top:140px; display:flex; flex-direction:column; gap:2px; max-height:calc(100vh - 160px); overflow:auto; }
.hp .hp-aisle-list button { text-align:left; padding:11px 16px; border-radius:12px; font-weight:600; font-size:15px; transition:background .2s, color .2s; }
.hp .hp-aisle-list button:hover { background:var(--mist); }
.hp .hp-aisle-list button.on { background:var(--ink); color:#fff; }
.hp-grid { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:30px 16px; }
.hp-tile { min-width:0; }
.hp-tile-media { position:relative; aspect-ratio:1; background:var(--mist); border-radius:20px; margin-bottom:12px; }
.hp .hp-tile-img { display:block; width:100%; height:100%; border-radius:20px; overflow:hidden; }
.hp-tile-img img { width:100%; height:100%; object-fit:cover; transition:transform .4s ease; }
.hp-tile-img:hover img { transform:scale(1.06); }
.hp-tile.out img, .hp-row.out img { filter:grayscale(1); opacity:.5; }
.hp-off { position:absolute; left:0; top:14px; background:var(--rose); color:#fff; font-weight:700; font-size:12px; padding:4px 10px; border-radius:0 999px 999px 0; }
.hp .hp-heart { width:34px; height:34px; flex:none; border-radius:50%; background:#fff; display:flex; align-items:center; justify-content:center; transition:transform .2s; }
.hp .hp-heart:hover { transform:scale(1.12); }
.hp .hp-heart.on { color:var(--rose); }
.hp-tile-media .hp-heart { position:absolute; right:10px; top:10px; }
.hp .hp-add { width:42px; height:42px; flex:none; border-radius:50%; background:var(--ink); color:#fff; display:flex; align-items:center; justify-content:center; transition:background .2s, transform .2s; }
.hp .hp-add:hover:not(:disabled) { background:var(--teal-d); transform:scale(1.08); }
.hp .hp-add.done { background:var(--teal); }
.hp .hp-add:disabled { opacity:.35; }
.hp-tile-media .hp-add { position:absolute; right:10px; bottom:10px; box-shadow:0 0 0 4px #fff; }
.hp-spin { width:16px; height:16px; border:2px solid rgba(255,255,255,.4); border-top-color:#fff; border-radius:50%; animation:hp-spin .7s linear infinite; }
@keyframes hp-spin { to { transform:rotate(360deg); } }
.hp-price { display:flex; flex-wrap:wrap; align-items:baseline; gap:2px 8px; }
.hp-price b { font-size:20px; font-weight:800; }
.hp-price s { font-size:13px; color:var(--mute); }
.hp .hp-name { display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; text-align:left; font-weight:600; font-size:15px; line-height:1.3; margin:2px 0; }
.hp-meta { display:flex; flex-wrap:wrap; gap:2px 10px; font-size:13px; color:var(--mute); }
.hp-meta em { font-style:normal; font-weight:700; color:var(--rose); }
.hp-tile-skel { aspect-ratio:3/4; border-radius:20px; }
.hp-empty { grid-column:1/-1; color:var(--mute); padding:40px 0; }

/* Just for you */
.hp-list { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:12px; }
.hp-row { display:flex; align-items:center; gap:12px; padding:10px 12px 10px 10px; background:var(--mist); border-radius:20px; min-width:0; }
.hp .hp-row-img { width:88px; height:88px; flex:none; border-radius:14px; overflow:hidden; background:#fff; }
.hp-row-img img { width:100%; height:100%; object-fit:cover; transition:transform .4s ease; }
.hp-row-img:hover img { transform:scale(1.06); }
.hp-row-body { flex:1; min-width:0; }
.hp .hp-row-body .hp-name { -webkit-line-clamp:1; }
.hp-row .hp-price b { font-size:17px; }
.hp-row-skel { height:108px; border-radius:20px; }

.hp-toast { position:fixed; left:50%; bottom:20px; z-index:60; display:flex; gap:10px; align-items:center; max-width:calc(100vw - 24px); padding:13px 20px; border-radius:999px; background:#0b2a33; color:#fff; font:500 14px 'Figtree',sans-serif; transform:translate(-50%,200%); visibility:hidden; transition:transform .3s, visibility .3s; }
.hp-toast.show { transform:translate(-50%,0); visibility:visible; }

@media (max-width:1100px) {
  .hp-grid { grid-template-columns:repeat(3,minmax(0,1fr)); }
  .hp-list { grid-template-columns:repeat(2,minmax(0,1fr)); }
}
@media (max-width:860px) {
  .hp-aisle { grid-template-columns:minmax(0,1fr); gap:18px; }
  .hp-aisle-list { position:static; flex-direction:row; overflow-x:auto; scrollbar-width:none; }
  .hp .hp-aisle-list button { flex:none; padding:8px 16px; border-radius:999px; background:var(--mist); font-size:14px; }
  .hp .hp-aisle-list button.on { background:var(--ink); }
  .hp-flash { grid-template-columns:1fr; }
  .hp-flash-img { height:200px; min-height:0; order:-1; }
}
@media (max-width:600px) {
  .hp { padding:10px 12px 40px; }
  .hp-section { margin-top:44px; }
  .hp-head { align-items:center; }
  .hp-stage { border-radius:16px; }
  .hp-stage-ctrl { right:8px; bottom:8px; transform:scale(.8); transform-origin:bottom right; }
  .hp-promos { display:flex; overflow-x:auto; scroll-snap-type:x mandatory; gap:10px; scrollbar-width:none; margin-top:10px; }
  .hp-promos figure, .hp-promos figure:first-child, .hp-promos figure:not(:first-child) { flex:none; height:150px; align-self:auto; scroll-snap-align:start; border-radius:14px; }
  .hp-promos figure:first-child { aspect-ratio:43/38; }
  .hp-promos figure:not(:first-child) { aspect-ratio:43/20; }
  .hp-head .hp-round { display:none; }
  .hp .hp-arch-item { flex-basis:104px; }
  .hp-arch { height:136px; padding:30px 10px 10px; }
  .hp-arch-name { font-size:13px; }
  .hp-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:22px 10px; }
  .hp-list { grid-template-columns:minmax(0,1fr); }
  .hp-price b { font-size:17px; }
  .hp-clock { gap:6px; }
  .hp-clock span { width:60px; }
  .hp-flash-copy { padding:28px 20px; gap:14px; }
  .hp .hp-row-img { width:72px; height:72px; }
  .hp .hp-btn { padding:12px 22px; }
}
@media (prefers-reduced-motion:reduce) { .hp *, .hp-toast { animation:none !important; transition:none !important; } }
`;

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [catLoading, setCatLoading] = useState(true);
  const [prodLoading, setProdLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(null);
  const [flashSaleId, setFlashSaleId] = useState(null);
  const wishlist = useWishlist();

  useEffect(() => {
    if (window.location.hash === "#feature-categories") {
      const timer = setTimeout(() => {
        document.getElementById("feature-categories")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    fetch(`${API_BASEA}/api/Category/all`)
      .then((r) => r.json())
      .then((d) => setCategories(Array.isArray(d) ? d : d.categories || d.data || []))
      .catch(() => setError("Could not load categories. Refresh the page to try again."))
      .finally(() => setCatLoading(false));

    const fetchAllProducts = async () => {
      try {
        let all = [], p = 1, totalPages = 1;
        do {
          const res = await fetch(`${API_BASEA}/api/Products/allFree?page=${p}&limit=100`);
          const data = await res.json();
          all = all.concat(Array.isArray(data) ? data : data.products || data.data || []);
          totalPages = data.totalPages || 1;
          p++;
        } while (p <= totalPages);
        setProducts(all);
      } catch (err) {
        console.error(err);
        setError("Could not load products. Refresh the page to try again.");
      } finally {
        setProdLoading(false);
      }
    };
    fetchAllProducts();
  }, []);

  const openFlash = (id) => {
    setFlashSaleId(id);
    setPage("flash");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const closeFlash = () => {
    setPage(null);
    setFlashSaleId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <>
      <Helmet>
        <title>A2Z Trading LLC — Fresh Groceries Delivered to Your Door</title>
        <meta name="description" content="Order fresh fruits, vegetables, dairy, and daily essentials online at A2Z Trading LLC. Fast delivery, best prices, and 100% freshness guaranteed. Shop now at a2ztradinguae.shop." />
        <link rel="canonical" href="https://a2ztradinguae.shop" />
      </Helmet>
      <style>{CSS}{CHRISTMAS && christmasStyles}</style>

      {page === "flash" && <FlashSalePage flashSaleId={flashSaleId} onBack={closeFlash} />}

      {CHRISTMAS && page === null && <ChristmasBackdrop />}

      <main
        className={`hp${CHRISTMAS ? " xmas-on" : ""}`}
        style={page === "flash" ? { padding: 0 } : undefined}
      >
        <CartToast />
        {page === null && (
          <>
            {error && <p role="alert" style={{ background: "#fff1d1", padding: "12px 16px", borderRadius: 12 }}>{error}</p>}
            <Hero />
            <Categories categories={categories} loading={catLoading} />
            <FlashSale onOpen={openFlash} />
            <Popular products={products} categories={categories} loading={prodLoading} wishlist={wishlist} />
            <JustForYou products={products} loading={prodLoading} wishlist={wishlist} />
          </>
        )}
      </main>
    </>
  );
}