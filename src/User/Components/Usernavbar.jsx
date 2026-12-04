// src/components/UserNavbar.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, NavLink, useLocation } from 'react-router-dom';
import { MapPin, Search, Heart, ShoppingCart, User, LogOut, LogIn, X, Menu, ChevronDown, Globe } from 'lucide-react';
import AuthModal from '../Pages/UserLogin';
import { fetchCart, fetchWishlist } from "../utils/cartWishlist";
import CartDrawer from "../Components/Cartdrawer";
const API_BASEA = import.meta.env.VITE_API_URL;

// Logo code ke andar hi hai, public/ me file rakhne ki zarurat nahi.
// Original logo mile to: import LOGO from '../assets/logo.png';
const LOGO = 'data:image/png;base64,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';

// ─── Category Dropdown List ───────────────────────────────────────────────────
const CatDropList = ({ onClose, onSelect }) => {
  const navigate = useNavigate();
  const [cats, setCats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`${API_BASEA}/api/Category/all`)
      .then(r => r.json())
      .then(data => {
        const all = Array.isArray(data) ? data : data.categories || data.data || [];
        setCats(all.filter(c => c.isActive !== false));
      })
      .catch(() => { })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div style={{ padding: '16px', textAlign: 'center', fontSize: 13, color: '#9ca3af' }}>
      Loading…
    </div>
  );

  if (cats.length === 0) return (
    <div style={{ padding: '16px', textAlign: 'center', fontSize: 13, color: '#9ca3af' }}>
      No categories found
    </div>
  );

  return (
    <div style={{ maxHeight: 360, overflowY: 'auto', padding: '6px 0' }}>
      {cats.map(cat => (
        <button
          type="button"
          key={cat.id}
          className="cat-drop-item"
          onClick={() => {
            if (onSelect) onSelect(cat);
            else navigate(`/user/product?categories=${cat.id}`);
            onClose();
          }}
          style={{
            width: '100%', textAlign: 'left',
            padding: '9px 16px', border: 'none',
            background: 'transparent', cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 10,
            fontSize: 13, fontWeight: 500, color: '#374151',
            fontFamily: 'inherit', transition: 'background 0.15s',
          }}
        >
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: '#ecfbfd', flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            overflow: 'hidden', border: '1px solid #e0f7fa',
          }}>
            {cat.thumbnail || cat.image
              ? <img src={cat.thumbnail || cat.image} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              : <span style={{ fontSize: 14 }}>🛒</span>
            }
          </div>
          {cat.name}
        </button>
      ))}
    </div>
  );
};

// ...

// ─── Filled icons (design ke jaise) ──────────────────────────────────────────
const Svg = ({ children, ...p }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...p}>{children}</svg>
);
const HomeIcon = (p) => <Svg {...p}><path d="M12 2.5 1.8 11.4h2.9V21h5.2v-6h4.2v6h5.2v-9.6h2.9z" /></Svg>;
const GridIcon = (p) => <Svg {...p}><rect x="3" y="3" width="8" height="8" rx="2" /><rect x="13" y="3" width="8" height="8" rx="2" /><rect x="3" y="13" width="8" height="8" rx="2" /><rect x="13" y="13" width="8" height="8" rx="2" /></Svg>;
const BagIcon = (p) => <Svg {...p}><path d="M12 2a5 5 0 0 0-5 5H4.6L3.5 20.2A1.7 1.7 0 0 0 5.2 22h13.6a1.7 1.7 0 0 0 1.7-1.8L19.4 7H17a5 5 0 0 0-5-5zm0 2a3 3 0 0 1 3 3H9a3 3 0 0 1 3-3z" /></Svg>;
const FireIcon = (p) => <Svg {...p}><path d="M13 2c.6 3.600-1.4 5-2.8 6.700C9 10 8.600 11 8.800 12.300 7.600 11.700 7 10.500 7 9.200 5.200 10.900 4 13 4 15.200 4 19 7.600 22 12 22s8-3 8-7.200c0-5.300-4.200-7.800-7-12.800zm-1 18c-1.700 0-3-1.100-3-2.700 0-1.900 2-2.800 2.700-4.800 2 1.300 3.300 3 3.300 4.800 0 1.600-1.3 2.700-3 2.700z" /></Svg>;
const PhoneIcon = (p) => <Svg {...p}><path d="M6.600 2.500 10 8 7.800 10.200c1.300 2.700 3.300 4.700 6 6L16 14l5.5 3.400c-.3 2.4-1.9 4.1-4.1 4.1C9.200 21.500 2.500 14.800 2.5 6.600c0-2.200 1.700-3.8 4.1-4.1z" /></Svg>;
const DocIcon = (p) => <Svg {...p}><path d="M6 2h9l5 5v13a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2zm2 9v2h8v-2zm0 4v2h8v-2zm0-8v2h4V7z" /></Svg>;
const TruckIcon = (p) => <Svg {...p}><path d="M2 4h12v3h4l4 5v6h-2.2a2.8 2.8 0 0 0-5.6 0H10a2.8 2.8 0 0 0-5.600 0H2zm13 5v3.500h4.600L17 9zM7.200 16.400a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600zm9.800 0a1.800 1.800 0 1 0 0 3.600 1.800 1.800 0 0 0 0-3.600z" /></Svg>;
const ShieldIcon = (p) => <Svg {...p}><path d="M12 2 3.500 5v6.500c0 5 3.600 8.800 8.500 10.500 4.900-1.7 8.500-5.5 8.500-10.5V5z" /><path d="m8 12 2.800 2.800L16.200 9.400" fill="none" stroke="#0aa5bb" strokeWidth="2.4" /></Svg>;
const HeadsetIcon = (p) => <Svg {...p}><path d="M12 2a9 9 0 0 0-9 9v5a3 3 0 0 0 3 3h2v-8H5a7 7 0 0 1 14 0h-3v8h3c0 1.1-.9 1.800-2 1.800h-3v2.200h3c2.400 0 4-1.700 4-4v-8a9 9 0 0 0-9-9z" /></Svg>;
const PinIcon = (p) => <Svg {...p}><path d="M12 2a8 8 0 0 0-8 8c0 5.500 8 12 8 12s8-6.500 8-12a8 8 0 0 0-8-8zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6z" /></Svg>;
const AvatarIcon = (p) => <Svg {...p}><circle cx="12" cy="7.5" r="4.500" /><path d="M3.500 21c0-4.400 3.800-7 8.500-7s8.500 2.600 8.500 7z" /></Svg>;

