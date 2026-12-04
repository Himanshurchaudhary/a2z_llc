// src/Pages/UserDashboard.jsx
import { useState, useEffect, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import ChangePasswordTab from "../Pages/Changepasswordtab";
import UserSupportTicket from "../Pages/Usersupportticket";
import UserProfile from "../Pages/Userprofile";
import OrderHistoryTab from "./Orderhistorytab";
import {
  LayoutDashboard,
  Package,
  Heart,
  User,
  MapPin,
  LifeBuoy,
  Lock,
  LogOut,
  ShoppingBag,
  ShoppingCart,
  Plus,
  Pencil,
  Trash2,
  Home,
  Briefcase,
  Menu,
  X,
  Loader2,
  Ticket,
  ChevronRight,
  ArrowRight,
  Crosshair,
  AlertCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;
const getToken = () => localStorage.getItem("userToken");
const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

const getJSON = async (path) => (await fetch(`${API_URL}${path}`, { headers: authHeaders() })).json();
const sendJSON = async (path, method, body) =>
  (
    await fetch(`${API_URL}${path}`, {
      method,
      headers: authHeaders(),
      body: body ? JSON.stringify(body) : undefined,
    })
  ).json();

const fetchCart = () => getJSON("/api/cart");
const fetchWishlist = () => getJSON("/api/wishlist");
const fetchOrders = () => getJSON("/api/orders/my");
const fetchProfile = () => getJSON("/api/user/me");
const fetchRecentlyViewed = () => getJSON("/api/user/recently-viewed").catch(() => ({ products: [] }));
const fetchAddresses = () => getJSON("/api/address");
const apiAddAddress = (data) => sendJSON("/api/address", "POST", data);
const apiUpdateAddress = (id, data) => sendJSON(`/api/address/${id}`, "PUT", data);
const apiDeleteAddress = (id) => sendJSON(`/api/address/${id}`, "DELETE");
const apiSetDefaultAddress = (id) => sendJSON(`/api/address/${id}/set-default`, "PATCH");

const apiUpdateCartItem = async (productId, quantity) => {
  const data = await sendJSON(`/api/cart/update/${productId}`, "PUT", { quantity });
  window.dispatchEvent(new CustomEvent("cart-updated", { detail: data }));
  return data;
};
const apiRemoveFromCart = async (productId) => {
  const data = await sendJSON(`/api/cart/remove/${productId}`, "DELETE");
  window.dispatchEvent(new CustomEvent("cart-updated", { detail: data }));
  return data;
};
const apiAddToCart = async (productId, quantity = 1) => {
  const data = await sendJSON(`/api/cart/add`, "POST", { productId, quantity });
  window.dispatchEvent(new CustomEvent("cart-updated", { detail: data }));
  return data;
};
const apiRemoveFromWishlist = async (productId) => {
  const data = await sendJSON(`/api/wishlist/remove/${productId}`, "DELETE");
  window.dispatchEvent(new CustomEvent("wishlist-updated", { detail: data }));
  return data;
};

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(
    typeof window !== "undefined" ? window.innerWidth < 768 : false
  );
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler);
  }, []);
  return isMobile;
};

const money = (n) => `AED ${Number(n || 0).toFixed(2)}`;

const priceOf = (p) => Number(p.sellingPrice ?? p.discountPrice ?? p.price ?? 0);
const oldPriceOf = (p) => Number(p.mrp ?? p.oldPrice ?? p.buyingPrice ?? 0);
const discountOf = (oldP, p) => (oldP > p && oldP > 0 ? Math.round((1 - p / oldP) * 100) : 0);

const imageOf = (p) => p.thumbnail || p.image || p.images?.[0] || p.additionalImages?.[0] || null;

const ADDRESS_TYPE_ICON = { Home: Home, Work: Briefcase, Other: MapPin };

const navItems = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: Package },
  { id: "wishlist", label: "Wishlist", icon: Heart },
  { id: "profile", label: "Profile", icon: User },
  { id: "address", label: "Addresses", icon: MapPin },
  { id: "support", label: "Support", icon: LifeBuoy },
  { id: "password", label: "Password", icon: Lock },
];

const EMPTY_FORM = {
  name: "",
  phone: "",
  altPhone: "",
  pincode: "",
  state: "",
  city: "",
  house: "",
  road: "",
  landmark: "",
  type: "Home",
  isDefault: false,
};

const Avatar = ({ src, size = 64 }) => (
  <div className="ud-avatar" style={{ width: size, height: size }}>
    {src ? <img src={src} alt="" /> : <User size={size * 0.42} />}
  </div>
);

const StatCard = ({ value, label, icon: Icon }) => (
  <div className="ud-stat">
    <span className="ud-stat-ico">
      <Icon size={18} />
    </span>
    <div>
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  </div>
);

const Skel = ({ w = "100%", h = 12 }) => <span className="ud-skel" style={{ width: w, height: h }} />;

const Empty = ({ icon: Icon, title, text, action }) => (
  <div className="ud-empty">
    <span className="ud-empty-ico">
      <Icon size={26} />
    </span>
    <h3>{title}</h3>
    {text && <p>{text}</p>}
    {action}
  </div>
);

const CartRow = ({ item, onQty, onRemove }) => {
  const p = item.product || item;
  const price = priceOf(p);
  const oldP = oldPriceOf(p);
  const disc = discountOf(oldP, price);
  const qty = item.quantity || 1;
  return (
    <div className="ud-cart-row">
      <div className="ud-thumb">
        {imageOf(p) ? <img src={imageOf(p)} alt={p.name} /> : <Package size={20} />}
      </div>
      <div className="ud-cart-info">
        <strong title={p.name}>{p.name || "Product"}</strong>
        <div className="ud-price-line">
          <span className="ud-now">{money(price)}</span>
          {oldP > price && <span className="ud-was">{money(oldP)}</span>}
          {disc > 0 && <span className="ud-off">-{disc}%</span>}
        </div>
      </div>
      <div className="ud-qty">
        <button onClick={() => (qty > 1 ? onQty(p.id, qty - 1) : onRemove(p.id))} aria-label="Decrease">
          −
        </button>
        <span>{qty}</span>
        <button onClick={() => onQty(p.id, qty + 1)} aria-label="Increase">
          +
        </button>
      </div>
    </div>
  );
};

