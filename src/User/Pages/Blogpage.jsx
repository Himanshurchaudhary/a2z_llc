// src/Pages/BlogPage.jsx
import { useState, useEffect, useCallback, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import {
  Search,
  SlidersHorizontal,
  X,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Tag,
} from "lucide-react";

const API_BASE = import.meta.env.VITE_API_URL;
const BLOG_API = `${API_BASE}/api/blog`;
const CAT_API = `${API_BASE}/api/Category/all`;

// ─── Responsive hook ──────────────────────────────────────────────────────────
function useIsMobile(breakpoint = 768) {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < breakpoint);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, [breakpoint]);
  return isMobile;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function formatDate(d) {
  if (!d) return "";
  try {
    return new Date(d).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return d;
  }
}

function getCategoryName(blog, categories) {
  if (!blog.category) return "";
  if (typeof blog.category === "object") return blog.category.name || "";
  const found = categories.find((c) => c.id === blog.category);
  return found ? found.name : "";
}

function getCategoryId(blog) {
  if (!blog.category) return null;
  if (typeof blog.category === "object") return blog.category.id;
  return blog.category;
}

function stripHtml(str) {
  return (str || "").replace(/<[^>]+>/g, "");
}

function getAuthor(blog) {
  if (typeof blog.author === "object") return blog.author?.name || "Admin";
  return blog.author || "Admin";
}