const NAV_LINKS = [
  { label: 'Home', to: '/', icon: HomeIcon },
  { label: 'Categories', to: '/', scrollTo: 'feature-categories', icon: GridIcon },
  { label: 'Products', to: '/user/product', icon: BagIcon },
  { label: 'Most Popular', to: '/', scrollTo: 'popular-product', icon: FireIcon },
  { label: 'Contact', to: '/user/contect', icon: PhoneIcon },
  { label: 'Blogs', to: '/user/blog', icon: DocIcon },
];

// ─── Debounce hook ────────────────────────────────────────────────────────────
function useDebounce(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

// ─── Scroll direction: niche scroll = hide, upar scroll = drop down ──────────
function useHideOnScroll(offset = 160) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    let lastY = window.scrollY;
    const onScroll = () => {
      const y = Math.max(window.scrollY, 0);
      if (y < offset) setHidden(false);
      else if (Math.abs(y - lastY) < 8) return; // chhote jhatke ignore
      else setHidden(y > lastY);
      lastY = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [offset]);
  return hidden;
}

// ─── Highlight matching text ──────────────────────────────────────────────────
const Highlight = ({ text = '', query = '' }) => {
  if (!query.trim()) return <span>{text}</span>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <span>{text}</span>;
  return (
    <span>
      {text.slice(0, idx)}
      <span style={{ background: 'rgba(10,165,187,0.15)', color: '#067485', fontWeight: 800, borderRadius: 2, padding: '0 1px' }}>
        {text.slice(idx, idx + query.length)}
      </span>
      {text.slice(idx + query.length)}
    </span>
  );
};