const WishCard = ({ product, onRemove, onAddToCart, removing, adding }) => {
  const price = priceOf(product);
  const oldP = oldPriceOf(product);
  const disc = discountOf(oldP, price);
  const catName =
    typeof product.category === "object" ? product.category?.name : product.category || "";
  return (
    <article className="ud-wish">
      <button
        type="button"
        className="ud-wish-remove"
        onClick={() => onRemove(product.id)}
        disabled={removing}
        aria-label="Remove from wishlist"
      >
        {removing ? <Loader2 size={14} className="ud-spin" /> : <X size={14} />}
      </button>
      <div className="ud-wish-media">
        {imageOf(product) ? <img src={imageOf(product)} alt={product.name} /> : <Package size={28} />}
        {disc > 0 && <span className="ud-badge">-{disc}%</span>}
      </div>
      <div className="ud-wish-body">
        {catName && <span className="ud-cat">{catName}</span>}
        <h4>{product.name}</h4>
        <div className="ud-price-line">
          <span className="ud-now">{money(price)}</span>
          {oldP > price && <span className="ud-was">{money(oldP)}</span>}
        </div>
        <button
          type="button"
          className="ud-btn-outline"
          onClick={() => onAddToCart(product.id)}
          disabled={adding}
        >
          {adding ? <Loader2 size={14} className="ud-spin" /> : <ShoppingCart size={14} />}
          {adding ? "Adding…" : "Add to cart"}
        </button>
      </div>
    </article>
  );
};

const joinAddress = (a) =>
  [a.house, a.road, a.landmark, a.city, a.state, a.pincode].filter(Boolean).join(", ");

const AddressCard = ({ addr, onEdit, onDelete, onSetDefault, deleting, settingDefault }) => {
  const TypeIcon = ADDRESS_TYPE_ICON[addr.type] || MapPin;
  return (
    <article className={`ud-addr ${addr.isDefault ? "default" : ""}`}>
      <span className="ud-addr-ico">
        <TypeIcon size={18} />
      </span>
      <div className="ud-addr-body">
        <div className="ud-addr-head">
          <strong>{addr.name}</strong>
          <span className="ud-tag">{(addr.type || "Home").toUpperCase()}</span>
          {addr.isDefault && <span className="ud-tag ok">DEFAULT</span>}
        </div>
        <p className="ud-muted">
          {addr.phone}
          {addr.altPhone ? `, ${addr.altPhone}` : ""}
        </p>
        <p>{joinAddress(addr)}</p>
        <div className="ud-addr-actions">
          <button type="button" onClick={() => onEdit(addr)} className="ud-btn-sm">
            <Pencil size={13} /> Edit
          </button>
          <button
            type="button"
            onClick={() => onDelete(addr.id)}
            disabled={deleting}
            className="ud-btn-sm danger"
          >
            {deleting ? <Loader2 size={13} className="ud-spin" /> : <Trash2 size={13} />}
            {deleting ? "Removing…" : "Remove"}
          </button>
          {!addr.isDefault && (
            <button
              type="button"
              onClick={() => onSetDefault(addr.id)}
              disabled={settingDefault}
              className="ud-btn-sm"
            >
              {settingDefault ? "Setting…" : "Set default"}
            </button>
          )}
        </div>
      </div>
    </article>
  );
};