// ─── Thumbnail with fallback ──────────────────────────────────────────────────
function Thumbnail({ src, alt, className }) {
  const [error, setError] = useState(false);
  if (!src || error) {
    return <div className={`bp-noimg ${className || ""}`}>No image</div>;
  }
  return (
    <img
      src={src}
      alt={alt || ""}
      className={className}
      loading="lazy"
      onError={() => setError(true)}
    />
  );
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function SidebarContent({
  categories,
  blogs,
  filteredCat,
  search,
  tags,
  onFilterCat,
  onSearch,
  onFilterTag,
  onOpenBlog,
  onAfterPick,
}) {
  const latest = blogs.slice(0, 5);

  return (
    <>
      <section className="bp-card">
        <h3 className="bp-card-title">Categories</h3>
        <ul className="bp-cats">
          <li>
            <button
              type="button"
              className={`bp-cat ${filteredCat === null ? "on" : ""}`}
              onClick={() => {
                onFilterCat(null);
                onAfterPick();
              }}
            >
              All
            </button>
          </li>
          {categories.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                className={`bp-cat ${filteredCat === c.id ? "on" : ""}`}
                onClick={() => {
                  onFilterCat(c.id);
                  onAfterPick();
                }}
              >
                {c.name}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="bp-card">
        <h3 className="bp-card-title">Search</h3>
        <label className="bp-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search articles"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
            aria-label="Search articles"
          />
        </label>
      </section>

      {latest.length > 0 && (
        <section className="bp-card">
          <h3 className="bp-card-title">Latest posts</h3>
          <div className="bp-latest">
            {latest.map((b) => (
              <button
                type="button"
                key={b.id}
                className="bp-latest-item"
                onClick={() => {
                  onOpenBlog(b.id);
                  onAfterPick();
                }}
              >
                <Thumbnail src={b.thumbnail} alt={b.title} className="bp-latest-thumb" />
                <span className="bp-latest-text">
                  <span className="bp-latest-title">{b.title}</span>
                  <span className="bp-latest-date">{formatDate(b.createdAt)}</span>
                </span>
              </button>
            ))}
          </div>
        </section>
      )}

      {tags.length > 0 && (
        <section className="bp-card">
          <h3 className="bp-card-title">Tags</h3>
          <div className="bp-tags">
            {tags.map((t) => (
              <button
                type="button"
                key={t}
                className="bp-tag"
                onClick={() => {
                  onFilterTag(t);
                  onAfterPick();
                }}
              >
                {t}
              </button>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

// ─── Blog card ────────────────────────────────────────────────────────────────
function BlogCard({ blog, categories, onOpen, isMobile }) {
  const cat = getCategoryName(blog, categories);
  const excerpt = stripHtml(blog.description);
  const limit = isMobile ? 110 : 180;

  return (
    <article className="bp-post" onClick={() => onOpen(blog.id)}>
      <div className="bp-post-media">
        <Thumbnail src={blog.thumbnail} alt={blog.title} className="bp-post-img" />
      </div>
      <div className="bp-post-body">
        <div className="bp-post-meta">
          {cat && <span className="bp-post-cat">{cat}</span>}
          <span>{formatDate(blog.createdAt)}</span>
        </div>
        <h2 className="bp-post-title">{blog.title}</h2>
        <p className="bp-post-excerpt">
          {excerpt.slice(0, limit)}
          {excerpt.length > limit ? "…" : ""}
        </p>
        <span className="bp-post-more">
          Read article <ArrowRight size={14} />
        </span>
      </div>
    </article>
  );
}

// ─── Blog detail ──────────────────────────────────────────────────────────────
function BlogDetail({ blog, blogs, categories, onBack, onOpen, isMobile }) {
  const idx = blogs.findIndex((b) => b.id === blog.id);
  const prev = idx > 0 ? blogs[idx - 1] : null;
  const next = idx >= 0 && idx < blogs.length - 1 ? blogs[idx + 1] : null;
  const cat = getCategoryName(blog, categories);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [blog.id]);

  return (
    <article className="bp-detail">
      <button type="button" className="bp-back" onClick={onBack}>
        <ArrowLeft size={16} /> Back to all articles
      </button>

      <div className="bp-detail-hero">
        <Thumbnail src={blog.thumbnail} alt={blog.title} className="bp-detail-img" />
      </div>

      <div className="bp-detail-card">
        <div className="bp-detail-meta">
          {cat && <span className="bp-post-cat">{cat}</span>}
          <span className="bp-dot" />
          <span>{getAuthor(blog)}</span>
          <span className="bp-dot" />
          <span>{formatDate(blog.createdAt)}</span>
        </div>

        <h1 className="bp-detail-title">{blog.title}</h1>

        <div
          className="bp-detail-body"
          dangerouslySetInnerHTML={{ __html: blog.description || "" }}
        />

        {(blog.tags || []).length > 0 && (
          <div className="bp-detail-tags">
            <Tag size={14} />
            {blog.tags.map((t) => (
              <span key={t} className="bp-tag static">
                {t}
              </span>
            ))}
          </div>
        )}
      </div>

      {(prev || next) && (
        <nav className="bp-pn" aria-label="Post navigation">
          <button
            type="button"
            className="bp-pn-item"
            disabled={!prev}
            onClick={() => prev && onOpen(prev.id)}
          >
            <span className="bp-pn-dir">
              <ArrowLeft size={14} /> Previous
            </span>
            <span className="bp-pn-title">{prev ? prev.title : "No previous article"}</span>
          </button>
          <button
            type="button"
            className="bp-pn-item right"
            disabled={!next}
            onClick={() => next && onOpen(next.id)}
          >
            <span className="bp-pn-dir">
              Next <ArrowRight size={14} />
            </span>
            <span className="bp-pn-title">{next ? next.title : "No next article"}</span>
          </button>
        </nav>
      )}
    </article>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function BlogPage() {
  const isMobile = useIsMobile(768);

  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedBlog, setSelectedBlog] = useState(null);
  const [search, setSearch] = useState("");
  const [filteredCat, setFilteredCat] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [blogsRes, catsRes] = await Promise.all([
          fetch(`${BLOG_API}/all`),
          fetch(CAT_API),
        ]);
        if (!blogsRes.ok) throw new Error(`Blog API error: ${blogsRes.status}`);
        if (!catsRes.ok) throw new Error(`Category API error: ${catsRes.status}`);
        const blogsData = await blogsRes.json();
        const catsData = await catsRes.json();
        setBlogs(blogsData.blogs || []);
        setCategories(catsData.categories || catsData || []);
        setError(null);
      } catch (e) {
        setError(e.message || "Failed to load blog data.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const tags = useMemo(() => {
    const set = new Set();
    blogs.forEach((b) => (b.tags || []).forEach((t) => set.add(t)));
    return [...set];
  }, [blogs]);

  const activeBlogs = useMemo(() => blogs.filter((b) => b.isActive !== false), [blogs]);

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return activeBlogs.filter((b) => {
      if (filteredCat && getCategoryId(b) !== filteredCat) return false;
      if (!q) return true;
      return (
        (b.title || "").toLowerCase().includes(q) ||
        stripHtml(b.description).toLowerCase().includes(q) ||
        (b.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [activeBlogs, filteredCat, search]);

  const handleOpenBlog = useCallback(
    (id) => {
      const blog = blogs.find((b) => b.id === id);
      if (blog) setSelectedBlog(blog);
    },
    [blogs]
  );

  const handleBack = useCallback(() => setSelectedBlog(null), []);

  const handleFilterCat = useCallback((id) => {
    setFilteredCat(id);
    setSelectedBlog(null);
  }, []);

  const handleFilterTag = useCallback((tag) => {
    setSearch(tag);
    setSelectedBlog(null);
  }, []);

  const sidebarProps = {
    categories,
    blogs: activeBlogs,
    filteredCat,
    search,
    tags,
    onFilterCat: handleFilterCat,
    onSearch: (v) => {
      setSearch(v);
      setSelectedBlog(null);
    },
    onFilterTag: handleFilterTag,
    onOpenBlog: handleOpenBlog,
  };

  const headingText = selectedBlog
    ? "Article"
    : filteredCat
    ? categories.find((c) => c.id === filteredCat)?.name || "Blog"
    : "Blog";

  const activeCount = (filteredCat ? 1 : 0) + (search ? 1 : 0);

  return (
    <>
      <Helmet>
        <title>Blog - CPNA Food Stuff | Fresh Grocery Tips & Farming Stories</title>
        <meta
          name="description"
          content="Read the latest blogs from CPNA Food Stuff: fresh grocery tips, farming stories and healthy living guides."
        />
        <link rel="canonical" href="https://shop.cpnafoods.com/user/blog" />
      </Helmet>

      <style>{CSS}</style>

      <div className="bp">
        <header className="bp-top">
          <div className="bp-top-in">
            <div>
              <h1>{headingText}</h1>
              <p>
                {loading
                  ? "Loading articles..."
                  : `${filteredBlogs.length} ${filteredBlogs.length === 1 ? "article" : "articles"}`}
              </p>
            </div>
            {isMobile && (
              <button
                type="button"
                className="bp-filter-btn"
                onClick={() => setDrawerOpen(true)}
                aria-label="Open filters"
              >
                <SlidersHorizontal size={16} />
                Filters
                {activeCount > 0 && <b>{activeCount}</b>}
              </button>
            )}
          </div>
        </header>

        {error && <div className="bp-error">{error}</div>}

        <div className="bp-layout">
          <main className="bp-main">
            {loading ? (
              <div className="bp-loading">
                <span className="bp-spinner" />
                Loading...
              </div>
            ) : selectedBlog ? (
              <BlogDetail
                blog={selectedBlog}
                blogs={filteredBlogs}
                categories={categories}
                onBack={handleBack}
                onOpen={handleOpenBlog}
                isMobile={isMobile}
              />
            ) : filteredBlogs.length === 0 ? (
              <div className="bp-empty">
                <h3>No articles found</h3>
                <p>Try a different search or category.</p>
              </div>
            ) : (
              <div className="bp-list">
                {filteredBlogs.map((b) => (
                  <BlogCard
                    key={b.id}
                    blog={b}
                    categories={categories}
                    onOpen={handleOpenBlog}
                    isMobile={isMobile}
                  />
                ))}
              </div>
            )}
          </main>

          {!isMobile && (
            <aside className="bp-side">
              <SidebarContent
                {...sidebarProps}
                onAfterPick={() => {}}
              />
            </aside>
          )}
        </div>

        {isMobile && (
          <>
            <div
              className={`bp-scrim ${drawerOpen ? "on" : ""}`}
              onClick={() => setDrawerOpen(false)}
              aria-hidden="true"
            />
            <div className={`bp-drawer ${drawerOpen ? "on" : ""}`} role="dialog" aria-modal="true">
              <div className="bp-drawer-head">
                <strong>Filters</strong>
                <button
                  type="button"
                  className="bp-icon-btn"
                  onClick={() => setDrawerOpen(false)}
                  aria-label="Close filters"
                >
                  <X size={18} />
                </button>
              </div>
              <div className="bp-drawer-body">
                <SidebarContent
                  {...sidebarProps}
                  onAfterPick={() => setDrawerOpen(false)}
                />
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Figtree:wght@400;500;600;700&display=swap');

.bp {
  --ink:#0b2a33; --teal:#0aa5bb; --teal-d:#078a9c; --teal-soft:#e9f6f8;
  --saffron:#ffb41f; --bg:#f5f7f7; --line:#e3e9ea;
  --muted:#5f7379; --danger:#d9434a;
  font-family:'Figtree',system-ui,sans-serif; color:var(--ink); background:var(--bg);
  min-height:100vh; padding-bottom:56px;
}
.bp *, .bp *::before, .bp *::after { box-sizing:border-box; }
.bp button, .bp input { font:inherit; color:inherit; }
.bp button { cursor:pointer; }
.bp h1, .bp h2, .bp h3 { font-family:'Bricolage Grotesque','Figtree',sans-serif; margin:0; }
.bp img { display:block; width:100%; height:100%; object-fit:cover; }
.bp :focus-visible { outline:2px solid var(--teal); outline-offset:2px; }

/* Top bar */
.bp-top { background:#fff; border-bottom:1px solid var(--line); padding:20px 16px; }
.bp-top-in { max-width:1200px; margin:0 auto; display:flex; justify-content:space-between; align-items:flex-end; gap:12px; }
.bp-top h1 { font-size:24px; font-weight:800; letter-spacing:-.01em; }
.bp-top p { margin:4px 0 0; font-size:14px; color:var(--muted); }
.bp-filter-btn {
  display:inline-flex; align-items:center; gap:8px; height:38px; padding:0 12px;
  border:1px solid var(--line); border-radius:8px; background:#fff; font-weight:600; font-size:14px;
}
.bp-filter-btn b { background:var(--ink); color:#fff; border-radius:999px; padding:0 7px; font-size:12px; line-height:19px; }

.bp-error {
  max-width:1200px; margin:16px auto 0; padding:10px 14px; border-radius:8px;
  background:#fff0f1; color:var(--danger); border:1px solid #f7cdd0; font-size:14px;
}

/* Layout */
.bp-layout { max-width:1200px; margin:0 auto; padding:24px 16px; display:flex; gap:24px; align-items:flex-start; }
.bp-main { flex:1; min-width:0; }
.bp-side { width:280px; flex:none; display:flex; flex-direction:column; gap:14px; position:sticky; top:16px; }

/* Sidebar cards */
.bp-card { background:#fff; border:1px solid var(--line); border-radius:12px; padding:16px; }
.bp-card-title { font-size:15px; font-weight:700; margin-bottom:12px; }
.bp-cats { list-style:none; margin:0; padding:0; display:grid; gap:2px; }
.bp-cat {
  width:100%; text-align:left; padding:8px 10px; border:0; border-radius:8px;
  background:transparent; font-size:14px; color:var(--muted); font-weight:500;
}
.bp-cat:hover { background:var(--bg); color:var(--ink); }
.bp-cat.on { background:var(--ink); color:#fff; font-weight:600; }

.bp-search {
  display:flex; align-items:center; gap:8px; height:42px; padding:0 12px;
  border:1px solid var(--line); border-radius:8px; background:#fff; color:var(--muted);
}
.bp-search:focus-within { border-color:var(--teal); }
.bp-search input { flex:1; min-width:0; border:0; outline:none; background:transparent; font-size:14px; color:var(--ink); }

.bp-latest { display:grid; gap:4px; }
.bp-latest-item {
  display:flex; gap:10px; align-items:center; width:100%; padding:6px; border:0; border-radius:8px;
  background:transparent; text-align:left;
}
.bp-latest-item:hover { background:var(--bg); }
.bp-latest-thumb { width:56px; height:48px; border-radius:6px; flex:none; overflow:hidden; }
.bp-latest-text { display:flex; flex-direction:column; gap:3px; min-width:0; }
.bp-latest-title {
  font-size:13px; font-weight:600; line-height:1.35;
  display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden;
}
.bp-latest-date { font-size:12px; color:var(--muted); }

.bp-tags { display:flex; flex-wrap:wrap; gap:6px; }
.bp-tag {
  height:30px; padding:0 10px; border-radius:6px; border:1px solid var(--line);
  background:#fff; font-size:12px; font-weight:600; color:var(--muted);
}
.bp-tag:hover { border-color:var(--teal); color:var(--teal-d); }
.bp-tag.static { cursor:default; }
.bp-tag.static:hover { border-color:var(--line); color:var(--muted); }

/* Post list */
.bp-list { display:flex; flex-direction:column; gap:14px; }
.bp-post {
  display:flex; background:#fff; border:1px solid var(--line); border-radius:12px; overflow:hidden;
  cursor:pointer; transition:border-color .2s, box-shadow .2s;
}
.bp-post:hover { border-color:#c9dadd; box-shadow:0 6px 18px -12px rgba(11,42,51,.35); }
.bp-post-media { width:260px; flex:none; background:var(--teal-soft); aspect-ratio:auto; min-height:180px; }
.bp-post-img { position:absolute; inset:0; }
.bp-post-media { position:relative; }
.bp-post-body { flex:1; min-width:0; padding:22px 24px; display:flex; flex-direction:column; gap:8px; }
.bp-post-meta { display:flex; align-items:center; gap:10px; font-size:12px; color:var(--muted); flex-wrap:wrap; }
.bp-post-cat {
  font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.05em;
  color:var(--teal-d); background:var(--teal-soft); padding:3px 8px; border-radius:5px;
}
.bp-post-title { font-size:20px; font-weight:700; line-height:1.3; }
.bp-post-excerpt { margin:0; font-size:14px; line-height:1.6; color:var(--muted); flex:1; }
.bp-post-more {
  display:inline-flex; align-items:center; gap:6px; margin-top:4px;
  font-size:14px; font-weight:700; color:var(--teal-d);
}

.bp-noimg {
  position:absolute; inset:0; display:grid; place-items:center;
  background:var(--teal-soft); color:var(--muted); font-size:13px; font-weight:600;
}
.bp-latest-thumb.bp-noimg { position:relative; }

/* Detail */
.bp-back {
  display:inline-flex; align-items:center; gap:6px; height:36px; padding:0 10px; margin-bottom:14px;
  border:0; background:none; color:var(--muted); font-weight:600; font-size:14px; border-radius:8px;
}
.bp-back:hover { background:#fff; color:var(--ink); }
.bp-detail-hero { position:relative; aspect-ratio:16/8; border-radius:12px; overflow:hidden; background:var(--teal-soft); }
.bp-detail-img { position:absolute; inset:0; }
.bp-detail-hero .bp-noimg { position:absolute; inset:0; }
.bp-detail-card {
  background:#fff; border:1px solid var(--line); border-radius:12px; padding:28px; margin-top:14px;
}
.bp-detail-meta {
  display:flex; align-items:center; gap:10px; flex-wrap:wrap; font-size:13px; color:var(--muted); margin-bottom:12px;
}
.bp-dot { width:4px; height:4px; border-radius:50%; background:#c4cfd2; }
.bp-detail-title { font-size:30px; font-weight:800; line-height:1.2; letter-spacing:-.01em; margin-bottom:20px; }
.bp-detail-body { font-size:16px; line-height:1.75; color:#2e4a52; }
.bp-detail-body img { max-width:100%; height:auto; border-radius:8px; }
.bp-detail-body h2, .bp-detail-body h3 { margin:1.4em 0 .5em; font-size:1.3em; }
.bp-detail-body p { margin:0 0 1em; }
.bp-detail-tags {
  display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-top:22px; padding-top:18px; border-top:1px solid var(--line);
  color:var(--muted);
}

.bp-pn { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin-top:14px; }
.bp-pn-item {
  display:flex; flex-direction:column; align-items:flex-start; gap:6px; text-align:left;
  padding:16px; border:1px solid var(--line); border-radius:12px; background:#fff; min-height:86px;
}
.bp-pn-item.right { align-items:flex-end; text-align:right; }
.bp-pn-item:hover:not(:disabled) { border-color:var(--teal); }
.bp-pn-item:disabled { opacity:.5; cursor:not-allowed; }
.bp-pn-dir { display:inline-flex; align-items:center; gap:6px; font-size:12px; font-weight:700; color:var(--teal-d); text-transform:uppercase; letter-spacing:.04em; }
.bp-pn-title { font-size:14px; font-weight:600; line-height:1.4; }

/* States */
.bp-loading { display:flex; align-items:center; justify-content:center; gap:10px; padding:80px 0; color:var(--muted); font-size:14px; }
.bp-spinner {
  width:18px; height:18px; border:2px solid var(--line); border-top-color:var(--teal);
  border-radius:50%; animation:bp-spin .7s linear infinite;
}
.bp-empty { text-align:center; padding:56px 20px; background:#fff; border:1px solid var(--line); border-radius:12px; }
.bp-empty h3 { font-size:19px; font-weight:800; }
.bp-empty p { margin:6px 0 0; color:var(--muted); font-size:14px; }

/* Mobile drawer */
.bp-scrim { position:fixed; inset:0; z-index:998; background:rgba(11,42,51,.45); opacity:0; pointer-events:none; transition:opacity .2s; }
.bp-scrim.on { opacity:1; pointer-events:auto; }
.bp-drawer {
  position:fixed; top:0; right:0; bottom:0; z-index:999; width:88vw; max-width:340px;
  background:var(--bg); transform:translateX(102%); transition:transform .3s ease;
  display:flex; flex-direction:column;
}
.bp-drawer.on { transform:translateX(0); }
.bp-drawer-head {
  display:flex; justify-content:space-between; align-items:center; padding:14px 16px;
  background:#fff; border-bottom:1px solid var(--line);
}
.bp-drawer-head strong { font-family:'Bricolage Grotesque',sans-serif; font-size:17px; }
.bp-drawer-body { padding:14px; overflow-y:auto; display:flex; flex-direction:column; gap:12px; }
.bp-icon-btn { width:36px; height:36px; border:0; border-radius:8px; background:var(--bg); display:grid; place-items:center; }

@keyframes bp-spin { to { transform:rotate(360deg); } }

/* Responsive */
@media (max-width:1024px) {
  .bp-side { width:250px; }
  .bp-post-media { width:220px; }
}
@media (max-width:767px) {
  .bp-top { padding:16px 12px; }
  .bp-top h1 { font-size:20px; }
  .bp-layout { display:block; padding:12px; }
  .bp-side { display:none; }
  .bp-post { flex-direction:column; }
  .bp-post-media { width:100%; min-height:0; aspect-ratio:16/10; }
  .bp-post-body { padding:16px; }
  .bp-post-title { font-size:18px; }
  .bp-post-excerpt { font-size:13px; }
  .bp-detail-card { padding:18px; }
  .bp-detail-title { font-size:22px; }
  .bp-detail-body { font-size:15px; }
  .bp-detail-hero { aspect-ratio:16/10; }
  .bp-pn { grid-template-columns:1fr; }
  .bp-pn-item.right { align-items:flex-start; text-align:left; }
}

@media (prefers-reduced-motion: reduce) {
  .bp *, .bp *::before, .bp *::after { animation:none !important; transition:none !important; }
}
`;