// ─── Search Bar with Suggestions ─────────────────────────────────────────────
const SearchBar = ({ isMobile = false, onClose }) => {
  const navigate = useNavigate();
  const inputRef = useRef(null);
  const dropRef = useRef(null);
  const wrapRef = useRef(null);

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState({ products: [], categories: [] });
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);

  // Search bar ke andar wala "All Categories" selector
  const [category, setCategory] = useState(null);
  const [catOpen, setCatOpen] = useState(false);

  const debouncedQuery = useDebounce(query, 280);

  useEffect(() => {
    const q = debouncedQuery.trim();
    if (!q) {
      setSuggestions(prev =>
        prev.products.length === 0 && prev.categories.length === 0
          ? prev
          : { products: [], categories: [] }
      );
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    const fetchSuggestions = async () => {
      try {
        const [prodRes, catRes] = await Promise.all([
          fetch(`${API_BASEA}/api/Products/allFree?search=${encodeURIComponent(q)}&limit=5`),
          fetch(`${API_BASEA}/api/Category/all`),
        ]);
        if (cancelled) return;
        const prodData = await prodRes.json();
        const catData = await catRes.json();
        const products = (prodData.products || prodData.data || []).slice(0, 5);
        const allCats = Array.isArray(catData) ? catData : catData.categories || catData.data || [];

        // Flatten: parent + unke sub-categories dono ek array mein
        const flatCats = allCats.flatMap(parent => [
          parent,
          ...(parent.subCategories || []),
        ]);

        const categories = flatCats
          .filter(c => c.isActive !== false && c.name.toLowerCase().includes(q.toLowerCase()))
          .slice(0, 3);
        if (!cancelled) {
          setSuggestions({ products, categories });
          setLoading(false);
          setActiveIndex(-1);
        }
      } catch {
        if (!cancelled) {
          setSuggestions({ products: [], categories: [] });
          setLoading(false);
        }
      }
    };

    fetchSuggestions();
    return () => { cancelled = true; };
  }, [debouncedQuery]);

  useEffect(() => {
    const handle = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) {
        setOpen(false);
        setCatOpen(false);
      }
    };
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, []);

  const allSuggestions = [
    ...suggestions.categories.map(c => ({ type: 'category', item: c })),
    ...suggestions.products.map(p => ({ type: 'product', item: p })),
  ];

  const hasResults = suggestions.categories.length > 0 || suggestions.products.length > 0;
  const showDrop = open && query.trim().length > 0 && (loading || hasResults);

  const handleKeyDown = (e) => {
    if (!open) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex(i => Math.min(i + 1, allSuggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex(i => Math.max(i - 1, -1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && allSuggestions[activeIndex]) {
        selectSuggestion(allSuggestions[activeIndex]);
      } else {
        handleSearch();
      }
    } else if (e.key === 'Escape') {
      setOpen(false);
      inputRef.current?.blur();
    }
  };

  const selectSuggestion = useCallback(({ type, item }) => {
    setOpen(false);
    setActiveIndex(-1);
    if (type === 'category') {
      setQuery(item.name);
      navigate(`/user/product?categories=${item.id}`);
    } else {
      const name = item.name || '';
      setQuery(name);
      navigate(`/user/product?search=${encodeURIComponent(name)}`);
    }
    if (isMobile && onClose) onClose();
  }, [navigate, isMobile, onClose]);

  const handleSearch = useCallback((e) => {
    e?.preventDefault();
    const q = query.trim();
    setOpen(false);
    setActiveIndex(-1);
    const params = new URLSearchParams();
    if (category) params.set('categories', category.id);
    if (q) params.set('search', q);
    if (params.toString()) {
      navigate(`/user/product?${params.toString()}`);
      if (isMobile && onClose) onClose();
    }
  }, [query, category, navigate, isMobile, onClose]);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);
    if (val.trim()) {
      setOpen(true);
    } else {
      setOpen(false);
      setSuggestions({ products: [], categories: [] });
    }
  };

  const handleClear = () => {
    setQuery('');
    setSuggestions({ products: [], categories: [] });
    setOpen(false);
    setActiveIndex(-1);
    inputRef.current?.focus();
  };

  let flatIdx = -1;

  if (isMobile) {
    return (
      <div ref={wrapRef} style={{ position: 'relative', width: '100%' }}>
        <form onSubmit={handleSearch} className="flex items-center w-full">
          <div style={{ position: 'relative', flex: 1 }}>
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={handleInputChange}
              onFocus={() => { if (query.trim() && hasResults) setOpen(true); }}
              onKeyDown={handleKeyDown}
              placeholder="Search products or categories…"
              autoComplete="off"
              className="border border-gray-200 rounded-l-lg px-4 py-2 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent bg-white w-full"
              style={{ paddingRight: query ? 32 : 14 }}
            />
            {query && (
              <button type="button" onClick={handleClear}
                style={{ position: 'absolute', right: 8, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 2, color: '#bbb', display: 'flex', alignItems: 'center' }}>
                <X size={13} />
              </button>
            )}
          </div>
          <button type="submit" className="bg-cyan-500 hover:bg-cyan-600 text-white px-4 py-2 rounded-r-lg transition flex items-center gap-1 flex-shrink-0">
            <Search size={16} />
          </button>
        </form>
        {showDrop && (
          <div ref={dropRef} style={{ position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0, background: '#fff', border: '1px solid #e8e8e8', borderRadius: 14, boxShadow: '0 12px 40px rgba(0,0,0,0.13)', zIndex: 9999, overflow: 'hidden' }}>
            <SuggestionDropdown loading={loading} hasResults={hasResults} query={query} suggestions={suggestions} allSuggestions={allSuggestions} activeIndex={activeIndex} setActiveIndex={setActiveIndex} selectSuggestion={selectSuggestion} handleSearch={handleSearch} flatIdx={flatIdx} />
          </div>
        )}
      </div>
    );
  }

  // Desktop: pill search bar (category selector + input + round button)
  return (
    <div ref={wrapRef} className="az-search">
      <form onSubmit={handleSearch} className="az-search-form">
        <button type="button" className="az-search-cat" onClick={() => { setCatOpen(p => !p); setOpen(false); }}>
          <span className="az-ellipsis">{category ? category.name : 'All Categories'}</span>
          <ChevronDown className="az-chev" />
        </button>
        <span className="az-search-sep" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => { setCatOpen(false); if (query.trim()) setOpen(true); }}
          onKeyDown={handleKeyDown}
          placeholder="Search for products..."
          autoComplete="off"
          className="az-search-input"
        />
        {query && (
          <button type="button" onClick={handleClear} className="az-search-clear" aria-label="Clear search">
            <X size={14} />
          </button>
        )}
        <button type="submit" className="az-search-btn" aria-label="Search">
          <Search strokeWidth={2.4} />
        </button>
      </form>

      {catOpen && (
        <div className="az-pop" style={{ left: 0, width: 240 }}>
          <button type="button" className="cat-drop-item az-all-item" onClick={() => { setCategory(null); setCatOpen(false); }}>
            All Categories
          </button>
          <CatDropList onClose={() => setCatOpen(false)} onSelect={setCategory} />
        </div>
      )}

      {showDrop && (
        <div ref={dropRef} className="az-pop" style={{ left: 0, right: 0 }}>
          <SuggestionDropdown loading={loading} hasResults={hasResults} query={query} suggestions={suggestions} allSuggestions={allSuggestions} activeIndex={activeIndex} setActiveIndex={setActiveIndex} selectSuggestion={selectSuggestion} handleSearch={handleSearch} flatIdx={flatIdx} />
        </div>
      )}
    </div>
  );
};

