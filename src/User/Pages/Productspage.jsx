// src/Pages/ProductsPage.jsx
import { useState, useEffect, useMemo } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import {
  Search,
  SlidersHorizontal,
  LayoutGrid,
  List,
  Heart,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  X,
  Star,
  ArrowUpDown,
} from "lucide-react";
import { openLoginModal } from "../utils/authEvents";
import { addToCart, toggleWishlist, fetchWishlist } from "../utils/cartWishlist";

const API_BASE = import.meta.env.VITE_API_URL;
const MAX_PRICE = 1000;

const SORT_OPTIONS = [
  { value: "default", label: "Recommended" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating", label: "Top Rated" },
  { value: "discount", label: "Biggest Discount" },
  { value: "name-asc", label: "Name: A to Z" },
  { value: "name-desc", label: "Name: Z to A" },
];

const RATING_OPTIONS = [
  { value: null, label: "Any rating" },
  { value: 4, label: "4 stars & up" },
  { value: 3, label: "3 stars & up" },
  { value: 2, label: "2 stars & up" },
];

const DISCOUNT_OPTIONS = [
  { value: null, label: "Any discount" },
  { value: 10, label: "10% or more" },
  { value: 25, label: "25% or more" },
  { value: 50, label: "50% or more" },
  { value: 70, label: "70% or more" },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────
const isLoggedIn = () => !!localStorage.getItem("userToken");

const subsOf = (cat) => (cat && Array.isArray(cat.subCategories) ? cat.subCategories : []);

const catIdOf = (p) => String(p.category_id || p.category?.id || "");

const getDisplayPrices = (p) => ({
  price: Number(p.oldPrice || p.sellingPrice || 0),
  original: Number(p.price || p.buyingPrice || 0),
});

const getDiscount = (original, price) =>
  original > price && original > 0 ? Math.round((1 - price / original) * 100) : 0;

// Stable pseudo review count so it does not change on each render
const seedReviews = (id) => {
  let h = 0;
  for (const ch of String(id ?? "0")) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return (Math.abs(h) % 115) + 5;
};

// ─── Small UI pieces ──────────────────────────────────────────────────────────
const Stars = ({ rating = 4, size = 12 }) => (
  <span className="pp-stars" aria-label={`${rating} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} size={size} className={i <= Math.round(rating) ? "on" : ""} />
    ))}
  </span>
);

const CheckField = ({ label, count, checked, onChange }) => (
  <label className="pp-check">
    <input type="checkbox" checked={checked} onChange={onChange} />
    <span className="pp-check-label">{label}</span>
    {count != null && <em>{count}</em>}
  </label>
);

const SkeletonCard = () => (
  <div className="pp-skel" aria-hidden="true">
    <div className="pp-skel-img" />
    <div className="pp-skel-lines">
      <i style={{ width: "40%" }} />
      <i style={{ width: "85%", height: 14 }} />
      <i style={{ width: "55%" }} />
      <i style={{ width: "100%", height: 38 }} />
    </div>
  </div>
);

// ─── Product Card ─────────────────────────────────────────────────────────────
const ProductCard = ({ product, view }) => {
  const navigate = useNavigate();
  const [wished, setWished] = useState(false);
  const [added, setAdded] = useState(false);
  const [busy, setBusy] = useState(false);

  const { price, original } = getDisplayPrices(product);
  const name = product.name || product.title || "Product";
  const unit = product.unit || product.weight || "";
  const image = product.image || product.thumbnail || product.images?.[0];
  const catName =
    typeof product.category === "object" ? product.category?.name : product.category || "";
  const rating = product.rating || 4;
  const reviews = product.reviews || seedReviews(product.id);
  const discount = getDiscount(original, price);
  const stock = product.stockQuantity ?? 0;
  const inStock = stock > 0;
  const lowStock = inStock && stock <= 10;

  useEffect(() => {
    if (!isLoggedIn()) return;
    fetchWishlist()
      .then((data) => {
        const ids = (data.products || []).map((p) => p.id || p);
        setWished(ids.includes(product.id));
      })
      .catch(() => {});
  }, [product.id]);

  const openProduct = () => product.slug && navigate(`/products/${product.slug}`);

  const handleAddToCart = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn()) {
      openLoginModal();
      return;
    }
    if (busy) return;
    setBusy(true);
    try {
      await addToCart(product.id);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
      window.dispatchEvent(
        new CustomEvent("cart:added", { detail: { name, image: image || null } })
      );
    } catch {
      alert("Failed to add to cart.");
    } finally {
      setBusy(false);
    }
  };

  const handleWishlist = async (e) => {
    e.stopPropagation();
    if (!isLoggedIn()) {
      openLoginModal();
      return;
    }
    try {
      await toggleWishlist(product.id, wished);
      setWished(!wished);
    } catch {
      alert("Failed to update wishlist.");
    }
  };

  const stockClass = !inStock ? "out" : lowStock ? "low" : "";
  const stockText = !inStock ? "Out of stock" : lowStock ? `Only ${stock} left` : "In stock";

  return (
    <article className="pp-card" onClick={openProduct}>
      <div className="pp-media">
        {image ? (
          <img src={image} alt={name} loading="lazy" />
        ) : (
          <div className="pp-ph">No image</div>
        )}

        {discount > 0 && <span className="pp-badge">-{discount}%</span>}

        {!inStock && <div className="pp-oos">Out of stock</div>}

        <button
          type="button"
          className={`pp-wish ${wished ? "on" : ""}`}
          onClick={handleWishlist}
          aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        >
          <Heart size={16} fill={wished ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="pp-body">
        {catName && <span className="pp-cat">{catName}</span>}
        <h3 className="pp-name">{name}</h3>

        <div className="pp-meta">
          <Stars rating={rating} />
          <span>({reviews})</span>
          {unit && <span>· {unit}</span>}
        </div>

        <span className={`pp-stock ${stockClass}`}>{stockText}</span>

        <div className="pp-price">
          <span className="pp-now">AED {price.toFixed(2)}</span>
          {original > price && <span className="pp-was">AED {original.toFixed(2)}</span>}
        </div>

        <button
          type="button"
          className={`pp-add ${added ? "done" : ""}`}
          onClick={handleAddToCart}
          disabled={!inStock || busy}
        >
          <ShoppingCart size={15} />
          {added ? "Added" : busy ? "Adding..." : "Add to cart"}
        </button>
      </div>
    </article>
  );
};

// ─── Filter Panel (desktop sidebar + mobile sheet) ────────────────────────────
const FilterPanel = ({
  mobile,
  parents,
  countFor,
  selectedCats,
  toggleCat,
  priceMax,
  maxPrice,
  setMaxPrice,
  minRating,
  setMinRating,
  minDiscount,
  setMinDiscount,
  inStockOnly,
  setInStockOnly,
  onSaleOnly,
  setOnSaleOnly,
  activeCount,
  resetAll,
  resetPage,
  onClose,
  resultCount,
  catLoading,
}) => {
  const shownMax = Math.min(maxPrice, priceMax);

  return (
    <div className="pp-filters">
      <div className="pp-filters-head">
        <strong>Filters</strong>
        <div className="pp-filters-actions">
          {activeCount > 0 && (
            <button type="button" className="pp-link" onClick={resetAll}>
              Reset all
            </button>
          )}
          {mobile && (
            <button type="button" className="pp-icon-btn" onClick={onClose} aria-label="Close filters">
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      <details className="pp-group" open>
        <summary>Categories</summary>
        <div className="pp-group-body">
          {catLoading ? (
            <p className="pp-muted">Loading categories...</p>
          ) : parents.length === 0 ? (
            <p className="pp-muted">No categories found.</p>
          ) : (
            parents.map((parent) => {
              const subs = subsOf(parent).filter((s) => s.isActive !== false);
              return (
                <div key={parent.id} className="pp-cat-block">
                  {subs.length === 0 ? (
                    <CheckField
                      label={parent.name}
                      count={countFor(parent)}
                      checked={selectedCats.includes(String(parent.id))}
                      onChange={() => toggleCat(parent.id)}
                    />
                  ) : (
                    <>
                      <p className="pp-cat-title">
                        {parent.name}
                        <em>{countFor(parent)}</em>
                      </p>
                      <div className="pp-subs-list">
                        {subs.map((sub) => (
                          <CheckField
                            key={sub.id}
                            label={sub.name}
                            count={countFor(sub)}
                            checked={selectedCats.includes(String(sub.id))}
                            onChange={() => toggleCat(sub.id)}
                          />
                        ))}
                      </div>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </details>

      <details className="pp-group" open>
        <summary>Price</summary>
        <div className="pp-group-body">
          <input
            type="range"
            className="pp-range"
            min={0}
            max={priceMax}
            step={1}
            value={shownMax}
            onChange={(e) => {
              setMaxPrice(Number(e.target.value));
              resetPage();
            }}
            aria-label="Maximum price"
          />
          <div className="pp-range-labels">
            <span>AED 0</span>
            <span>Up to AED {shownMax}</span>
          </div>
        </div>
      </details>

      <details className="pp-group" open>
        <summary>Customer rating</summary>
        <div className="pp-group-body pp-radios">
          {RATING_OPTIONS.map((opt) => (
            <label key={String(opt.value)} className="pp-radio">
              <input
                type="radio"
                name="rating"
                checked={minRating === opt.value}
                onChange={() => {
                  setMinRating(opt.value);
                  resetPage();
                }}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </details>

      <details className="pp-group">
        <summary>Discount</summary>
        <div className="pp-group-body pp-radios">
          {DISCOUNT_OPTIONS.map((opt) => (
            <label key={String(opt.value)} className="pp-radio">
              <input
                type="radio"
                name="discount"
                checked={minDiscount === opt.value}
                onChange={() => {
                  setMinDiscount(opt.value);
                  resetPage();
                }}
              />
              <span>{opt.label}</span>
            </label>
          ))}
        </div>
      </details>

      <details className="pp-group">
        <summary>Availability</summary>
        <div className="pp-group-body">
          <CheckField
            label="In stock only"
            checked={inStockOnly}
            onChange={() => {
              setInStockOnly((v) => !v);
              resetPage();
            }}
          />
          <CheckField
            label="On sale"
            checked={onSaleOnly}
            onChange={() => {
              setOnSaleOnly((v) => !v);
              resetPage();
            }}
          />
        </div>
      </details>

      {mobile && (
        <button type="button" className="pp-apply" onClick={onClose}>
          Show {resultCount} products
        </button>
      )}
    </div>
  );
};

// ─── Pagination ───────────────────────────────────────────────────────────────
const Pagination = ({ current, total, onChange, isMobile }) => {
  const pages = [];
  const delta = isMobile ? 1 : 2;
  for (let i = Math.max(1, current - delta); i <= Math.min(total, current + delta); i++) {
    pages.push(i);
  }

  return (
    <nav className="pp-pager" aria-label="Pagination">
      <button
        type="button"
        className="pp-pg"
        onClick={() => onChange(Math.max(1, current - 1))}
        disabled={current === 1}
        aria-label="Previous page"
      >
        <ChevronLeft size={16} />
      </button>

      {current > 3 && (
        <>
          <button type="button" className="pp-pg" onClick={() => onChange(1)}>1</button>
          {current > 4 && <span className="pp-gap">…</span>}
        </>
      )}

      {pages.map((n) => (
        <button
          key={n}
          type="button"
          className={`pp-pg ${n === current ? "on" : ""}`}
          onClick={() => onChange(n)}
          aria-current={n === current ? "page" : undefined}
        >
          {n}
        </button>
      ))}

      {current < total - 2 && (
        <>
          {current < total - 3 && <span className="pp-gap">…</span>}
          <button type="button" className="pp-pg" onClick={() => onChange(total)}>{total}</button>
        </>
      )}

      <button
        type="button"
        className="pp-pg"
        onClick={() => onChange(Math.min(total, current + 1))}
        disabled={current === total}
        aria-label="Next page"
      >
        <ChevronRight size={16} />
      </button>
    </nav>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [isMobile, setIsMobile] = useState(
    () => typeof window !== "undefined" && window.innerWidth < 768
  );
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const [allProducts, setAllProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [catLoading, setCatLoading] = useState(true);

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [selectedCats, setSelectedCats] = useState(() => {
    const c = searchParams.get("categories");
    return c ? c.split(",") : [];
  });
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [minRating, setMinRating] = useState(null);
  const [minDiscount, setMinDiscount] = useState(null);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [sortBy, setSortBy] = useState("default");

  const [view, setView] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const PER_PAGE = view === "grid" ? 20 : 15;
  const searchQuery = searchParams.get("search") || "";

  // Keep local state in sync with the URL
  useEffect(() => {
    setSearchInput(searchParams.get("search") || "");
    const c = searchParams.get("categories");
    setSelectedCats(c ? c.split(",") : []);
    setCurrentPage(1);
  }, [searchParams]);

  // Fetch all products (paginated API)
  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      try {
        let all = [];
        let page = 1;
        let totalPages = 1;
        do {
          const res = await fetch(`${API_BASE}/api/Products/allFree?page=${page}&limit=100`);
          const data = await res.json();
          const batch = Array.isArray(data) ? data : data.products || data.data || [];
          all = [...all, ...batch];
          totalPages = data.totalPages || 1;
          page++;
        } while (page <= totalPages);
        setAllProducts(all);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Fetch nested categories
  useEffect(() => {
    fetch(`${API_BASE}/api/Category/all`)
      .then((r) => r.json())
      .then((data) => {
        const cats = Array.isArray(data) ? data : data.categories || data.data || [];
        setCategories(cats.filter((c) => c.isActive !== false));
      })
      .catch(() => {})
      .finally(() => setCatLoading(false));
  }, []);

  const parents = useMemo(() => categories.filter((c) => !c.parent_id), [categories]);

  const allCatIds = useMemo(() => categories.flatMap((p) => [p, ...subsOf(p)]), [categories]);

  const catCounts = useMemo(() => {
    const map = {};
    allProducts.forEach((p) => {
      const id = catIdOf(p);
      if (id) map[id] = (map[id] || 0) + 1;
    });
    return map;
  }, [allProducts]);

  // Parent count includes its sub-categories
  const countFor = (cat) =>
    (catCounts[cat.id] || 0) + subsOf(cat).reduce((sum, sub) => sum + (catCounts[sub.id] || 0), 0);

  const priceMax = useMemo(
    () =>
      allProducts.length
        ? Math.min(
            MAX_PRICE,
            Math.ceil(Math.max(...allProducts.map((p) => Number(p.price || p.buyingPrice || 0))))
          )
        : MAX_PRICE,
    [allProducts]
  );

  // IDs selected, including sub-categories of selected parents
  const expandedIds = useMemo(() => {
    const set = new Set();
    selectedCats.forEach((id) => {
      set.add(id);
      const parent = categories.find((c) => String(c.id) === id);
      subsOf(parent).forEach((s) => set.add(String(s.id)));
    });
    return set;
  }, [selectedCats, categories]);

  const searchActive = !!searchQuery;
  const isDefaultView =
    !searchActive &&
    selectedCats.length === 0 &&
    maxPrice >= priceMax &&
    minRating === null &&
    minDiscount === null &&
    !inStockOnly &&
    !onSaleOnly &&
    sortBy === "default";

  const defaultGroups = useMemo(() => {
    if (loading || !isDefaultView) return [];
    return parents
      .map((cat) => {
        const ids = new Set([String(cat.id), ...subsOf(cat).map((s) => String(s.id))]);
        const items = allProducts.filter((p) => ids.has(catIdOf(p)));
        return { cat, products: items.slice(0, 4), totalCount: items.length };
      })
      .filter((g) => g.totalCount > 0);
  }, [loading, isDefaultView, parents, allProducts]);

  const filtered = allProducts.filter((p) => {
    const sellingPrice = Number(p.sellingPrice || 0);
    const buyingPrice = Number(p.buyingPrice || 0);
    const rating = Number(p.rating || 4);
    const name = (p.name || p.title || "").toLowerCase();
    const inStock = (p.stockQuantity ?? 0) > 0;
    const discount =
      buyingPrice > sellingPrice ? Math.round((1 - sellingPrice / buyingPrice) * 100) : 0;

    if (searchQuery && !name.includes(searchQuery.toLowerCase())) return false;
    if (selectedCats.length && !expandedIds.has(catIdOf(p))) return false;
    if (sellingPrice > maxPrice) return false;
    if (minRating && rating < minRating) return false;
    if (minDiscount && discount < minDiscount) return false;
    if (inStockOnly && !inStock) return false;
    if (onSaleOnly && discount === 0) return false;
    return true;
  });

  const sorted = [...filtered].sort((a, b) => {
    const pa = Number(a.sellingPrice || 0);
    const pb = Number(b.sellingPrice || 0);
    const da = getDiscount(Number(a.buyingPrice || 0), pa);
    const db = getDiscount(Number(b.buyingPrice || 0), pb);
    switch (sortBy) {
      case "price-asc":
        return pa - pb;
      case "price-desc":
        return pb - pa;
      case "rating":
        return (b.rating || 4) - (a.rating || 4);
      case "discount":
        return db - da;
      case "name-asc":
        return (a.name || "").localeCompare(b.name || "");
      case "name-desc":
        return (b.name || "").localeCompare(a.name || "");
      default:
        return 0;
    }
  });

  const totalPages = Math.ceil(sorted.length / PER_PAGE);
  const paginated = sorted.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const resetPage = () => setCurrentPage(1);

  const activeFilters = [
    ...selectedCats
      .map((id) => {
        const cat = allCatIds.find((c) => String(c.id) === id);
        return cat
          ? {
              key: `cat-${id}`,
              label: cat.name,
              remove: () => {
                setSelectedCats((s) => s.filter((x) => x !== id));
                resetPage();
              },
            }
          : null;
      })
      .filter(Boolean),
    maxPrice < priceMax
      ? {
          key: "price",
          label: `Up to AED ${maxPrice}`,
          remove: () => {
            setMaxPrice(priceMax);
            resetPage();
          },
        }
      : null,
    minRating
      ? {
          key: "rating",
          label: `${minRating}+ stars`,
          remove: () => {
            setMinRating(null);
            resetPage();
          },
        }
      : null,
    minDiscount
      ? {
          key: "discount",
          label: `${minDiscount}%+ off`,
          remove: () => {
            setMinDiscount(null);
            resetPage();
          },
        }
      : null,
    inStockOnly
      ? {
          key: "stock",
          label: "In stock",
          remove: () => {
            setInStockOnly(false);
            resetPage();
          },
        }
      : null,
    onSaleOnly
      ? {
          key: "sale",
          label: "On sale",
          remove: () => {
            setOnSaleOnly(false);
            resetPage();
          },
        }
      : null,
  ].filter(Boolean);

  const activeCount = activeFilters.length + (searchActive ? 1 : 0);

  const resetAll = () => {
    setSelectedCats([]);
    setMaxPrice(priceMax);
    setMinRating(null);
    setMinDiscount(null);
    setInStockOnly(false);
    setOnSaleOnly(false);
    setSortBy("default");
    setSearchInput("");
    setSearchParams({});
    resetPage();
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchInput.trim();
    setSearchParams(q ? { search: q } : {});
    resetPage();
  };

  const clearSearch = () => {
    setSearchParams({});
    setSearchInput("");
    resetPage();
  };

  const toggleCat = (id) => {
    const sid = String(id);
    setSelectedCats((s) => (s.includes(sid) ? s.filter((x) => x !== sid) : [...s, sid]));
    resetPage();
  };

  const selectOnlyCat = (id) => {
    setSelectedCats([String(id)]);
    resetPage();
  };

  const clearCats = () => {
    setSelectedCats([]);
    resetPage();
  };

  const headingText = searchQuery ? `Results for "${searchQuery}"` : "Products";

  const filterProps = {
    parents,
    countFor,
    selectedCats,
    toggleCat,
    priceMax,
    maxPrice,
    setMaxPrice,
    minRating,
    setMinRating,
    minDiscount,
    setMinDiscount,
    inStockOnly,
    setInStockOnly,
    onSaleOnly,
    setOnSaleOnly,
    activeCount,
    resetAll,
    resetPage,
    catLoading,
    resultCount: sorted.length,
  };

  return (
    <>
      <Helmet>
        <title>Products - CPNA Food Stuff | Fresh Groceries Online</title>
        <meta
          name="description"
          content="Shop fresh fruits, vegetables, dairy and daily essentials online at CPNA Food Stuff."
        />
        <link rel="canonical" href="https://shop.cpnafoods.com/user/product" />
      </Helmet>

      <style>{CSS}</style>

      <div className="pp">
        <div className="pp-top">
          <div className="pp-top-in">
            <div className="pp-title-row">
              <h1>{headingText}</h1>
              {!loading && (
                <span className="pp-total">{allProducts.length.toLocaleString()} items</span>
              )}
            </div>

            <form className="pp-search" onSubmit={handleSearchSubmit} role="search">
              <Search size={17} />
              <input
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search products"
                aria-label="Search products"
              />
              <button type="submit">Search</button>
            </form>
          </div>
        </div>

        {parents.length > 0 && (
          <nav className="pp-cats" aria-label="Categories">
            <button
              type="button"
              className={`pp-pill ${selectedCats.length === 0 ? "on" : ""}`}
              onClick={clearCats}
            >
              All
            </button>
            {parents.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`pp-pill ${selectedCats.includes(String(c.id)) ? "on" : ""}`}
                onClick={() => selectOnlyCat(c.id)}
              >
                {c.name}
                <em>{countFor(c)}</em>
              </button>
            ))}
          </nav>
        )}

        <div className="pp-layout">
          {!isMobile && sidebarOpen && (
            <aside className="pp-side">
              <FilterPanel {...filterProps} mobile={false} />
            </aside>
          )}

          <main className="pp-main">
            <div className="pp-bar">
              <div className="pp-bar-l">
                {isMobile ? (
                  <button type="button" className="pp-btn" onClick={() => setDrawerOpen(true)}>
                    <SlidersHorizontal size={15} /> Filters
                    {activeCount > 0 && <b>{activeCount}</b>}
                  </button>
                ) : (
                  <button type="button" className="pp-btn" onClick={() => setSidebarOpen((o) => !o)}>
                    <SlidersHorizontal size={15} />
                    {sidebarOpen ? "Hide filters" : "Show filters"}
                    {activeCount > 0 && <b>{activeCount}</b>}
                  </button>
                )}

                <p className="pp-count">
                  {loading ? (
                    "Loading..."
                  ) : isDefaultView ? (
                    <>
                      <b>{allProducts.length.toLocaleString()}</b> products in {defaultGroups.length}{" "}
                      categories
                    </>
                  ) : (
                    <>
                      <b>{sorted.length.toLocaleString()}</b> products
                    </>
                  )}
                </p>
              </div>

              <div className="pp-bar-r">
                <label className="pp-sort">
                  <ArrowUpDown size={14} />
                  <select
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      resetPage();
                    }}
                    aria-label="Sort products"
                  >
                    {SORT_OPTIONS.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="pp-views" role="group" aria-label="View mode">
                  <button
                    type="button"
                    className={view === "grid" ? "on" : ""}
                    onClick={() => setView("grid")}
                    aria-label="Grid view"
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    type="button"
                    className={view === "list" ? "on" : ""}
                    onClick={() => setView("list")}
                    aria-label="List view"
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {activeCount > 0 && (
              <div className="pp-chips">
                {searchActive && (
                  <span className="pp-chip">
                    "{searchQuery}"
                    <button type="button" onClick={clearSearch} aria-label="Remove search">
                      <X size={12} />
                    </button>
                  </span>
                )}
                {activeFilters.map((f) => (
                  <span key={f.key} className="pp-chip">
                    {f.label}
                    <button type="button" onClick={f.remove} aria-label={`Remove ${f.label}`}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <button type="button" className="pp-link" onClick={resetAll}>
                  Clear all
                </button>
              </div>
            )}

            {loading ? (
              <div className={`pp-grid ${view === "list" ? "is-list" : ""}`}>
                {[...Array(isMobile ? 6 : 12)].map((_, i) => (
                  <SkeletonCard key={i} />
                ))}
              </div>
            ) : isDefaultView ? (
              defaultGroups.length === 0 ? (
                <EmptyState
                  title="No products yet"
                  text="The catalogue is being updated. Please check back soon."
                  onReset={null}
                />
              ) : (
                defaultGroups.map(({ cat, products, totalCount }) => (
                  <section key={cat.id} className="pp-row">
                    <div className="pp-row-head">
                      <div className="pp-row-title">
                        <h2>{cat.name}</h2>
                        <em>{totalCount}</em>
                      </div>
                      {totalCount > 4 && (
                        <button type="button" className="pp-viewall" onClick={() => selectOnlyCat(cat.id)}>
                          View all <ChevronRight size={15} />
                        </button>
                      )}
                    </div>

                    {subsOf(cat).filter((s) => s.isActive !== false).length > 0 && (
                      <div className="pp-subs">
                        {subsOf(cat)
                          .filter((s) => s.isActive !== false)
                          .map((sub) => (
                            <button
                              key={sub.id}
                              type="button"
                              className="pp-sub"
                              onClick={() => selectOnlyCat(sub.id)}
                            >
                              {sub.name} ({countFor(sub)})
                            </button>
                          ))}
                      </div>
                    )}

                    <div className={`pp-grid ${view === "list" ? "is-list" : ""}`}>
                      {products.map((p, i) => (
                        <ProductCard key={p.id ?? i} product={p} view={view} />
                      ))}
                    </div>
                  </section>
                ))
              )
            ) : paginated.length === 0 ? (
              <EmptyState
                title="No products found"
                text="Try changing your filters or search term."
                onReset={resetAll}
              />
            ) : (
              <div className={`pp-grid ${view === "list" ? "is-list" : ""}`}>
                {paginated.map((p, i) => (
                  <ProductCard key={p.id ?? i} product={p} view={view} />
                ))}
              </div>
            )}

            {!loading && !isDefaultView && totalPages > 1 && (
              <Pagination
                current={currentPage}
                total={totalPages}
                onChange={setCurrentPage}
                isMobile={isMobile}
              />
            )}
          </main>
        </div>

        {isMobile && (
          <>
            <div
              className={`pp-scrim ${drawerOpen ? "on" : ""}`}
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <div
              className={`pp-sheet ${drawerOpen ? "on" : ""}`}
              role="dialog"
              aria-modal="true"
              aria-label="Filters"
            >
              <FilterPanel {...filterProps} mobile onClose={() => setDrawerOpen(false)} />
            </div>
          </>
        )}
      </div>
    </>
  );
}

const EmptyState = ({ title, text, onReset }) => (
  <div className="pp-empty">
    <h3>{title}</h3>
    <p>{text}</p>
    {onReset && (
      <button type="button" className="pp-cta" onClick={onReset}>
        Clear all filters
      </button>
    )}
  </div>
);

// ─── Styles ───────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Figtree:wght@400;500;600;700&display=swap');

.pp {
  --ink:#0b2a33; --teal:#0aa5bb; --teal-d:#078a9c; --teal-soft:#e9f6f8;
  --saffron:#ffb41f; --bg:#f5f7f7; --line:#e3e9ea;
  --muted:#5f7379; --danger:#d9434a; --ok:#1f8a5e; --warn:#b8741a;
  font-family:'Figtree',system-ui,sans-serif; color:var(--ink); background:var(--bg);
  min-height:100vh; padding-bottom:56px;
}
.pp *, .pp *::before, .pp *::after { box-sizing:border-box; }
.pp button, .pp input, .pp select { font:inherit; color:inherit; }
.pp button { cursor:pointer; }
.pp h1, .pp h2, .pp h3 { font-family:'Bricolage Grotesque','Figtree',sans-serif; margin:0; }
.pp img { display:block; width:100%; height:100%; object-fit:cover; }
.pp :focus-visible { outline:2px solid var(--teal); outline-offset:2px; }

/* Top bar */
.pp-top { background:#fff; border-bottom:1px solid var(--line); padding:20px 16px 16px; }
.pp-top-in { max-width:1320px; margin:0 auto; }
.pp-title-row { display:flex; align-items:baseline; justify-content:space-between; gap:12px; flex-wrap:wrap; }
.pp-title-row h1 { font-size:24px; font-weight:800; letter-spacing:-.01em; }
.pp-total { font-size:13px; color:var(--muted); font-weight:600; }
.pp-search {
  display:flex; align-items:center; gap:10px; margin-top:14px; padding:0 4px 0 14px;
  height:46px; border:1px solid var(--line); border-radius:10px; background:#fff; max-width:560px;
}
.pp-search:focus-within { border-color:var(--teal); }
.pp-search svg { color:var(--muted); flex:none; }
.pp-search input { flex:1; min-width:0; border:0; outline:none; background:transparent; font-size:15px; }
.pp-search button {
  height:38px; padding:0 18px; border:0; border-radius:8px; background:var(--ink);
  color:#fff; font-weight:700; font-size:14px;
}
.pp-search button:hover { background:#143d48; }

/* Category pills */
.pp-cats {
  display:flex; gap:8px; overflow-x:auto; scrollbar-width:none;
  max-width:1320px; margin:0 auto; padding:16px 16px 0;
}
.pp-cats::-webkit-scrollbar { display:none; }
.pp-pill {
  flex:none; display:inline-flex; align-items:center; gap:8px; white-space:nowrap;
  height:36px; padding:0 14px; border-radius:8px; border:1px solid var(--line);
  background:#fff; font-weight:600; font-size:14px;
}
.pp-pill em { font-style:normal; font-size:12px; color:var(--muted); }
.pp-pill:hover { border-color:var(--teal); }
.pp-pill.on { background:var(--ink); border-color:var(--ink); color:#fff; }
.pp-pill.on em { color:#bfd9de; }

/* Layout */
.pp-layout { max-width:1320px; margin:0 auto; padding:16px; display:flex; gap:20px; align-items:flex-start; }
.pp-side {
  width:256px; flex:none; position:sticky; top:16px; max-height:calc(100vh - 32px); overflow:auto;
  background:#fff; border:1px solid var(--line); border-radius:12px;
}
.pp-main { flex:1; min-width:0; }

/* Filters */
.pp-filters { padding:16px; }
.pp-filters-head { display:flex; justify-content:space-between; align-items:center; margin-bottom:4px; }
.pp-filters-head strong { font-family:'Bricolage Grotesque',sans-serif; font-size:16px; }
.pp-filters-actions { display:flex; align-items:center; gap:12px; }
.pp-icon-btn { width:34px; height:34px; border:0; border-radius:8px; background:var(--bg); display:grid; place-items:center; }
.pp-link {
  border:0; background:none; padding:0; color:var(--danger); font-weight:600; font-size:13px;
  text-decoration:underline; text-underline-offset:3px;
}
.pp-group { border-top:1px solid var(--line); }
.pp-group summary {
  list-style:none; display:flex; justify-content:space-between; align-items:center;
  padding:13px 0; font-weight:700; font-size:14px; cursor:pointer;
}
.pp-group summary::-webkit-details-marker { display:none; }
.pp-group summary::after {
  content:"+"; font-size:18px; font-weight:500; color:var(--muted); line-height:1;
}
.pp-group[open] summary::after { content:"−"; }
.pp-group-body { padding-bottom:12px; }
.pp-check, .pp-radio { display:flex; align-items:center; gap:10px; padding:6px 0; font-size:14px; cursor:pointer; }
.pp-check input, .pp-radio input { width:16px; height:16px; margin:0; flex:none; accent-color:var(--teal); cursor:pointer; }
.pp-check-label { flex:1; }
.pp-check em { font-style:normal; font-size:12px; color:var(--muted); }
.pp-cat-block + .pp-cat-block { margin-top:6px; }
.pp-cat-title {
  display:flex; justify-content:space-between; margin:8px 0 2px;
  font-size:13px; font-weight:700; color:var(--muted);
}
.pp-cat-title em { font-style:normal; font-weight:600; }
.pp-subs-list { margin-left:4px; padding-left:12px; border-left:1px solid var(--line); }
.pp-radios { display:grid; gap:2px; }
.pp-range { width:100%; margin:6px 0; accent-color:var(--teal); cursor:pointer; }
.pp-range-labels { display:flex; justify-content:space-between; font-size:12px; font-weight:600; color:var(--muted); }
.pp-muted { font-size:13px; color:var(--muted); margin:0; }
.pp-apply {
  width:100%; height:48px; margin-top:12px; border:0; border-radius:10px;
  background:var(--ink); color:#fff; font-weight:700; font-size:15px;
}

/* Mobile sheet */
.pp-scrim { position:fixed; inset:0; z-index:998; background:rgba(11,42,51,.45); opacity:0; pointer-events:none; transition:opacity .2s; }
.pp-scrim.on { opacity:1; pointer-events:auto; }
.pp-sheet {
  position:fixed; left:0; right:0; bottom:0; z-index:999; max-height:86vh; overflow:auto;
  background:#fff; border-radius:16px 16px 0 0; transform:translateY(102%);
  transition:transform .3s ease; padding-bottom:env(safe-area-inset-bottom);
}
.pp-sheet.on { transform:none; }
.pp-sheet .pp-filters { padding:8px 18px 22px; }

/* Toolbar */
.pp-bar {
  display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;
  background:#fff; border:1px solid var(--line); border-radius:12px; padding:10px 12px; margin-bottom:12px;
}
.pp-bar-l, .pp-bar-r { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.pp-count { margin:0; font-size:14px; color:var(--muted); }
.pp-count b { color:var(--ink); }
.pp-btn {
  display:inline-flex; align-items:center; gap:8px; height:38px; padding:0 12px;
  border-radius:8px; border:1px solid var(--line); background:#fff; font-weight:600; font-size:14px;
}
.pp-btn:hover { border-color:var(--teal); }
.pp-btn b { background:var(--ink); color:#fff; border-radius:999px; padding:0 7px; font-size:12px; line-height:19px; }
.pp-sort {
  display:inline-flex; align-items:center; gap:8px; height:38px; padding:0 10px;
  border:1px solid var(--line); border-radius:8px; color:var(--muted);
}
.pp-sort select { border:0; outline:none; background:transparent; font-weight:600; color:var(--ink); cursor:pointer; }
.pp-views { display:flex; border:1px solid var(--line); border-radius:8px; overflow:hidden; }
.pp-views button { width:38px; height:36px; border:0; background:#fff; color:var(--muted); display:grid; place-items:center; }
.pp-views button.on { background:var(--ink); color:#fff; }

.pp-chips { display:flex; flex-wrap:wrap; align-items:center; gap:8px; margin-bottom:12px; }
.pp-chip {
  display:inline-flex; align-items:center; gap:6px; padding:4px 4px 4px 10px; border-radius:6px;
  background:var(--teal-soft); color:var(--teal-d); font-size:13px; font-weight:600;
}
.pp-chip button { width:22px; height:22px; border:0; border-radius:4px; background:transparent; color:var(--teal-d); display:grid; place-items:center; }
.pp-chip button:hover { background:#d3eef2; }

/* Grid + cards */
.pp-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:14px; }
.pp-grid.is-list { grid-template-columns:1fr; }

.pp-card {
  position:relative; display:flex; flex-direction:column; overflow:hidden; cursor:pointer;
  background:#fff; border:1px solid var(--line); border-radius:12px;
  transition:border-color .2s, box-shadow .2s;
}
.pp-card:hover { border-color:#c9dadd; box-shadow:0 6px 18px -10px rgba(11,42,51,.3); }
.pp-media { position:relative; aspect-ratio:1/1; overflow:hidden; background:#f1f5f5; }
.pp-ph { position:absolute; inset:0; display:grid; place-items:center; font-size:13px; color:var(--muted); }
.pp-badge {
  position:absolute; top:10px; left:10px; z-index:1; padding:3px 8px; border-radius:6px;
  background:var(--ink); color:#fff; font-size:12px; font-weight:700;
}
.pp-oos {
  position:absolute; inset:0; z-index:2; display:grid; place-items:center;
  background:rgba(255,255,255,.75); font-weight:700; font-size:14px; color:var(--danger);
}
.pp-wish {
  position:absolute; top:10px; right:10px; z-index:3; width:34px; height:34px; border:1px solid var(--line);
  border-radius:8px; background:#fff; color:var(--muted); display:grid; place-items:center;
}
.pp-wish:hover { color:var(--danger); }
.pp-wish.on { color:var(--danger); }

.pp-body { display:flex; flex-direction:column; gap:6px; flex:1; padding:12px; }
.pp-cat { font-size:12px; font-weight:600; color:var(--teal-d); }
.pp-name {
  min-height:38px; font-size:15px; font-weight:700; line-height:1.3;
  display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;
}
.pp-meta { display:flex; align-items:center; gap:6px; font-size:12px; color:var(--muted); }
.pp-stars { display:inline-flex; gap:1px; }
.pp-stars svg { color:#d5dddf; }
.pp-stars .on { color:var(--saffron); fill:var(--saffron); }
.pp-stock { font-size:12px; font-weight:600; color:var(--ok); }
.pp-stock.low { color:var(--warn); }
.pp-stock.out { color:var(--danger); }
.pp-price { display:flex; align-items:baseline; gap:8px; margin-top:auto; padding-top:4px; }
.pp-now { font-size:17px; font-weight:800; }
.pp-was { font-size:13px; color:#97a9ae; text-decoration:line-through; }
.pp-add {
  display:flex; align-items:center; justify-content:center; gap:8px; width:100%;
  height:40px; margin-top:6px; border:0; border-radius:8px;
  background:var(--teal); color:#fff; font-weight:700; font-size:14px;
}
.pp-add:hover:not(:disabled) { background:var(--teal-d); }
.pp-add:disabled { background:#e4ecee; color:#8fa3a8; cursor:not-allowed; }
.pp-add.done { background:var(--ok); }

/* List view */
.pp-grid.is-list .pp-card { flex-direction:row; }
.pp-grid.is-list .pp-media { width:150px; flex:none; aspect-ratio:auto; min-height:150px; }
.pp-grid.is-list .pp-body { padding:14px 16px; }
.pp-grid.is-list .pp-add { width:auto; align-self:flex-start; padding:0 16px; }

/* Skeleton */
.pp-skel { background:#fff; border:1px solid var(--line); border-radius:12px; overflow:hidden; }
.pp-skel-img { aspect-ratio:1/1; background:#eef3f4; }
.pp-skel-lines { display:grid; gap:10px; padding:12px; }
.pp-skel-lines i { display:block; height:12px; border-radius:4px; background:#eef3f4; }

/* Category rows */
.pp-row + .pp-row { margin-top:32px; }
.pp-row-head { display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:10px; }
.pp-row-title { display:flex; align-items:center; gap:10px; }
.pp-row-title h2 { font-size:19px; font-weight:800; }
.pp-row-title em { font-style:normal; font-size:13px; color:var(--muted); }
.pp-viewall {
  display:inline-flex; align-items:center; gap:4px; height:34px; padding:0 10px;
  border:0; background:none; color:var(--teal-d); font-weight:700; font-size:14px;
}
.pp-viewall:hover { text-decoration:underline; text-underline-offset:3px; }
.pp-subs { display:flex; flex-wrap:wrap; gap:8px; margin-bottom:12px; }
.pp-sub {
  height:30px; padding:0 10px; border-radius:6px; border:1px solid var(--line);
  background:#fff; font-size:13px; font-weight:600;
}
.pp-sub:hover { border-color:var(--teal); }

/* Pagination */
.pp-pager { display:flex; flex-wrap:wrap; justify-content:center; align-items:center; gap:6px; margin-top:24px; }
.pp-pg {
  min-width:38px; height:38px; padding:0 10px; border-radius:8px; border:1px solid var(--line);
  background:#fff; font-weight:600; display:inline-flex; align-items:center; justify-content:center;
}
.pp-pg:hover:not(:disabled) { border-color:var(--teal); }
.pp-pg.on { background:var(--ink); border-color:var(--ink); color:#fff; }
.pp-pg:disabled { opacity:.4; cursor:not-allowed; }
.pp-gap { padding:0 4px; color:var(--muted); }

/* Empty state */
.pp-empty { text-align:center; padding:48px 20px; background:#fff; border:1px solid var(--line); border-radius:12px; }
.pp-empty h3 { font-size:19px; font-weight:800; }
.pp-empty p { margin:6px 0 16px; color:var(--muted); font-size:14px; }
.pp-cta { height:42px; padding:0 18px; border:0; border-radius:8px; background:var(--ink); color:#fff; font-weight:700; }

/* Responsive */
@media (max-width:1100px) {
  .pp-side { width:232px; }
  .pp-grid { grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); }
}
@media (max-width:767px) {
  .pp-top { padding:16px 12px 12px; }
  .pp-title-row h1 { font-size:20px; }
  .pp-search { height:44px; padding-left:12px; }
  .pp-search svg { display:none; }
  .pp-search button { padding:0 14px; }
  .pp-cats { padding:12px 12px 0; }
  .pp-layout { display:block; padding:12px; }
  .pp-side { display:none; }
  .pp-bar { padding:10px; }
  .pp-bar-l { flex:1 1 100%; justify-content:space-between; }
  .pp-bar-r { flex:1 1 100%; }
  .pp-sort { flex:1; }
  .pp-sort select { width:100%; }
  .pp-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
  .pp-grid.is-list { grid-template-columns:1fr; }
  .pp-body { padding:10px; }
  .pp-name { font-size:14px; min-height:36px; }
  .pp-now { font-size:16px; }
  .pp-add { height:38px; font-size:13px; }
  .pp-grid.is-list .pp-media { width:110px; min-height:110px; }
  .pp-row-title h2 { font-size:17px; }
  .pp-pg { min-width:36px; height:36px; }
}
@media (max-width:360px) {
  .pp-grid { gap:8px; }
  .pp-body { padding:8px; }
}

@media (prefers-reduced-motion: reduce) {
  .pp *, .pp *::before, .pp *::after { transition:none !important; animation:none !important; }
}
`;