const AddressFormModal = ({ initial, onSave, onClose, saving }) => {
  const [form, setForm] = useState(() => {
    const base = { ...EMPTY_FORM };
    Object.keys(EMPTY_FORM).forEach((k) => {
      if (initial && initial[k] !== undefined && initial[k] !== null) base[k] = initial[k];
    });
    return base;
  });
  const [errors, setErrors] = useState({});
  const [locError, setLocError] = useState("");
  const [locating, setLocating] = useState(false);
  const [showAlt, setShowAlt] = useState(!!initial?.altPhone);
  const [showLandmark, setShowLandmark] = useState(!!initial?.landmark);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const val = (k) => String(form[k] ?? "").trim();
    const e = {};
    if (!val("name")) e.name = "Full name is required";
    if (!val("phone")) e.phone = "Phone number is required";
    if (!val("pincode")) e.pincode = "Pincode is required";
    if (!val("state")) e.state = "State is required";
    if (!val("city")) e.city = "City is required";
    if (!val("house")) e.house = "House / building is required";
    if (!val("road")) e.road = "Road / area is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    const { id, createdAt, updatedAt, user, __v, ...payload } = form;
    onSave(payload);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setLocError("Is browser mein location support nahi hai");
      return;
    }
    setLocError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const r = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1&accept-language=en`
          );
          if (!r.ok) throw new Error("lookup failed");
          const data = await r.json();
          const a = data.address || {};
          setForm((f) => ({
            ...f,
            pincode: a.postcode || f.pincode,
            state: a.state || f.state,
            city: a.city || a.town || a.village || f.city,
            road: a.road || a.suburb || f.road,
          }));
        } catch {
          setLocError("Location address nahi mil paya, manually bharein");
        } finally {
          setLocating(false);
        }
      },
      (err) => {
        setLocating(false);
        setLocError(
          err?.code === 1
            ? "Location permission deny ho gayi"
            : "Location nahi mil paayi, manually bharein"
        );
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const renderInput = (name, label, opts = {}) => {
    const { required, placeholder, type = "text" } = opts;
    return (
      <label className="ud-field">
        <span>
          {label}
          {required && <em>*</em>}
        </span>
        <input
          type={type}
          value={form[name] ?? ""}
          placeholder={placeholder}
          onChange={(e) => set(name, e.target.value)}
          className={errors[name] ? "err" : ""}
        />
        {errors[name] && <small className="ud-err">{errors[name]}</small>}
      </label>
    );
  };

  return (
    <div className="ud-modal-bg" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="ud-modal" role="dialog" aria-modal="true">
        <div className="ud-modal-head">
          <h2>{initial?.id ? "Edit address" : "Add new address"}</h2>
          <button type="button" className="ud-icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        <div className="ud-modal-body">
          {renderInput("name", "Full name", { required: true, placeholder: "Full name" })}
          {renderInput("phone", "Phone number", { required: true, placeholder: "Phone number", type: "tel" })}

          {!showAlt ? (
            <button type="button" className="ud-link" onClick={() => setShowAlt(true)}>
              <Plus size={14} /> Add alternate phone
            </button>
          ) : (
            renderInput("altPhone", "Alternate phone", { placeholder: "Alternate phone", type: "tel" })
          )}

          <div className="ud-grid-2">
            {renderInput("pincode", "Pincode", { required: true, placeholder: "Pincode" })}
            <div className="ud-field">
              <span>&nbsp;</span>
              <button type="button" className="ud-btn-outline" onClick={useMyLocation} disabled={locating}>
                {locating ? <Loader2 size={14} className="ud-spin" /> : <Crosshair size={14} />}
                {locating ? "Locating…" : "Use my location"}
              </button>
            </div>
          </div>
          {locError && <small className="ud-err">{locError}</small>}

          <div className="ud-grid-2">
            {renderInput("state", "State", { required: true, placeholder: "State" })}
            {renderInput("city", "City", { required: true, placeholder: "City" })}
          </div>

          {renderInput("house", "House no., building name", {
            required: true,
            placeholder: "House no., building name",
          })}
          {renderInput("road", "Road, area, colony", { required: true, placeholder: "Road, area, colony" })}

          {!showLandmark ? (
            <button type="button" className="ud-link" onClick={() => setShowLandmark(true)}>
              <Plus size={14} /> Add landmark
            </button>
          ) : (
            renderInput("landmark", "Landmark", { placeholder: "Landmark (optional)" })
          )}

          <div className="ud-field">
            <span>Address type</span>
            <div className="ud-types">
              {["Home", "Work", "Other"].map((t) => {
                const Ico = ADDRESS_TYPE_ICON[t];
                return (
                  <button
                    type="button"
                    key={t}
                    className={form.type === t ? "on" : ""}
                    onClick={() => set("type", t)}
                  >
                    <Ico size={15} /> {t}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="ud-check">
            <input
              type="checkbox"
              checked={!!form.isDefault}
              onChange={(e) => set("isDefault", e.target.checked)}
            />
            Set as default address
          </label>
        </div>

        <div className="ud-modal-foot">
          <button type="button" className="ud-btn-primary full" disabled={saving} onClick={handleSave}>
            {saving && <Loader2 size={16} className="ud-spin" />}
            {saving ? "Saving…" : "Save address"}
          </button>
        </div>
      </div>
    </div>
  );
};

const BottomNav = ({ activeTab, setActiveTab, wishCount, onMore }) => {
  const main = navItems.slice(0, 4);
  const moreActive = ["address", "support", "password"].includes(activeTab);
  return (
    <nav className="ud-bottom">
      {main.map((item) => {
        const Ico = item.icon;
        const active = activeTab === item.id;
        return (
          <button key={item.id} type="button" className={active ? "on" : ""} onClick={() => setActiveTab(item.id)}>
            <span className="ud-bottom-ico">
              <Ico size={19} />
              {item.id === "wishlist" && wishCount > 0 && <b>{wishCount}</b>}
            </span>
            {item.label}
          </button>
        );
      })}
      <button type="button" className={moreActive ? "on" : ""} onClick={onMore}>
        <span className="ud-bottom-ico">
          <Menu size={19} />
        </span>
        More
      </button>
    </nav>
  );
};

const MobileSheet = ({ open, onClose, activeTab, setActiveTab, profile, onLogout }) => {
  const extra = navItems.slice(4);
  return (
    <>
      <div className={`ud-scrim ${open ? "on" : ""}`} onClick={onClose} aria-hidden="true" />
      <div className={`ud-sheet ${open ? "on" : ""}`} role="dialog" aria-modal="true">
        <div className="ud-grab" />
        <div className="ud-sheet-profile">
          <Avatar src={profile?.avatar} size={46} />
          <div>
            <strong>{profile?.name || profile?.fullName || "Customer"}</strong>
            <span>{profile?.phone || profile?.phoneNumber || ""}</span>
          </div>
        </div>
        {extra.map((item) => {
          const Ico = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              className={activeTab === item.id ? "on" : ""}
              onClick={() => {
                setActiveTab(item.id);
                onClose();
              }}
            >
              <Ico size={18} /> {item.label}
              <ChevronRight size={16} className="ud-chev" />
            </button>
          );
        })}
        <button type="button" className="logout" onClick={onLogout}>
          <LogOut size={18} /> Logout
        </button>
      </div>
    </>
  );
};

export default function UserDashboard() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [searchParams] = useSearchParams();

  const [activeTab, setActiveTab] = useState("dashboard");
  const [profile, setProfile] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [wishProducts, setWishProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [recentViewed, setRecentViewed] = useState([]);
  const [addresses, setAddresses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addrLoading, setAddrLoading] = useState(false);

  const [addrModal, setAddrModal] = useState(null);
  const [savingAddr, setSavingAddr] = useState(false);
  const [deletingAddrId, setDeletingAddrId] = useState(null);
  const [settingDefaultId, setSettingDefaultId] = useState(null);
  const [removingWishId, setRemovingWishId] = useState(null);
  const [addingWishId, setAddingWishId] = useState(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => setToast({ message, type }), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const loadAll = useCallback(async () => {
    setLoading(true);
    const [cart, wish, ord, prof, addr] = await Promise.allSettled([
      fetchCart(),
      fetchWishlist(),
      fetchOrders(),
      fetchProfile(),
      fetchAddresses(),
    ]);
    if (cart.status === "fulfilled") setCartItems(cart.value?.items || []);
    if (wish.status === "fulfilled") setWishProducts(wish.value?.products || []);
    if (ord.status === "fulfilled") setOrders(Array.isArray(ord.value) ? ord.value : ord.value?.orders || []);
    if (prof.status === "fulfilled") setProfile(prof.value?.user || prof.value);
    if (addr.status === "fulfilled") setAddresses(addr.value?.addresses || []);
    try {
      const rv = await fetchRecentlyViewed();
      setRecentViewed(rv?.products || []);
    } catch {
      /* ignore */
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    const tab = searchParams.get("tab");
    const redirect = searchParams.get("redirect");
    if (tab) setActiveTab(tab);
    if (redirect) sessionStorage.setItem("postAddressSaveRedirect", redirect);
  }, [searchParams]);

  useEffect(() => {
    if (activeTab !== "address") return;
    setAddrLoading(true);
    fetchAddresses()
      .then((d) => setAddresses(d?.addresses || []))
      .catch(() => {})
      .finally(() => setAddrLoading(false));
  }, [activeTab]);

  useEffect(() => {
    const onCart = (e) => setCartItems(e.detail?.items || []);
    const onWish = (e) => {
      const list = e.detail?.products || e.detail?.data;
      if (Array.isArray(list)) setWishProducts(list);
    };
    window.addEventListener("cart-updated", onCart);
    window.addEventListener("wishlist-updated", onWish);
    return () => {
      window.removeEventListener("cart-updated", onCart);
      window.removeEventListener("wishlist-updated", onWish);
    };
  }, []);

  const cartCount = cartItems.reduce((s, i) => s + (i.quantity || 1), 0);
  const cartTotal = cartItems.reduce((s, i) => {
    const p = i.product || i;
    return s + priceOf(p) * (i.quantity || 1);
  }, 0);
  const wishCount = wishProducts.length;
  const orderCount = orders.length;
  const ongoingCount = orders.filter((o) =>
    ["pending", "processing", "shipped"].includes(o.status?.toLowerCase())
  ).length;
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0] || null;
  const displayName = profile?.name || profile?.fullName || "Customer";
  const displayPhone = profile?.phone || profile?.phoneNumber || "";
  const activeLabel = navItems.find((n) => n.id === activeTab)?.label || "Dashboard";

  const handleQty = async (productId, qty) => {
    try {
      const data = await apiUpdateCartItem(productId, qty);
      setCartItems(data?.items || []);
    } catch {
      showToast("Could not update quantity", "error");
    }
  };

  const handleRemoveCart = async (productId) => {
    try {
      const data = await apiRemoveFromCart(productId);
      setCartItems(data?.items || []);
    } catch {
      showToast("Could not remove item", "error");
    }
  };

  const handleRemoveWish = async (productId) => {
    setRemovingWishId(productId);
    try {
      await apiRemoveFromWishlist(productId);
      setWishProducts((prev) => prev.filter((p) => p.id !== productId));
      showToast("Removed from wishlist");
    } catch {
      showToast("Failed to remove item", "error");
    } finally {
      setRemovingWishId(null);
    }
  };

  const handleAddWishToCart = async (productId) => {
    setAddingWishId(productId);
    try {
      const data = await apiAddToCart(productId, 1);
      setCartItems(data?.items || cartItems);
      showToast("Added to cart");
    } catch {
      showToast("Failed to add to cart", "error");
    } finally {
      setAddingWishId(null);
    }
  };

  const handleSaveAddress = async (payload) => {
    setSavingAddr(true);
    try {
      const isEdit = !!addrModal?.initial?.id;
      const res = isEdit
        ? await apiUpdateAddress(addrModal.initial.id, payload)
        : await apiAddAddress(payload);

      if (res?.success) {
        const list = res.addresses || res.data?.addresses || [];
        setAddresses(list);
        setAddrModal(null);
        showToast(isEdit ? "Address updated" : "Address saved");

        const redirectTo = sessionStorage.getItem("postAddressSaveRedirect");
        if (redirectTo) {
          sessionStorage.removeItem("postAddressSaveRedirect");
          setTimeout(() => navigate(`/user/${decodeURIComponent(redirectTo)}`), 800);
        }
      } else {
        showToast(res?.message || "Failed to save address", "error");
      }
    } catch {
      showToast("An error occurred", "error");
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (id) => {
    setDeletingAddrId(id);
    try {
      const res = await apiDeleteAddress(id);
      if (res?.success) {
        setAddresses(res.addresses || res.data?.addresses || []);
        showToast("Address removed");
      } else {
        showToast(res?.message || "Failed to remove address", "error");
      }
    } catch {
      showToast("Failed to remove address", "error");
    } finally {
      setDeletingAddrId(null);
    }
  };

  const handleSetDefault = async (id) => {
    setSettingDefaultId(id);
    try {
      const res = await apiSetDefaultAddress(id);
      if (res?.success) {
        setAddresses(res.addresses || res.data?.addresses || []);
        showToast("Default address updated");
      } else {
        showToast(res?.message || "Failed to update default", "error");
      }
    } catch {
      showToast("Failed to update default", "error");
    } finally {
      setSettingDefaultId(null);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    navigate("/");
  };

  const renderDashboard = () => (
    <>
      <div className="ud-stats">
        <StatCard value={loading ? "…" : ongoingCount} label="Ongoing orders" icon={Package} />
        <StatCard value={loading ? "…" : cartCount} label="Items in cart" icon={ShoppingBag} />
        <StatCard value={loading ? "…" : wishCount} label="In wishlist" icon={Heart} />
        <StatCard value={loading ? "…" : orderCount} label="Total orders" icon={Ticket} />
      </div>

      <div className="ud-dash-grid">
        <section className="ud-card">
          <header className="ud-card-head">
            <h2>My cart</h2>
            <span className="ud-muted">
              {cartCount} item{cartCount !== 1 ? "s" : ""}
            </span>
          </header>

          {loading ? (
            <div className="ud-pad">
              {[0, 1, 2].map((i) => (
                <div key={i} className="ud-skel-row">
                  <Skel w={56} h={56} />
                  <div style={{ flex: 1 }}>
                    <Skel w="60%" />
                    <Skel w="35%" h={10} />
                  </div>
                </div>
              ))}
            </div>
          ) : cartItems.length === 0 ? (
            <Empty
              icon={ShoppingCart}
              title="Your cart is empty"
              action={
                <button type="button" className="ud-btn-outline" onClick={() => navigate("/user/product")}>
                  Browse products
                </button>
              }
            />
          ) : (
            <div className="ud-cart-list">
              {cartItems.map((item, i) => (
                <CartRow key={item.id || i} item={item} onQty={handleQty} onRemove={handleRemoveCart} />
              ))}
            </div>
          )}

          {cartItems.length > 0 && (
            <footer className="ud-card-foot">
              <div>
                <span className="ud-muted">Cart total</span>
                <strong>{money(cartTotal)}</strong>
              </div>
              <button type="button" className="ud-btn-primary" onClick={() => navigate("/user/checkout")}>
                Checkout <ArrowRight size={16} />
              </button>
            </footer>
          )}
        </section>

        <div className="ud-side-col">
          <section className="ud-card ud-pad">
            <h3>Default shipping address</h3>
            {loading ? (
              <Skel h={54} />
            ) : defaultAddr ? (
              <div className="ud-addr-mini">
                <div className="ud-addr-head">
                  <strong>{defaultAddr.name}</strong>
                  <span className="ud-tag">{(defaultAddr.type || "Home").toUpperCase()}</span>
                </div>
                <p className="ud-muted">
                  {defaultAddr.phone}
                  {defaultAddr.altPhone ? `, ${defaultAddr.altPhone}` : ""}
                </p>
                <p>{joinAddress(defaultAddr)}</p>
              </div>
            ) : (
              <p className="ud-muted">
                No default address.{" "}
                <button type="button" className="ud-link" onClick={() => setActiveTab("address")}>
                  Add one
                </button>
              </p>
            )}
          </section>

          <section className="ud-card ud-pad">
            <h3>Recently viewed</h3>
            {loading ? (
              <div className="ud-stack">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="ud-skel-row">
                    <Skel w={44} h={44} />
                    <div style={{ flex: 1 }}>
                      <Skel w="70%" />
                      <Skel w="40%" h={10} />
                    </div>
                  </div>
                ))}
              </div>
            ) : recentViewed.length === 0 ? (
              <p className="ud-muted">No recently viewed products.</p>
            ) : (
              <div className="ud-recent">
                {recentViewed.slice(0, 6).map((p, i) => {
                  const price = priceOf(p);
                  const oldP = oldPriceOf(p);
                  return (
                    <button
                      type="button"
                      key={p.id || i}
                      className="ud-recent-row"
                      onClick={() => p.slug && navigate(`/products/${p.slug}`)}
                    >
                      <span className="ud-thumb sm">
                        {imageOf(p) ? <img src={imageOf(p)} alt={p.name} /> : <Package size={16} />}
                      </span>
                      <span className="ud-recent-info">
                        <strong>{p.name}</strong>
                        <span className="ud-price-line">
                          <span className="ud-now sm">{money(price)}</span>
                          {oldP > price && <span className="ud-was">{money(oldP)}</span>}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );

  const renderWishlist = () => (
    <>
      <header className="ud-page-head">
        <div>
          <h1>Wishlist</h1>
          {!loading && (
            <p className="ud-muted">
              {wishCount} saved product{wishCount !== 1 ? "s" : ""}
            </p>
          )}
        </div>
        {wishCount > 0 && (
          <button type="button" className="ud-btn-outline" onClick={() => navigate("/user/product")}>
            Continue shopping <ArrowRight size={14} />
          </button>
        )}
      </header>

      {loading ? (
        <div className="ud-wish-grid">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="ud-wish">
              <Skel h={160} w="100%" />
              <div className="ud-wish-body">
                <Skel w="50%" h={10} />
                <Skel w="90%" />
                <Skel w="40%" />
              </div>
            </div>
          ))}
        </div>
      ) : wishCount === 0 ? (
        <Empty
          icon={Heart}
          title="Your wishlist is empty"
          text="Save products you like and add them to your cart when you are ready."
          action={
            <button type="button" className="ud-btn-primary" onClick={() => navigate("/user/product")}>
              Browse products
            </button>
          }
        />
      ) : (
        <div className="ud-wish-grid">
          {wishProducts.map((p) => (
            <WishCard
              key={p.id}
              product={p}
              onRemove={handleRemoveWish}
              onAddToCart={handleAddWishToCart}
              removing={removingWishId === p.id}
              adding={addingWishId === p.id}
            />
          ))}
        </div>
      )}
    </>
  );

  const renderAddresses = () => (
    <>
      <header className="ud-page-head">
        <div>
          <h1>Addresses</h1>
          <p className="ud-muted">Manage where your orders are delivered.</p>
        </div>
        <button type="button" className="ud-btn-primary" onClick={() => setAddrModal({ initial: null })}>
          <Plus size={16} /> New address
        </button>
      </header>

      {addrLoading ? (
        <div className="ud-stack">
          {[0, 1].map((i) => (
            <div key={i} className="ud-card ud-pad">
              <Skel w="30%" />
              <Skel w="70%" h={10} />
            </div>
          ))}
        </div>
      ) : addresses.length === 0 ? (
        <Empty icon={MapPin} title="No addresses saved" text="Add a delivery address to speed up checkout." />
      ) : (
        <div className="ud-stack">
          {addresses.map((a) => (
            <AddressCard
              key={a.id}
              addr={a}
              onEdit={(addr) => setAddrModal({ initial: addr })}
              onDelete={handleDeleteAddress}
              onSetDefault={handleSetDefault}
              deleting={deletingAddrId === a.id}
              settingDefault={settingDefaultId === a.id}
            />
          ))}
        </div>
      )}
    </>
  );

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return renderDashboard();
      case "wishlist":
        return renderWishlist();
      case "address":
        return renderAddresses();
      case "password":
        return (
          <ChangePasswordTab
            onToast={(t) => showToast(t.message, t.type === "remove" ? "error" : "success")}
          />
        );
      case "support":
        return <UserSupportTicket />;
      case "profile":
        return <UserProfile />;
      case "orders":
        return <OrderHistoryTab />;
      default:
        return null;
    }
  };

  return (
    <>
      <style>{CSS}</style>

      <div className="ud">
        {!isMobile && (
          <aside className="ud-side">
            <div className="ud-side-profile">
              <Avatar src={profile?.avatar} size={72} />
              <strong>{loading ? "Loading…" : displayName}</strong>
              {displayPhone && <span className="ud-muted">{displayPhone}</span>}
            </div>

            <nav className="ud-nav">
              {navItems.map((item) => {
                const Ico = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={active ? "on" : ""}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <Ico size={17} />
                    <span>{item.label}</span>
                    {item.id === "wishlist" && wishCount > 0 && <b>{wishCount}</b>}
                  </button>
                );
              })}
            </nav>

            <button type="button" className="ud-logout" onClick={handleLogout}>
              <LogOut size={17} /> Logout
            </button>
          </aside>
        )}

        {isMobile && (
          <header className="ud-mtop">
            <div className="ud-mtop-who">
              <Avatar src={profile?.avatar} size={36} />
              <div>
                <strong>{loading ? "Loading…" : displayName}</strong>
                <span>{activeLabel}</span>
              </div>
            </div>
          </header>
        )}

        <main className="ud-main">
          {activeTab === "dashboard" && !isMobile && <h1 className="ud-title">Dashboard</h1>}
          {renderContent()}
        </main>
      </div>

      {isMobile && (
        <BottomNav
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          wishCount={wishCount}
          onMore={() => setSheetOpen(true)}
        />
      )}

      {isMobile && (
        <MobileSheet
          open={sheetOpen}
          onClose={() => setSheetOpen(false)}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          profile={profile}
          onLogout={handleLogout}
        />
      )}

      {addrModal && (
        <AddressFormModal
          initial={addrModal.initial || undefined}
          onSave={handleSaveAddress}
          onClose={() => setAddrModal(null)}
          saving={savingAddr}
        />
      )}

      {toast && (
        <div className={`ud-toast ${toast.type}`}>
          {toast.type === "error" && <AlertCircle size={16} />}
          {toast.message}
        </div>
      )}
    </>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Figtree:wght@400;500;600;700&display=swap');

:root {
  --ink:#0b2a33; --teal:#0aa5bb; --teal-d:#078a9c; --teal-soft:#e9f6f8;
  --saffron:#ffb41f; --bg:#f5f7f7; --line:#e3e9ea;
  --muted:#5f7379; --danger:#d9434a; --ok:#1f8a5e;
}

.ud {
  font-family:'Figtree',system-ui,sans-serif; color:var(--ink); background:var(--bg);
  display:flex; min-height:100vh;
}
.ud *, .ud *::before, .ud *::after { box-sizing:border-box; }
.ud input, .ud button, .ud-modal input, .ud-modal button,
.ud-sheet button, .ud-bottom button, .ud-toast {
  font-family:'Figtree',system-ui,sans-serif;
}
.ud button { cursor:pointer; }
.ud h1, .ud h2, .ud h3, .ud h4 { font-family:'Bricolage Grotesque','Figtree',sans-serif; margin:0; }
.ud :focus-visible { outline:2px solid var(--teal); outline-offset:2px; }
.ud-muted { color:var(--muted); font-size:13px; margin:0; }
.ud-title { font-size:24px; font-weight:800; margin:0 0 16px; }
.ud-spin { animation:ud-spin .8s linear infinite; }
@keyframes ud-spin { to { transform:rotate(360deg); } }
@keyframes ud-pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
@keyframes ud-in { from{opacity:0; transform:translateY(6px)} to{opacity:1; transform:none} }

.ud-side {
  width:240px; flex:none; position:sticky; top:0; height:100vh; overflow-y:auto;
  background:#fff; border-right:1px solid var(--line); padding:24px 14px;
  display:flex; flex-direction:column; gap:20px;
}
.ud-side-profile { display:flex; flex-direction:column; align-items:center; text-align:center; gap:4px; padding-bottom:18px; border-bottom:1px solid var(--line); }
.ud-side-profile strong { font-size:15px; margin-top:8px; }
.ud-side-profile span { font-size:12px; }
.ud-nav { display:flex; flex-direction:column; gap:2px; }
.ud-nav button {
  display:flex; align-items:center; gap:10px; height:42px; padding:0 12px; border:0; border-radius:8px;
  background:transparent; font-weight:600; font-size:14px; color:var(--muted); text-align:left;
}
.ud-nav button span { flex:1; }
.ud-nav button:hover { background:var(--bg); color:var(--ink); }
.ud-nav button.on { background:var(--ink); color:#fff; }
.ud-nav button b { background:var(--saffron); color:var(--ink); border-radius:999px; padding:0 7px; font-size:11px; line-height:18px; }
.ud-logout {
  margin-top:auto; display:flex; align-items:center; gap:10px; height:42px; padding:0 12px;
  border:0; border-radius:8px; background:transparent; color:var(--danger); font-weight:600; font-size:14px;
}
.ud-logout:hover { background:#fff0f1; }

.ud-avatar {
  border-radius:50%; background:var(--teal-soft); color:var(--teal-d);
  display:grid; place-items:center; overflow:hidden; flex:none;
}
.ud-avatar img { width:100%; height:100%; object-fit:cover; }

.ud-mtop {
  position:fixed; top:0; left:0; right:0; z-index:400; background:#fff; border-bottom:1px solid var(--line);
  padding:10px 14px;
}
.ud-mtop-who { display:flex; align-items:center; gap:10px; }
.ud-mtop-who strong { display:block; font-size:14px; }
.ud-mtop-who span { font-size:12px; color:var(--muted); }

.ud-main { flex:1; min-width:0; padding:28px 28px 48px; }

.ud-stats { display:grid; grid-template-columns:repeat(4,minmax(0,1fr)); gap:12px; margin-bottom:18px; }
.ud-stat {
  display:flex; align-items:center; gap:12px; background:#fff; border:1px solid var(--line);
  border-radius:12px; padding:14px;
}
.ud-stat strong { display:block; font-size:22px; font-weight:800; line-height:1; }
.ud-stat span { font-size:12px; color:var(--muted); }
.ud-stat-ico {
  width:38px; height:38px; border-radius:10px; background:var(--teal-soft); color:var(--teal-d);
  display:grid; place-items:center; flex:none;
}

.ud-card { background:#fff; border:1px solid var(--line); border-radius:12px; overflow:hidden; }
.ud-card-head { display:flex; justify-content:space-between; align-items:center; padding:14px 18px; border-bottom:1px solid var(--line); }
.ud-card-head h2 { font-size:16px; font-weight:800; }
.ud-card-foot {
  display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap;
  padding:14px 18px; border-top:1px solid var(--line); background:#fbfcfc;
}
.ud-card-foot strong { display:block; font-size:18px; font-weight:800; }
.ud-pad { padding:16px 18px; }
.ud-stack { display:flex; flex-direction:column; gap:12px; }

.ud-dash-grid { display:grid; grid-template-columns:minmax(0,1fr) 300px; gap:16px; align-items:start; }
.ud-side-col { display:flex; flex-direction:column; gap:16px; }
.ud-side-col h3 { font-size:14px; font-weight:800; margin-bottom:10px; }

.ud-cart-list { padding:4px 18px; max-height:420px; overflow-y:auto; }
.ud-cart-row { display:flex; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid var(--line); }
.ud-cart-row:last-child { border-bottom:0; }
.ud-cart-info { flex:1; min-width:0; display:flex; flex-direction:column; gap:4px; }
.ud-cart-info strong { font-size:14px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

.ud-thumb {
  width:56px; height:56px; border-radius:10px; background:var(--teal-soft); color:var(--teal-d);
  display:grid; place-items:center; overflow:hidden; flex:none;
}
.ud-thumb img { width:100%; height:100%; object-fit:cover; }
.ud-thumb.sm { width:44px; height:44px; border-radius:8px; }

.ud-price-line { display:flex; align-items:baseline; gap:6px; flex-wrap:wrap; }
.ud-now { font-size:14px; font-weight:800; }
.ud-now.sm { font-size:13px; }
.ud-was { font-size:12px; color:#97a9ae; text-decoration:line-through; }
.ud-off { font-size:11px; font-weight:700; color:var(--ink); background:var(--saffron); border-radius:4px; padding:1px 6px; }

.ud-qty { display:flex; align-items:center; border:1px solid var(--line); border-radius:8px; overflow:hidden; flex:none; }
.ud-qty button { width:30px; height:30px; border:0; background:#fff; font-size:16px; }
.ud-qty button:hover { background:var(--bg); }
.ud-qty span { min-width:30px; text-align:center; font-weight:700; font-size:14px; }

.ud-btn-primary {
  display:inline-flex; align-items:center; justify-content:center; gap:8px; height:42px; padding:0 18px;
  border:0; border-radius:8px; background:var(--ink); color:#fff; font-weight:700; font-size:14px;
}
.ud-btn-primary:hover:not(:disabled) { background:#143d48; }
.ud-btn-primary:disabled { opacity:.6; cursor:not-allowed; }
.ud-btn-primary.full { width:100%; height:48px; }
.ud-btn-outline {
  display:inline-flex; align-items:center; justify-content:center; gap:6px; height:36px; padding:0 14px;
  border:1px solid var(--teal); border-radius:8px; background:#fff; color:var(--teal-d); font-weight:700; font-size:13px;
}
.ud-btn-outline:hover:not(:disabled) { background:var(--teal-soft); }
.ud-btn-outline:disabled { opacity:.6; cursor:not-allowed; }
.ud-btn-sm {
  display:inline-flex; align-items:center; gap:5px; height:30px; padding:0 10px; border:1px solid var(--line);
  border-radius:7px; background:#fff; color:var(--ink); font-weight:700; font-size:12px;
}
.ud-btn-sm:hover:not(:disabled) { border-color:var(--teal); color:var(--teal-d); }
.ud-btn-sm.danger { color:var(--danger); }
.ud-btn-sm.danger:hover:not(:disabled) { border-color:var(--danger); background:#fff0f1; }
.ud-btn-sm:disabled { opacity:.6; cursor:not-allowed; }
.ud-link { display:inline-flex; align-items:center; gap:4px; border:0; background:none; padding:0; color:var(--teal-d); font-weight:700; font-size:13px; }
.ud-link:hover { text-decoration:underline; }
.ud-icon-btn { width:34px; height:34px; border:0; border-radius:8px; background:var(--bg); color:var(--ink); display:grid; place-items:center; }

.ud-page-head { display:flex; justify-content:space-between; align-items:flex-end; gap:12px; flex-wrap:wrap; margin-bottom:18px; }
.ud-page-head h1 { font-size:24px; font-weight:800; }
.ud-page-head p { margin-top:4px; }

.ud-wish-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(200px,1fr)); gap:14px; }
.ud-wish {
  position:relative; display:flex; flex-direction:column; background:#fff; border:1px solid var(--line);
  border-radius:12px; overflow:hidden;
}
.ud-wish-remove {
  position:absolute; top:8px; right:8px; z-index:2; width:30px; height:30px; border:1px solid var(--line);
  border-radius:8px; background:#fff; color:var(--muted); display:grid; place-items:center;
}
.ud-wish-remove:hover:not(:disabled) { color:var(--danger); border-color:var(--danger); }
.ud-wish-media {
  position:relative; aspect-ratio:1/1; background:var(--teal-soft); color:var(--teal-d);
  display:grid; place-items:center; overflow:hidden;
}
.ud-wish-media img { width:100%; height:100%; object-fit:cover; }
.ud-badge {
  position:absolute; top:8px; left:8px; background:var(--ink); color:#fff; font-size:11px; font-weight:700;
  padding:2px 7px; border-radius:5px;
}
.ud-wish-body { padding:12px; display:flex; flex-direction:column; gap:6px; flex:1; }
.ud-wish-body h4 { font-size:14px; font-weight:700; line-height:1.3; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
.ud-wish-body .ud-btn-outline { margin-top:auto; width:100%; }
.ud-cat { font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.05em; color:var(--teal-d); }

.ud-addr {
  display:flex; gap:14px; background:#fff; border:1px solid var(--line); border-radius:12px; padding:16px;
}
.ud-addr.default { border-color:var(--teal); }
.ud-addr-ico {
  width:40px; height:40px; border-radius:10px; background:var(--bg); color:var(--muted);
  display:grid; place-items:center; flex:none;
}
.ud-addr.default .ud-addr-ico { background:var(--teal-soft); color:var(--teal-d); }
.ud-addr-body { flex:1; min-width:0; display:flex; flex-direction:column; gap:4px; }
.ud-addr-body p { margin:0; font-size:13px; line-height:1.5; }
.ud-addr-head { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
.ud-addr-head strong { font-size:14px; }
.ud-addr-actions { display:flex; gap:8px; flex-wrap:wrap; margin-top:8px; }
.ud-addr-mini p { margin:4px 0 0; font-size:13px; line-height:1.5; }
.ud-tag { font-size:10px; font-weight:800; letter-spacing:.04em; background:var(--ink); color:#fff; padding:2px 7px; border-radius:5px; }
.ud-tag.ok { background:var(--teal); }

.ud-recent { display:flex; flex-direction:column; gap:4px; max-height:320px; overflow-y:auto; }
.ud-recent-row {
  display:flex; align-items:center; gap:10px; padding:8px; border:0; border-radius:8px; background:transparent; text-align:left; color:var(--ink);
}
.ud-recent-row:hover { background:var(--bg); }
.ud-recent-info { display:flex; flex-direction:column; gap:3px; min-width:0; }
.ud-recent-info strong { font-size:13px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }

.ud-skel { display:block; border-radius:6px; background:#eef3f4; animation:ud-pulse 1.4s ease-in-out infinite; margin-bottom:6px; }
.ud-skel-row { display:flex; align-items:center; gap:12px; padding:10px 0; border-bottom:1px solid var(--line); }

.ud-empty { display:flex; flex-direction:column; align-items:center; text-align:center; gap:8px; padding:48px 20px; background:#fff; border:1px dashed #cfe0e3; border-radius:12px; }
.ud-empty h3 { font-size:17px; font-weight:800; }
.ud-empty p { margin:0; color:var(--muted); font-size:14px; max-width:320px; }
.ud-empty-ico { width:56px; height:56px; border-radius:16px; background:var(--teal-soft); color:var(--teal-d); display:grid; place-items:center; margin-bottom:4px; }

.ud-modal-bg {
  position:fixed; inset:0; z-index:1000; background:rgba(11,42,51,.5); display:flex; align-items:flex-end; justify-content:center;
  font-family:'Figtree',system-ui,sans-serif; color:var(--ink);
}
.ud-modal {
  width:100%; max-width:600px; max-height:92vh; background:#fff; border-radius:16px 16px 0 0;
  display:flex; flex-direction:column; animation:ud-in .25s ease;
}
@media (min-width:768px) {
  .ud-modal-bg { align-items:center; }
  .ud-modal { border-radius:16px; max-height:88vh; }
}
.ud-modal-head { display:flex; justify-content:space-between; align-items:center; padding:16px 20px; border-bottom:1px solid var(--line); }
.ud-modal-head h2 { font-size:18px; font-weight:800; font-family:'Bricolage Grotesque','Figtree',sans-serif; }
.ud-modal-body { padding:16px 20px; overflow-y:auto; display:flex; flex-direction:column; gap:12px; }
.ud-modal-foot { padding:14px 20px 18px; border-top:1px solid var(--line); }

.ud-field { display:flex; flex-direction:column; gap:5px; min-width:0; }
.ud-field > span { font-size:13px; font-weight:600; }
.ud-field > span em { color:var(--danger); font-style:normal; margin-left:2px; }
.ud-field input {
  width:100%; height:44px; padding:0 12px; border:1px solid var(--line); border-radius:8px;
  background:#fff; font-size:14px; color:var(--ink); outline:none;
}
.ud-field input:focus { border-color:var(--teal); }
.ud-field input.err { border-color:var(--danger); }
.ud-err { color:var(--danger); font-size:12px; }
.ud-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
.ud-types { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; }
.ud-types button {
  display:inline-flex; align-items:center; justify-content:center; gap:6px; height:40px; border:1px solid var(--line);
  border-radius:8px; background:#fff; font-weight:700; font-size:13px; color:var(--muted);
}
.ud-types button.on { border-color:var(--ink); background:var(--ink); color:#fff; }
.ud-check { display:flex; align-items:center; gap:10px; font-size:14px; font-weight:600; cursor:pointer; }
.ud-check input { width:17px; height:17px; accent-color:var(--teal); }

.ud-bottom {
  position:fixed; left:0; right:0; bottom:0; z-index:500; background:#fff; border-top:1px solid var(--line);
  display:grid; grid-template-columns:repeat(5,1fr); padding-bottom:env(safe-area-inset-bottom,0px);
  font-family:'Figtree',system-ui,sans-serif; color:var(--ink);
}
.ud-bottom button {
  display:flex; flex-direction:column; align-items:center; justify-content:center; gap:4px; height:60px;
  border:0; background:transparent; color:var(--muted); font-size:11px; font-weight:700;
}
.ud-bottom button.on { color:var(--ink); }
.ud-bottom-ico { position:relative; display:grid; place-items:center; height:22px; }
.ud-bottom-ico b {
  position:absolute; top:-6px; right:-10px; background:var(--saffron); color:var(--ink);
  font-size:10px; font-weight:800; border-radius:999px; padding:0 5px; line-height:15px;
}

.ud-scrim { position:fixed; inset:0; z-index:600; background:rgba(11,42,51,.45); opacity:0; pointer-events:none; transition:opacity .2s; }
.ud-scrim.on { opacity:1; pointer-events:auto; }
.ud-sheet {
  position:fixed; left:0; right:0; bottom:0; z-index:700; background:#fff; border-radius:18px 18px 0 0;
  padding:8px 8px calc(16px + env(safe-area-inset-bottom,0px));
  transform:translateY(102%); transition:transform .3s ease;
  font-family:'Figtree',system-ui,sans-serif; color:var(--ink);
}
.ud-sheet.on { transform:none; }
.ud-grab { width:40px; height:4px; border-radius:4px; background:var(--line); margin:6px auto 12px; }
.ud-sheet-profile { display:flex; align-items:center; gap:12px; padding:4px 12px 14px; border-bottom:1px solid var(--line); margin-bottom:6px; }
.ud-sheet-profile strong { display:block; font-size:15px; }
.ud-sheet-profile span { font-size:12px; color:var(--muted); }
.ud-sheet button {
  width:100%; display:flex; align-items:center; gap:12px; height:48px; padding:0 12px; border:0; border-radius:10px;
  background:transparent; font-weight:700; font-size:15px; color:var(--ink); text-align:left;
}
.ud-sheet button.on { background:var(--teal-soft); color:var(--teal-d); }
.ud-sheet button.logout { color:var(--danger); margin-top:4px; border-top:1px solid var(--line); border-radius:0; }
.ud-chev { margin-left:auto; color:var(--muted); }

.ud-toast {
  position:fixed; bottom:84px; left:50%; transform:translateX(-50%); z-index:1100;
  display:flex; align-items:center; gap:8px; background:var(--ink); color:#fff; padding:11px 18px;
  border-radius:10px; font-size:14px; font-weight:600;
  box-shadow:0 8px 24px rgba(0,0,0,.2); animation:ud-in .25s ease;
}
.ud-toast.error { background:var(--danger); }

@media (max-width:1100px) {
  .ud-stats { grid-template-columns:repeat(2,minmax(0,1fr)); }
}
@media (max-width:900px) {
  .ud-dash-grid { grid-template-columns:1fr; }
}
@media (max-width:767px) {
  .ud { display:block; }
  .ud-main { padding:70px 14px 96px; }
  .ud-title { font-size:20px; }
  .ud-page-head h1 { font-size:20px; }
  .ud-stats { gap:10px; }
  .ud-stat { padding:12px; }
  .ud-stat strong { font-size:19px; }
  .ud-wish-grid { grid-template-columns:repeat(2,minmax(0,1fr)); gap:10px; }
  .ud-addr { padding:14px; }
  .ud-addr-actions .ud-btn-sm { flex:1 1 auto; justify-content:center; }
  .ud-grid-2 { grid-template-columns:1fr; }
}
@media (max-width:360px) {
  .ud-wish-grid { gap:8px; }
  .ud-stats { gap:8px; }
}
@media (prefers-reduced-motion: reduce) {
  .ud *, .ud *::before, .ud *::after { animation:none !important; transition:none !important; }
}
`;