// ─── Suggestion Dropdown Content ─────────────────────────────────────────────
const SuggestionDropdown = ({ loading, hasResults, query, suggestions, allSuggestions, activeIndex, setActiveIndex, selectSuggestion, handleSearch }) => {
  let flatIdx = -1;
  return (
    <>
      <style>{`
        @keyframes navSgFadeIn { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: translateY(0); } }
        .sg-nav-item { display: flex; align-items: center; gap: 10px; padding: 9px 14px; cursor: pointer; transition: background 0.12s; border: none; background: transparent; width: 100%; text-align: left; font-family: inherit; }
        .sg-nav-item:hover, .sg-nav-item.active { background: #ecfbfd; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
      {loading && (
        <div style={{ padding: '16px 14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, color: '#bbb', fontSize: 13 }}>
          <div style={{ width: 16, height: 16, border: '2px solid #e0e0e0', borderTopColor: '#0aa5bb', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
          Searching…
        </div>
      )}
      {!loading && !hasResults && (
        <div style={{ padding: '20px 14px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>
          No results for <strong>"{query}"</strong>
        </div>
      )}
      {!loading && hasResults && (
        <>
          {suggestions.categories.length > 0 && (
            <>
              <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: '#bbb', padding: '10px 14px 5px', display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
                Categories
              </div>
              {suggestions.categories.map(cat => {
                flatIdx++;
                const fi = flatIdx;
                return (
                  <button key={cat.id} className={`sg-nav-item${activeIndex === fi ? ' active' : ''}`}
                    onMouseDown={() => selectSuggestion({ type: 'category', item: cat })}
                    onMouseEnter={() => setActiveIndex(fi)}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: '#e0f7fa', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                      {cat.thumbnail ? <img src={cat.thumbnail} alt={cat.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0aa5bb" strokeWidth="2"><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /></svg>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><Highlight text={cat.name} query={query} /></div>
                      <div style={{ fontSize: 11, color: '#aaa', marginTop: 1 }}>Browse category</div>
                    </div>
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#ccc" strokeWidth="2.5" strokeLinecap="round"><polyline points="9 18 15 12 9 6" /></svg>
                  </button>
                );
              })}
            </>
          )}
          {suggestions.categories.length > 0 && suggestions.products.length > 0 && <div style={{ height: 1, background: '#f0f0f0', margin: '4px 0' }} />}
          {suggestions.products.length > 0 && (
            <>
              <div style={{ fontSize: 10, fontWeight: 800, letterSpacing: '0.8px', textTransform: 'uppercase', color: '#bbb', padding: '10px 14px 5px', display: 'flex', alignItems: 'center', gap: 6 }}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" /></svg>
                Products
              </div>
              {suggestions.products.map(prod => {
                flatIdx++;
                const fi = flatIdx;
                const price = Number(prod.sellingPrice || prod.buyingPrice || 0);
                const image = prod.thumbnail || prod.additionalImages?.[0];
                const cat = typeof prod.category === 'object' ? prod.category?.name : '';
                return (
                  <button key={prod.id} className={`sg-nav-item${activeIndex === fi ? ' active' : ''}`}
                    onMouseDown={() => selectSuggestion({ type: 'product', item: prod })}
                    onMouseEnter={() => setActiveIndex(fi)}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                      {image ? <img src={image} alt={prod.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : (
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2"><path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" /></svg>
                      )}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 600, color: '#1a1a1a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}><Highlight text={prod.name || ''} query={query} /></div>
                      {cat && <div style={{ fontSize: 11, color: '#aaa', marginTop: 1 }}>{cat}</div>}
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: '#0aa5bb', flexShrink: 0 }}>AED{price.toFixed(2)}</div>
                  </button>
                );
              })}
            </>
          )}
          <div style={{ padding: '10px 14px', borderTop: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 11, color: '#bbb' }}>↑↓ navigate · Enter · Esc</span>
            <button onMouseDown={handleSearch} style={{ fontSize: 12, fontWeight: 700, color: '#0aa5bb', background: '#ecfbfd', border: '1px solid #b2ebf2', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontFamily: 'inherit', display: 'flex', alignItems: 'center', gap: 5 }}>
              <Search size={12} /> See all results
            </button>
          </div>
        </>
      )}
    </>
  );
};

// ─── Styles ──────────────────────────────────────────────────────────────────
// Scroll behaviour:
//   top strip  -> page ke saath upar chala jata hai
//   logo row   -> hamesha fixed
//   nav/search -> niche scroll par hide, upar scroll par drop down
const NAV_CSS = `
  .az-navbar { font-family: 'Inter', 'Segoe UI', sans-serif; --teal: #0aa5bb; top: -30px; pointer-events: none; }
  .az-navbar > *, .az-desktop > * { pointer-events: auto; }
  .az-desktop { pointer-events: none; }
  .az-navbar button { font-family: inherit; cursor: pointer; }
  @media (min-width: 1024px) { .az-navbar { top: -34px; } }
  .az-container { width: 100%; max-width: 1320px; margin: 0 auto; }

  .az-drop { position: relative; z-index: 1; transition: transform .3s ease, opacity .25s ease, visibility .3s; }
  .az-drop.az-hide { transform: translateY(-100%); opacity: 0; visibility: hidden; pointer-events: none !important; }

  /* Desktop */
  .az-chev { width: 14px !important; height: 14px !important; flex-shrink: 0; transition: transform .2s; }
  .az-top { position: relative; overflow: hidden; z-index: 3; height: 34px; display: flex; align-items: center; justify-content: space-between; padding: 0 max(20px, calc((100% - 1320px) / 2)); background: linear-gradient(90deg, #0aa3b8, #08a9bf 65%, #0cc0d4 85%, #05a9c0); color: #fff; font-size: 12.5px; font-weight: 500; }
  .az-wave { position: absolute; top: 0; right: 0; height: 100%; width: 320px; pointer-events: none; }
  .az-top-group { position: relative; display: flex; align-items: center; }
  .az-top-item { display: flex; align-items: center; gap: 7px; white-space: nowrap; background: none; border: 0; color: inherit; font-size: inherit; font-weight: inherit; padding: 0; }
  .az-top-item > svg:not(.az-chev) { width: 16px; height: 16px; }
  .az-top-sep { width: 1px; height: 16px; background: rgba(255,255,255,.45); margin: 0 18px; }

  .az-main { position: relative; z-index: 2; background: #fff; padding: 0 20px; box-shadow: 0 2px 10px rgba(0,0,0,.06); }
  .az-main-in { display: flex; align-items: center; height: 72px; }
  .az-logo { width: 92px; flex-shrink: 0; cursor: pointer; }
  .az-logo img { width: 100%; height: auto; display: block; }
  .az-main-sep { width: 1px; background: #d9dde1; flex-shrink: 0; }
  .az-logo-sep { height: 48px; margin: 0 28px; }

  .az-search { position: relative; flex: 1; max-width: 640px; }
  .az-search-form { display: flex; align-items: center; height: 44px; border: 1.5px solid var(--teal); border-radius: 999px; background: #fff; margin: 0; }
  .az-search-cat { display: flex; align-items: center; justify-content: space-between; gap: 6px; width: 160px; padding: 0 14px 0 18px; background: none; border: 0; font-size: 13px; font-weight: 500; color: #15181c; flex-shrink: 0; }
  .az-ellipsis { min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
  .az-search-sep { width: 1px; height: 22px; background: #cfd4d9; }
  .az-search-input { flex: 1; min-width: 0; border: 0; outline: 0; box-shadow: none; background: transparent; padding: 0 16px; font-size: 13.5px; color: #374151; }
  .az-search-form:focus-within { box-shadow: 0 0 0 3px rgba(10,165,187,.18); }
  .az-search-clear { background: none; border: 0; color: #9ca3af; padding: 0 8px; display: flex; }
  .az-search-btn { align-self: stretch; margin: -1.5px -1.5px -1.5px 0; width: 56px; border: 0; border-radius: 999px; background: var(--teal); color: #fff; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
  .az-search-btn svg { width: 19px; height: 19px; }

  .az-actions { display: flex; align-items: center; margin-left: auto; padding-left: 24px; }
  .az-action { display: flex; flex-direction: column; align-items: center; gap: 3px; min-width: 62px; background: none; border: 0; padding: 0; font-size: 12px; font-weight: 600; color: #15181c; }
  .az-action-icon { position: relative; display: flex; height: 30px; align-items: center; }
  .az-action-icon > svg { width: 24px; height: 24px; }
  .az-badge { position: absolute; top: 0; right: -9px; min-width: 16px; height: 16px; border-radius: 999px; padding: 0 3px; background: #e31b3d; color: #fff; font-size: 10px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  .az-act-sep { height: 42px; margin: 0 14px 0 8px; }
  .az-avatar { width: 30px; height: 30px; border-radius: 50%; background: var(--teal); color: #fff; display: flex; align-items: center; justify-content: center; }
  .az-avatar svg { width: 58%; height: 58%; }
  .az-action-label { display: flex; align-items: center; gap: 3px; }

  .az-nav-wrap { padding: 8px 20px 4px; }
  .az-nav { max-width: 1320px; margin: 0 auto; display: flex; align-items: center; height: 46px; border-radius: 999px; background: var(--teal); color: #fff; padding: 0 5px 0 20px; box-shadow: 0 4px 14px rgba(10,165,187,.22); font-size: 13px; font-weight: 600; }
  .az-nav-cat, .az-link { display: flex; align-items: center; background: none; border: 0; color: #fff; font-size: inherit; font-weight: inherit; white-space: nowrap; height: 100%; padding: 0; }
  .az-nav-cat { gap: 8px; }
  .az-burger { width: 20px; height: 20px; margin-right: 4px; }
  .az-nav-sep { width: 1px; height: 22px; background: rgba(255,255,255,.6); margin-left: 18px; }
  .az-links { flex: 1; display: flex; align-items: center; justify-content: space-around; height: 100%; padding: 0 12px; }
  .az-link { position: relative; gap: 6px; padding: 0 6px; }
  .az-link svg { width: 16px; height: 16px; }
  .az-link::after { content: ''; position: absolute; left: 0; right: 0; bottom: 4px; height: 3px; border-radius: 4px; background: #fff; opacity: 0; transition: opacity .15s; }
  .az-link:hover::after { opacity: .5; }
  .az-link.active::after { opacity: 1; }
  .az-login { display: flex; align-items: center; justify-content: center; gap: 7px; padding: 0 18px; height: 36px; border: 1.5px solid #fff; border-radius: 999px; background: transparent; color: #fff; font-size: inherit; font-weight: inherit; white-space: nowrap; transition: background .15s, color .15s; }
  .az-login svg { width: 16px; height: 16px; }
  .az-login:hover { background: #fff; color: var(--teal); }

  @media (max-width: 1199px) {
    .az-link svg { display: none; }
    .az-top { font-size: 11.5px; }
    .az-top-sep { margin: 0 11px; }
    .az-logo-sep { margin: 0 16px; }
    .az-actions { padding-left: 12px; }
  }

  /* Mobile / tablet */
  .az-m-strip { position: relative; z-index: 3; height: 30px; display: flex; align-items: center; justify-content: center; background: var(--teal); color: #fff; font-size: 11.5px; font-weight: 600; white-space: nowrap; }
  .az-m-main { position: relative; z-index: 2; display: flex; align-items: center; height: 58px; padding: 0 8px; gap: 4px; background: #fff; box-shadow: 0 1px 6px rgba(0,0,0,.07); }
  .az-m-btn { position: relative; width: 36px; height: 40px; display: flex; align-items: center; justify-content: center; background: none; border: 0; padding: 0; color: #15181c; flex-shrink: 0; }
  .az-m-logo { height: 38px; width: auto; cursor: pointer; }
  .az-m-icons { margin-left: auto; display: flex; align-items: center; }
  .az-m-badge { position: absolute; top: 3px; right: 0; min-width: 15px; height: 15px; border-radius: 999px; padding: 0 3px; background: #e31b3d; color: #fff; font-size: 9px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
  .az-m-avatar { width: 28px; height: 28px; border-radius: 50%; background: var(--teal); color: #fff; display: flex; align-items: center; justify-content: center; }
  .az-m-search { padding: 8px 12px 10px; background: #fff; box-shadow: 0 6px 10px rgba(0,0,0,.06); }
  .az-m-search input { font-size: 16px; min-width: 0; } /* 16px: iPhone par auto-zoom nahi hoga */
  .az-m-search input { height: 42px; border-color: var(--teal) !important; border-radius: 999px 0 0 999px !important; }
  .az-m-search button[type="submit"] { height: 42px; padding: 0 18px; background: var(--teal); border-radius: 0 999px 999px 0; }
  .az-m-search.az-hide:focus-within { transform: none; opacity: 1; visibility: visible; pointer-events: auto !important; }
  @media (min-width: 1024px) { .az-m-strip, .az-m-main, .az-m-search { display: none !important; } }

  .az-pop { position: absolute; top: calc(100% + 8px); background: #fff; color: #374151; border: 1px solid #e8e8e8; border-radius: 14px; box-shadow: 0 12px 40px rgba(0,0,0,.13); z-index: 9999; overflow: hidden; }
  .cat-drop-item:hover { background: #ecfbfd !important; color: #0891a5 !important; }
  .az-all-item { width: 100%; text-align: left; padding: 11px 16px; border: 0; border-bottom: 1px solid #f0f0f0; background: #fff; font-size: 13px; font-weight: 700; }

  @keyframes mobileMenuSlideIn {
    from { transform: translateX(-100%); opacity: 0; }
    to   { transform: translateX(0);    opacity: 1; }
  }
`;

// ─── Main Navbar ──────────────────────────────────────────────────────────────
const UserNavbar = () => {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [cartCount, setCartCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('userToken'));
  const [cartOpen, setCartOpen] = useState(false);
  const [catDropOpen, setCatDropOpen] = useState(false);

  // Mobile states
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const scrolledDown = useHideOnScroll();

  const navigate = useNavigate();
  const location = useLocation();
  const hasFetchedRef = useRef(false);

  useEffect(() => {
    setMobileMenuOpen(false);
    setCatDropOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!isLoggedIn) {
      hasFetchedRef.current = false;
      setCartCount(0);
      setWishlistCount(0);
      return;
    }
    if (hasFetchedRef.current) return;
    hasFetchedRef.current = true;

    fetchCart().then(data => {
      const total = (data?.items || []).reduce((sum, i) => sum + (i.quantity || 0), 0);
      setCartCount(total);
    }).catch(() => setCartCount(0));

    fetchWishlist().then(data => {
      setWishlistCount((data?.products || []).length);
    }).catch(() => setWishlistCount(0));
  }, [isLoggedIn]);

  const onCartUpdate = useCallback((e) => {
    const total = (e.detail?.items || []).reduce((sum, i) => sum + (i.quantity || 0), 0);
    setCartCount(total);
  }, []);

  const onWishlistUpdate = useCallback((e) => {
    setWishlistCount((e.detail?.products || []).length);
  }, []);

  useEffect(() => {
    window.addEventListener("cart-updated", onCartUpdate);
    window.addEventListener("wishlist-updated", onWishlistUpdate);
    return () => {
      window.removeEventListener("cart-updated", onCartUpdate);
      window.removeEventListener("wishlist-updated", onWishlistUpdate);
    };
  }, [onCartUpdate, onWishlistUpdate]);

  useEffect(() => {
    const handler = () => { setAuthMode('login'); setShowAuth(true); };
    window.addEventListener("open-login-modal", handler);
    return () => window.removeEventListener("open-login-modal", handler);
  }, []);

  const user = { name: 'John Doe', avatar: null };

  const openLogin = () => { setAuthMode('login'); setShowAuth(true); };

  const handleLoginSuccess = useCallback((token) => {
    localStorage.setItem('userToken', token);
    setIsLoggedIn(true);
    setShowAuth(false);
    navigate('/');
  }, [navigate]);

  const handleLogout = useCallback(() => {
    localStorage.removeItem('userToken');
    setIsLoggedIn(false);
    setShowDropdown(false);
    setMobileMenuOpen(false);
    setCartCount(0);
    setWishlistCount(0);
    navigate('/');
  }, [navigate]);

  const handleNavClick = useCallback((link) => {
    setMobileMenuOpen(false);
    if (!link.scrollTo) { navigate(link.to); return; }
    const scrollToSection = () => {
      const el = document.getElementById(link.scrollTo);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    if (location.pathname === link.to) {
      scrollToSection();
    } else {
      navigate(link.to);
      setTimeout(scrollToSection, 300);
    }
  }, [navigate, location.pathname]);

  // Category dropdown khula ho to nav bar hide nahi hoga
  const hideRow = scrolledDown && !catDropOpen;

  const handleAccountClick = () => {
    if (isLoggedIn) setShowDropdown(p => !p);
    else openLogin();
  };

  return (
    <>
      <style>{NAV_CSS}</style>

      <header className="az-navbar w-full sticky z-40">

        {/* ═══════════════ DESKTOP ═══════════════ */}
        <div className="az-desktop hidden lg:block">

          {/* Row 1: Top info strip */}
          <div className="az-top">
            <svg className="az-wave" viewBox="0 0 660 93" preserveAspectRatio="none" aria-hidden="true">
              <path d="M0 93C110 93 150 0 300 0H500C400 8 330 93 170 93Z" fill="#fff" opacity="0.1" />
              <path d="M45 93C170 85 190 10 330 5S520 40 660 0V30C560 75 470 45 360 55S230 93 150 93Z" fill="#35e0ee" opacity="0.35" />
            </svg>
            <div className="az-top-group">
              <span className="az-top-item"><TruckIcon />Free Delivery on Orders Over AED 100</span>
              <span className="az-top-sep" />
              <span className="az-top-item"><ShieldIcon />Secure Payments</span>
              <span className="az-top-sep" />
              <span className="az-top-item"><HeadsetIcon />24/7 Customer Support</span>
            </div>
            <div className="az-top-group">
              <button type="button" className="az-top-item"><Globe />English<ChevronDown className="az-chev" /></button>
              <span className="az-top-sep" />
              <button type="button" className="az-top-item"><PinIcon />UAE<ChevronDown className="az-chev" /></button>
            </div>
          </div>

          {/* Row 2: Logo | Search | Wishlist · Cart · Account */}
          <div className="az-main">
            <div className="az-container az-main-in">
            <div className="az-logo" onClick={() => navigate('/')}>
              <img src={LOGO} alt="A2Z Trading LLC" />
            </div>
            <span className="az-main-sep az-logo-sep" />

            <SearchBar />

            <div className="az-actions">
              <button type="button" className="az-action" onClick={() => navigate('/user/wishlist')}>
                <span className="az-action-icon">
                  <Heart strokeWidth={2.2} />
                  <span className="az-badge">{wishlistCount}</span>
                </span>
                Wishlist
              </button>
              <button type="button" className="az-action" onClick={() => setCartOpen(true)}>
                <span className="az-action-icon">
                  <ShoppingCart strokeWidth={2.2} />
                  <span className="az-badge">{cartCount}</span>
                </span>
                Cart
              </button>
              <span className="az-main-sep az-act-sep" />
              <div style={{ position: 'relative' }}>
                <button type="button" className="az-action" onClick={handleAccountClick}>
                  <span className="az-avatar"><AvatarIcon /></span>
                  <span className="az-action-label">Account<ChevronDown className="az-chev" /></span>
                </button>
                {showDropdown && isLoggedIn && (
                  <div className="absolute right-0 top-full mt-2 bg-white border border-gray-100 rounded-xl shadow-lg w-44 py-2 z-50">
                    <button onClick={() => { navigate('/user/userDashboard'); setShowDropdown(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-cyan-50 hover:text-cyan-600 transition flex items-center gap-2">
                      <User size={15} /> Dashboard
                    </button>
                    <hr className="my-1 border-gray-100" />
                    <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition flex items-center gap-2">
                      <LogOut size={15} /> Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
          </div>

          {/* Row 3: Teal pill nav */}
          <div className={`az-nav-wrap az-drop${hideRow ? ' az-hide' : ''}`}>
            <div className="az-nav">
              <div style={{ position: 'relative', height: '100%' }}>
                <button type="button" className="az-nav-cat" onClick={() => setCatDropOpen(p => !p)}>
                  <Menu className="az-burger" strokeWidth={2.8} />
                  All Categories
                  <ChevronDown className="az-chev" style={{ transform: catDropOpen ? 'rotate(180deg)' : 'none' }} />
                </button>
                {catDropOpen && (
                  <>
                    <div style={{ position: 'fixed', inset: 0, zIndex: 39 }} onClick={() => setCatDropOpen(false)} />
                    <div className="az-pop" style={{ left: 0, width: 240, zIndex: 40 }}>
                      <CatDropList onClose={() => setCatDropOpen(false)} />
                    </div>
                  </>
                )}
              </div>

              <span className="az-nav-sep" />

              <nav className="az-links">
                {NAV_LINKS.map((link) => {
                  const Icon = link.icon;
                  const active = !link.scrollTo && location.pathname === link.to;
                  return (
                    <button key={link.label} type="button" onClick={() => handleNavClick(link)}
                      className={`az-link${active ? ' active' : ''}`} aria-current={active ? 'page' : undefined}>
                      <Icon />{link.label}
                    </button>
                  );
                })}
              </nav>

              <button type="button" className="az-login" onClick={isLoggedIn ? handleLogout : openLogin}>
                {isLoggedIn ? <><LogOut />Logout</> : <><LogIn />Login / Register</>}
              </button>
            </div>
          </div>
        </div>

        {/* ═══════════════ MOBILE / TABLET HEADER ═══════════════ */}
        <div className="az-m-strip lg:hidden">Free Delivery on Orders Over AED 100</div>

        <div className="az-m-main lg:hidden">
          <button type="button" onClick={() => { setMobileMenuOpen(true); setShowDropdown(false); }} className="az-m-btn" aria-label="Open menu">
            <Menu size={24} />
          </button>
          <img src={LOGO} alt="A2Z Trading LLC" className="az-m-logo" onClick={() => navigate('/')} />
          <div className="az-m-icons">
            <button type="button" onClick={() => navigate('/user/wishlist')} className="az-m-btn" aria-label="Wishlist">
              <Heart size={22} />
              <span className="az-m-badge">{wishlistCount}</span>
            </button>
            <button type="button" onClick={() => setCartOpen(true)} className="az-m-btn" aria-label="Cart">
              <ShoppingCart size={22} />
              <span className="az-m-badge">{cartCount}</span>
            </button>
            <button type="button" onClick={handleAccountClick} className="az-m-btn" aria-label="Account">
              <span className="az-m-avatar"><AvatarIcon width="17" height="17" /></span>
            </button>
          </div>
        </div>

        {/* Mobile search: niche scroll par hide, upar scroll par wapas */}
        <div className={`az-m-search az-drop lg:hidden${hideRow ? ' az-hide' : ''}`}>
          <SearchBar isMobile={true} />
        </div>

        {/* Mobile user dropdown */}
        {showDropdown && isLoggedIn && (
          <div className="lg:hidden absolute right-4 top-[88px] bg-white border border-gray-100 rounded-xl shadow-lg w-44 py-2 z-[200]">
            <button onClick={() => { navigate('/user/userDashboard'); setShowDropdown(false); }} className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-cyan-50 hover:text-cyan-600 transition flex items-center gap-2">
              <User size={15} /> Dashboard
            </button>
            <hr className="my-1 border-gray-100" />
            <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition flex items-center gap-2">
              <LogOut size={15} /> Logout
            </button>
          </div>
        )}
      </header>

      {/* ═══════════════ MOBILE SLIDE-IN DRAWER ═══════════════ */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-[200] lg:hidden" style={{ top: 0 }}>
          <div className="absolute inset-0 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
          <div className="absolute left-0 top-0 h-full w-72 bg-white shadow-2xl flex flex-col" style={{ animation: 'mobileMenuSlideIn 0.25s ease' }}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-cyan-50">
              <div className="cursor-pointer" onClick={() => { navigate('/'); setMobileMenuOpen(false); }}>
                <img src={LOGO} alt="A2Z Trading LLC" className="h-9 w-auto object-contain" />
              </div>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1 text-gray-500 hover:text-gray-700"><X size={20} /></button>
            </div>

            <nav className="flex flex-col py-3 flex-1 overflow-y-auto">
              {NAV_LINKS.map((link) => {
                if (link.scrollTo) {
                  return (
                    <button key={link.label} onClick={() => handleNavClick(link)} className="text-left px-5 py-3 text-sm font-medium text-gray-700 hover:bg-cyan-50 hover:text-cyan-600 transition border-none bg-transparent">
                      {link.label}
                    </button>
                  );
                }
                return (
                  <NavLink key={link.label} to={link.to} onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) => `px-5 py-3 text-sm font-medium transition ${isActive ? 'text-cyan-600 font-semibold bg-cyan-50' : 'text-gray-700 hover:bg-cyan-50 hover:text-cyan-600'}`}>
                    {link.label}
                  </NavLink>
                );
              })}
            </nav>

            <div className="border-t border-gray-100 px-5 py-4 bg-gray-50">
              {isLoggedIn ? (
                <div className="flex flex-col gap-2">
                  <button onClick={() => { navigate('/user/userDashboard'); setMobileMenuOpen(false); }} className="flex items-center gap-2 text-sm text-gray-700 hover:text-cyan-600 py-2 transition">
                    <User size={16} /> Dashboard
                  </button>
                  <button onClick={handleLogout} className="flex items-center gap-2 text-sm text-red-500 hover:text-red-600 py-2 transition">
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              ) : (
                <button onClick={() => { openLogin(); setMobileMenuOpen(false); }} className="w-full bg-cyan-500 hover:bg-cyan-600 text-white text-sm font-semibold rounded-lg py-2.5 transition flex items-center justify-center gap-2">
                  <User size={16} /> Login / Register
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {showAuth && (
        <AuthModal mode={authMode} onClose={() => setShowAuth(false)} onLoginSuccess={handleLoginSuccess} />
      )}

      {showDropdown && (
        <div className="fixed inset-0 z-30" onClick={() => setShowDropdown(false)} />
      )}

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
};

export default UserNavbar;