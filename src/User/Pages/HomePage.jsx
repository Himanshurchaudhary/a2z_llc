import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import FlashSalePage from "./FlashSalePage";
import Hero from "../Components/HeroBanner";
import { openLoginModal } from "../utils/authEvents";
import { addToCart, toggleWishlist, fetchWishlist } from "../utils/cartWishlist";

const API_BASEA = import.meta.env.VITE_API_URL;
const isLoggedIn = () => !!localStorage.getItem("userToken");
const aed = (n) => `AED ${Number(n || 0).toFixed(2)}`;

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

// Product helpers (buyingPrice customers ko kabhi nahi dikhta)
const readProduct = (p) => {
  const price = Number(p.oldPrice || p.sellingPrice || 0);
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

function useWishlist() {
  const [ids, setIds] = useState(() => new Set());

  useEffect(() => {
    const apply = (list) => setIds(new Set((list || []).map((p) => p.id || p)));
    if (isLoggedIn()) fetchWishlist().then((d) => apply(d.products)).catch(() => {});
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
        <h2>Walk the aisles</h2>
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
      .catch(() => {});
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
          <h2>{sale.name || "Flash sale"}</h2>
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
        <h2>Most popular</h2>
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

const JustForYou = ({ products, loading, wishlist }) => {
  const navigate = useNavigate();
  const [count, setCount] = useState(12);

  return (
    <section className="hp-section">
      <header className="hp-head"><h2>Picked for your basket</h2></header>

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

// ─── Styles ───
// YAHAN apni purani HomePage.jsx ka poora "const CSS = `...`;" block paste karein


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
      <style>{CSS}</style>

      {page === "flash" && <FlashSalePage flashSaleId={flashSaleId} onBack={closeFlash} />}

      <main className="hp" style={page === "flash" ? { padding: 0 } : undefined}>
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