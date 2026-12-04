// src/Pages/OrderHistoryTab.jsx
import { useState, useEffect, useCallback } from "react";
import {
  Package,
  ArrowLeft,
  Receipt,
  Download,
  Phone,
  Clock,
  AlertTriangle,
  XCircle,
  Check,
  Loader2,
  User,
  ClipboardList,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL;
const getToken = () => localStorage.getItem("userToken");
const authHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getToken()}`,
});

const apiFetchOrders = () =>
  fetch(`${API_URL}/api/orders/my`, { headers: authHeaders() }).then((r) => r.json());
const apiFetchOrder = (id) =>
  fetch(`${API_URL}/api/orders/my/${id}`, { headers: authHeaders() }).then((r) => r.json());
const apiCancelOrder = (id) =>
  fetch(`${API_URL}/api/orders/my/${id}/cancel`, {
    method: "PATCH",
    headers: authHeaders(),
  }).then((r) => r.json());

const downloadPdf = async (path, filename) => {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Download failed");
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  window.URL.revokeObjectURL(url);
};

const money = (n) => `AED ${Number(n || 0).toFixed(2)}`;

const fmtDate = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return (
    d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) +
    " " +
    d.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true })
  );
};

const getDeliveryInfo = (estimatedDeliveryAt) => {
  if (!estimatedDeliveryAt) return { dateStr: null, timeLeft: "Delivery soon", urgent: false };

  let raw = estimatedDeliveryAt;
  if (typeof raw === "string" && !raw.endsWith("Z") && !raw.includes("+")) {
    raw = raw.replace(" ", "T") + "Z";
  }

  const target = new Date(raw);
  const diffMs = target - new Date();
  const dateStr = target.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  if (diffMs <= 0) return { dateStr, timeLeft: "Delivery soon", urgent: false };

  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);
  const remHours = diffHours % 24;
  const remMins = diffMins % 60;

  let timeLeft = "";
  if (diffDays > 0) timeLeft += `${diffDays}d `;
  if (remHours > 0) timeLeft += `${remHours}h `;
  if (diffDays === 0 && remHours === 0 && remMins > 0) timeLeft += `${remMins}m `;

  if (!timeLeft.trim()) return { dateStr, timeLeft: "Delivery soon", urgent: false };

  return { dateStr, timeLeft: `${timeLeft.trim()} left`, urgent: diffDays === 0 };
};

const STATUS_LABEL = {
  Pending: "Pending",
  Processing: "Confirmed",
  Shipped: "Pickup",
  "Picked Up": "Pickup",
  "In Transit": "In Transit",
  "On The Way": "On The Way",
  Delivered: "Delivered",
  Cancelled: "Cancelled",
};

const TAB_STATUSES = {
  Pending: ["Pending"],
  Confirmed: ["Processing"],
  Pickup: ["Shipped", "Picked Up"],
  "In Transit": ["In Transit"],
  "On The Way": ["On The Way"],
  Delivered: ["Delivered"],
  Cancelled: ["Cancelled"],
  All: null,
};

const TAB_ORDER = ["Pending", "Confirmed", "Pickup", "In Transit", "On The Way", "Delivered", "Cancelled", "All"];

const STEPS = ["Pending", "Processing", "Shipped", "On The Way", "Delivered"];
const STEP_LABELS = ["Order placed", "Confirmed", "Picked up", "On the way", "Delivered"];
const STEP_MAP = { "Picked Up": "Shipped", "In Transit": "Shipped" };

const statusTone = (s) => {
  switch (s) {
    case "Delivered":
      return "ok";
    case "Cancelled":
    case "Returned":
      return "bad";
    case "On The Way":
    case "In Transit":
    case "Shipped":
    case "Picked Up":
    case "Processing":
      return "info";
    default:
      return "warn";
  }
};

const Skel = ({ w = "100%", h = 12, r = 6 }) => (
  <span className="oh-skel" style={{ width: w, height: h, borderRadius: r }} />
);

const Thumb = ({ src, name, size = 56 }) => (
  <div className="oh-thumb" style={{ width: size, height: size }}>
    {src ? <img src={src} alt={name || ""} /> : <Package size={size * 0.36} />}
  </div>
);

const Stepper = ({ status }) => {
  const display = STEP_MAP[status] || status;
  if (display === "Cancelled" || display === "Returned") return null;
  const current = STEPS.indexOf(display);
  return (
    <ol className="oh-steps" aria-label="Order progress">
      {STEPS.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={step} className={`${done ? "done" : ""} ${active ? "active" : ""}`}>
            <span className="oh-step-dot">{done ? <Check size={13} strokeWidth={3} /> : <i />}</span>
            <span className="oh-step-label">{STEP_LABELS[i]}</span>
          </li>
        );
      })}
    </ol>
  );
};

const SummaryRow = ({ label, value, tone }) => (
  <div className="oh-sum-row">
    <span>{label}</span>
    <strong className={tone || ""}>{value}</strong>
  </div>
);

const OrderDetail = ({ order, onBack, onCancel, cancelling }) => {
  const [invoiceBusy, setInvoiceBusy] = useState(false);
  const [receiptBusy, setReceiptBusy] = useState(false);
  const [dlError, setDlError] = useState(null);

  const addr = order.shippingAddress || {};
  const driver = order.assignedDriver;
  const delivery = getDeliveryInfo(order.estimatedDeliveryAt);
  const tone = statusTone(order.status);
  const displayId = order.orderNumber || order.id?.slice(-8).toUpperCase();
  const itemCount = (order.items || []).reduce((s, i) => s + (i.quantity || 0), 0);
  const fullAddr = [addr.house, addr.road, addr.landmark, addr.city, addr.state, addr.pincode]
    .filter(Boolean)
    .join(", ");
  const showDelivery = !["Delivered", "Cancelled", "Returned"].includes(order.status);
  const showDriver = ["On The Way", "Delivered"].includes(order.status);

  const handleInvoice = async () => {
    setInvoiceBusy(true);
    setDlError(null);
    try {
      await downloadPdf(`/api/invoice/${order.id}/user/invoice?download=1`, `Invoice-${displayId}.pdf`);
    } catch {
      setDlError("Could not download the invoice. Please try again.");
    } finally {
      setInvoiceBusy(false);
    }
  };

  const handleReceipt = async () => {
    setReceiptBusy(true);
    setDlError(null);
    try {
      await downloadPdf(`/api/receipt/${order.id}/user/receipt?download=1`, `Receipt-${displayId}.pdf`);
    } catch {
      setDlError("Could not download the receipt. Please try again.");
    } finally {
      setReceiptBusy(false);
    }
  };

  return (
    <div className="oh-detail">
      <button type="button" className="oh-back" onClick={onBack}>
        <ArrowLeft size={16} /> Back to orders
      </button>

      <header className="oh-card oh-head">
        <div>
          <h2>Order #{displayId}</h2>
          <p className="oh-muted">Placed on {fmtDate(order.createdAt)}</p>
          {showDelivery && (
            <div className="oh-eta">
              {delivery.dateStr && (
                <span className="oh-muted">
                  Est. delivery <strong>{delivery.dateStr}</strong>
                </span>
              )}
              <span className={`oh-pill ${delivery.urgent ? "warn" : "ok-soft"}`}>
                {delivery.urgent ? <AlertTriangle size={13} /> : <Clock size={13} />}
                {delivery.timeLeft}
              </span>
            </div>
          )}
        </div>
        <span className={`oh-status ${tone}`}>{STATUS_LABEL[order.status] || order.status}</span>
      </header>

      <section className="oh-card oh-pad">
        <Stepper status={order.status} />
        {["Cancelled", "Returned"].includes(order.status) && (
          <div className="oh-alert">
            <XCircle size={18} />
            <span>
              This order has been {order.status.toLowerCase()}
              {order.cancelledAt ? ` on ${fmtDate(order.cancelledAt)}` : ""}.
            </span>
          </div>
        )}
      </section>

      <div className="oh-detail-grid">
        <section className="oh-card oh-pad">
          <h3>Products ({order.items?.length || 0})</h3>
          <div className="oh-items">
            {(order.items || []).map((item, i) => (
              <div key={item.id || i} className="oh-item">
                <Thumb src={item.image} name={item.name} size={56} />
                <div className="oh-item-info">
                  <strong title={item.name}>{item.name}</strong>
                  <span className="oh-muted">
                    {item.quantity} × {money(item.price)}
                  </span>
                  {item.variantLabel && <span className="oh-variant">{item.variantLabel}</span>}
                </div>
                <strong className="oh-item-total">{money(item.total || item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
        </section>

        <div className="oh-side">
          <section className="oh-card oh-pad">
            <h3>Order summary</h3>
            <SummaryRow label="Items" value={itemCount} />
            <SummaryRow label="Subtotal" value={money(order.subtotal)} />
            <SummaryRow label="Discount" value={`- ${money(order.discount)}`} tone="bad" />
            <SummaryRow label="Shipping" value={money(order.shippingCharge)} />
            {order.tax > 0 && <SummaryRow label="Tax" value={money(order.tax)} />}
            <div className="oh-total">
              <span>Total</span>
              <strong>{money(order.total)}</strong>
            </div>

            <div className="oh-payment">
              <span className="oh-label">Payment method</span>
              <div className="oh-payment-row">
                <strong>{order.paymentMethod === "COD" ? "Cash on delivery" : order.paymentMethod}</strong>
                <span className={`oh-pill ${order.paymentStatus === "Paid" ? "ok-soft" : "warn"}`}>
                  {order.paymentStatus}
                </span>
              </div>
            </div>

            <div className="oh-dl">
              <button type="button" className="oh-btn-outline" onClick={handleReceipt} disabled={receiptBusy}>
                {receiptBusy ? <Loader2 size={14} className="oh-spin" /> : <Receipt size={14} />}
                {receiptBusy ? "Generating…" : "Receipt"}
              </button>
              <button type="button" className="oh-btn-primary" onClick={handleInvoice} disabled={invoiceBusy}>
                {invoiceBusy ? <Loader2 size={14} className="oh-spin" /> : <Download size={14} />}
                {invoiceBusy ? "Downloading…" : "Invoice"}
              </button>
            </div>
            {dlError && <p className="oh-error">{dlError}</p>}
          </section>

          <section className="oh-card oh-pad">
            <h3>Delivery address</h3>
            <strong>{addr.name}</strong>
            <p className="oh-muted">
              {addr.phone}
              {addr.altPhone ? `, ${addr.altPhone}` : ""}
            </p>
            <p className="oh-muted">{fullAddr}</p>
          </section>

          {showDriver && (
            <section className="oh-card oh-pad">
              <h3>Delivery agent</h3>
              {driver ? (
                <div className="oh-driver">
                  <span className="oh-driver-ico">
                    <User size={18} />
                  </span>
                  <div className="oh-driver-info">
                    <strong>{driver.fullName || driver.name || "Agent"}</strong>
                    <span className="oh-muted">{driver.phone || "—"}</span>
                    {driver.vehicleType && (
                      <span className="oh-muted">
                        {driver.vehicleType}
                        {driver.vehicleNumber ? ` · ${driver.vehicleNumber}` : ""}
                      </span>
                    )}
                  </div>
                  {driver.phone && (
                    <a className="oh-call" href={`tel:${driver.phone}`} aria-label="Call delivery agent">
                      <Phone size={15} />
                    </a>
                  )}
                </div>
              ) : (
                <p className="oh-muted">Assigning a delivery agent…</p>
              )}
            </section>
          )}

          {["Pending", "Processing"].includes(order.status) && (
            <button
              type="button"
              className="oh-btn-danger"
              onClick={() => onCancel(order.id)}
              disabled={cancelling}
            >
              {cancelling && <Loader2 size={15} className="oh-spin" />}
              {cancelling ? "Cancelling…" : "Cancel order"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

const OrderRow = ({ order, onView }) => {
  const qty = (order.items || []).reduce((s, i) => s + (i.quantity || 0), 0);
  const displayId = order.orderNumber || order.id?.slice(-8).toUpperCase();
  const tone = statusTone(order.status);
  return (
    <article className="oh-row">
      <div className="oh-row-main">
        <div className="oh-row-top">
          <strong>Order #{displayId}</strong>
          <span className={`oh-status ${tone}`}>{STATUS_LABEL[order.status] || order.status}</span>
        </div>
        <span className="oh-muted">Placed on {fmtDate(order.createdAt)}</span>
      </div>
      <div className="oh-row-meta">
        <span>Qty {qty}</span>
        <strong>{money(order.total)}</strong>
      </div>
      <button type="button" className="oh-btn-outline" onClick={() => onView(order.id)}>
        View details
      </button>
    </article>
  );
};

export default function OrderHistoryTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("Pending");
  const [detailOrder, setDetailOrder] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = "success") => setToast({ message, type }), []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiFetchOrders();
      setOrders(Array.isArray(data) ? data : data?.orders || []);
    } catch {
      showToast("Failed to load orders", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleView = async (id) => {
    setDetailLoading(true);
    try {
      const data = await apiFetchOrder(id);
      setDetailOrder(data?.order || null);
    } catch {
      showToast("Failed to load order details", "error");
    } finally {
      setDetailLoading(false);
    }
  };

  const handleCancel = async (id) => {
    setCancelling(true);
    try {
      const data = await apiCancelOrder(id);
      if (data?.success) {
        setDetailOrder(data.order);
        setOrders((prev) => prev.map((o) => (o.id === id ? data.order : o)));
        showToast("Order cancelled");
      } else {
        showToast(data?.message || "This order cannot be cancelled", "error");
      }
    } catch {
      showToast("Something went wrong", "error");
    } finally {
      setCancelling(false);
    }
  };

  const tabCounts = TAB_ORDER.reduce((acc, tab) => {
    const st = TAB_STATUSES[tab];
    acc[tab] = st ? orders.filter((o) => st.includes(o.status)).length : orders.length;
    return acc;
  }, {});

  const st = TAB_STATUSES[activeTab];
  const visibleOrders = st ? orders.filter((o) => st.includes(o.status)) : orders;

  let content;
  if (detailLoading) {
    content = (
      <div className="oh-loading">
        <Loader2 size={22} className="oh-spin" /> Loading order…
      </div>
    );
  } else if (detailOrder) {
    content = (
      <OrderDetail
        order={detailOrder}
        onBack={() => setDetailOrder(null)}
        onCancel={handleCancel}
        cancelling={cancelling}
      />
    );
  } else {
    content = (
      <>
        <h1 className="oh-title">Order history</h1>

        <div className="oh-tabs" role="tablist">
          {TAB_ORDER.map((tab) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={activeTab === tab}
              className={activeTab === tab ? "on" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {tab} <span>{loading ? "…" : tabCounts[tab] || 0}</span>
            </button>
          ))}
        </div>

        {loading ? (
          <div className="oh-list">
            {[0, 1, 2].map((i) => (
              <div key={i} className="oh-row">
                <div className="oh-row-main" style={{ flex: 1 }}>
                  <Skel w="40%" h={13} />
                  <Skel w="25%" h={10} />
                </div>
                <Skel w={80} h={26} r={20} />
              </div>
            ))}
          </div>
        ) : visibleOrders.length === 0 ? (
          <div className="oh-empty">
            <span className="oh-empty-ico">
              <ClipboardList size={24} />
            </span>
            <h3>No {activeTab === "All" ? "" : activeTab.toLowerCase() + " "}orders</h3>
            <p className="oh-muted">Orders in this category will appear here.</p>
          </div>
        ) : (
          <div className="oh-list">
            {visibleOrders.map((o) => (
              <OrderRow key={o.id} order={o} onView={handleView} />
            ))}
          </div>
        )}
      </>
    );
  }

  return (
    <div className="oh">
      <style>{CSS}</style>
      {content}
      {toast && (
        <div className={`oh-toast ${toast.type}`}>
          {toast.type === "error" && <AlertTriangle size={15} />}
          {toast.message}
        </div>
      )}
    </div>
  );
}

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:wght@600;700;800&family=Figtree:wght@400;500;600;700&display=swap');

:root {
  --ink:#0b2a33; --teal:#0aa5bb; --teal-d:#078a9c; --teal-soft:#e9f6f8;
  --saffron:#ffb41f; --saffron-soft:#fff5dc; --bg:#f5f7f7; --line:#e3e9ea;
  --muted:#5f7379; --danger:#d9434a; --ok:#1f8a5e; --warn:#b8741a; --info:#0b6fa0;
}

.oh {
  font-family:'Figtree',system-ui,sans-serif; color:var(--ink);
}
.oh *, .oh *::before, .oh *::after { box-sizing:border-box; }
.oh button, .oh-toast { font-family:'Figtree',system-ui,sans-serif; cursor:pointer; }
.oh h1, .oh h2, .oh h3 { font-family:'Bricolage Grotesque','Figtree',sans-serif; margin:0; }
.oh :focus-visible { outline:2px solid var(--teal); outline-offset:2px; }
.oh-muted { color:var(--muted); font-size:13px; margin:0; }
.oh-title { font-size:24px; font-weight:800; margin:0 0 16px; }
.oh-spin { animation:oh-spin .8s linear infinite; }
@keyframes oh-spin { to { transform:rotate(360deg); } }
@keyframes oh-pulse { 0%,100%{opacity:1} 50%{opacity:.5} }
@keyframes oh-in { from{opacity:0; transform:translateY(6px)} to{opacity:1; transform:none} }

.oh-card { background:#fff; border:1px solid var(--line); border-radius:12px; }
.oh-pad { padding:18px; }
.oh-card h3 { font-size:15px; font-weight:800; margin-bottom:12px; }

.oh-skel { display:block; background:#eef3f4; animation:oh-pulse 1.4s ease-in-out infinite; }

.oh-tabs {
  display:flex; gap:4px; border-bottom:1px solid var(--line); margin-bottom:16px;
  overflow-x:auto; scrollbar-width:none;
}
.oh-tabs::-webkit-scrollbar { display:none; }
.oh-tabs button {
  flex:none; display:inline-flex; align-items:center; gap:6px; height:42px; padding:0 14px;
  border:0; border-bottom:2px solid transparent; margin-bottom:-1px; background:none;
  font-weight:600; font-size:14px; color:var(--muted); white-space:nowrap;
}
.oh-tabs button span {
  font-size:12px; font-weight:700; background:var(--bg); color:var(--muted);
  padding:1px 7px; border-radius:999px;
}
.oh-tabs button:hover { color:var(--ink); }
.oh-tabs button.on { color:var(--ink); border-bottom-color:var(--teal); }
.oh-tabs button.on span { background:var(--ink); color:#fff; }

.oh-list { display:flex; flex-direction:column; gap:10px; }
.oh-row {
  display:flex; align-items:center; gap:14px; flex-wrap:wrap; background:#fff;
  border:1px solid var(--line); border-radius:12px; padding:16px 18px;
  animation:oh-in .25s ease; transition:border-color .2s;
}
.oh-row:hover { border-color:#c9dadd; }
.oh-row-main { flex:1 1 220px; min-width:0; display:flex; flex-direction:column; gap:4px; }
.oh-row-top { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
.oh-row-top strong { font-size:15px; font-weight:800; }
.oh-row-meta { display:flex; flex-direction:column; align-items:flex-end; gap:2px; font-size:13px; color:var(--muted); }
.oh-row-meta strong { font-size:15px; color:var(--ink); }

.oh-status {
  display:inline-flex; align-items:center; height:24px; padding:0 10px; border-radius:999px;
  font-size:12px; font-weight:700; background:var(--bg); color:var(--muted); white-space:nowrap;
}
.oh-status.ok { background:#e6f6ef; color:var(--ok); }
.oh-status.bad { background:#fdecec; color:var(--danger); }
.oh-status.info { background:var(--teal-soft); color:var(--teal-d); }
.oh-status.warn { background:var(--saffron-soft); color:var(--warn); }

.oh-pill {
  display:inline-flex; align-items:center; gap:5px; height:24px; padding:0 9px; border-radius:6px;
  font-size:12px; font-weight:700; background:var(--bg); color:var(--muted);
}
.oh-pill.ok-soft { background:#e6f6ef; color:var(--ok); }
.oh-pill.warn { background:var(--saffron-soft); color:var(--warn); }

.oh-btn-outline {
  display:inline-flex; align-items:center; justify-content:center; gap:6px; height:36px; padding:0 14px;
  border:1px solid var(--teal); border-radius:8px; background:#fff; color:var(--teal-d);
  font-weight:700; font-size:13px;
}
.oh-btn-outline:hover:not(:disabled) { background:var(--teal-soft); }
.oh-btn-outline:disabled { opacity:.6; cursor:not-allowed; }
.oh-btn-primary {
  display:inline-flex; align-items:center; justify-content:center; gap:6px; height:38px; padding:0 14px;
  border:0; border-radius:8px; background:var(--ink); color:#fff; font-weight:700; font-size:13px;
}
.oh-btn-primary:hover:not(:disabled) { background:#143d48; }
.oh-btn-primary:disabled { opacity:.6; cursor:not-allowed; }
.oh-btn-danger {
  width:100%; height:44px; border:1px solid #f1b5b8; border-radius:10px; background:#fff;
  color:var(--danger); font-weight:700; font-size:14px; display:flex; align-items:center; justify-content:center; gap:8px;
}
.oh-btn-danger:hover:not(:disabled) { background:#fdecec; }
.oh-btn-danger:disabled { opacity:.6; cursor:not-allowed; }

.oh-empty {
  display:flex; flex-direction:column; align-items:center; text-align:center; gap:6px;
  padding:56px 20px; background:#fff; border:1px dashed #cfe0e3; border-radius:12px;
}
.oh-empty h3 { font-size:17px; font-weight:800; margin-top:6px; }
.oh-empty-ico {
  width:52px; height:52px; border-radius:14px; background:var(--teal-soft); color:var(--teal-d);
  display:grid; place-items:center; margin-bottom:4px;
}
.oh-loading { display:flex; align-items:center; justify-content:center; gap:10px; padding:80px 0; color:var(--muted); font-size:14px; }

.oh-back {
  display:inline-flex; align-items:center; gap:6px; height:36px; padding:0 10px; margin-bottom:14px;
  border:0; background:none; color:var(--muted); font-weight:600; font-size:14px; border-radius:8px;
}
.oh-back:hover { background:#fff; color:var(--ink); }
.oh-head { display:flex; justify-content:space-between; align-items:flex-start; gap:12px; flex-wrap:wrap; padding:18px; margin-bottom:12px; }
.oh-head h2 { font-size:20px; font-weight:800; }
.oh-head p { margin-top:4px; }
.oh-eta { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:10px; font-size:13px; }
.oh-eta strong { color:var(--ink); }

.oh-steps { list-style:none; margin:0; padding:4px 0 0; display:grid; grid-template-columns:repeat(5,minmax(0,1fr)); position:relative; }
.oh-steps::before {
  content:""; position:absolute; top:12px; left:10%; right:10%; height:2px; background:var(--line);
}
.oh-steps li { position:relative; display:flex; flex-direction:column; align-items:center; gap:8px; text-align:center; }
.oh-steps li.done .oh-step-dot, .oh-steps li.active .oh-step-dot { background:var(--ink); border-color:var(--ink); color:#fff; }
.oh-steps li.active .oh-step-dot { box-shadow:0 0 0 4px var(--teal-soft); }
.oh-steps li.active .oh-step-dot i { background:#fff; }
.oh-step-dot {
  width:26px; height:26px; border-radius:50%; background:#fff; border:2px solid var(--line);
  display:grid; place-items:center; color:var(--muted); position:relative; z-index:1;
}
.oh-step-dot i { width:8px; height:8px; border-radius:50%; background:#c4cfd2; display:block; }
.oh-step-label { font-size:12px; font-weight:600; color:var(--muted); }
.oh-steps li.done .oh-step-label, .oh-steps li.active .oh-step-label { color:var(--ink); }
.oh-steps li.active .oh-step-label { font-weight:800; }

.oh-alert {
  display:flex; align-items:center; gap:10px; margin-top:16px; padding:12px 14px; border-radius:10px;
  background:#fdecec; color:var(--danger); border:1px solid #f7cdd0; font-size:14px; font-weight:600;
}

.oh-detail-grid { display:grid; grid-template-columns:minmax(0,1fr) 340px; gap:12px; align-items:start; margin-top:12px; }
.oh-side { display:flex; flex-direction:column; gap:12px; }

.oh-items { display:flex; flex-direction:column; }
.oh-item { display:flex; align-items:center; gap:12px; padding:12px 0; border-bottom:1px solid var(--line); }
.oh-item:last-child { border-bottom:0; }
.oh-item-info { flex:1; min-width:0; display:flex; flex-direction:column; gap:3px; }
.oh-item-info strong { font-size:14px; font-weight:700; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.oh-item-total { font-size:14px; flex:none; }
.oh-variant {
  align-self:flex-start; font-size:11px; font-weight:700; color:var(--teal-d); background:var(--teal-soft);
  padding:2px 8px; border-radius:5px; margin-top:2px;
}
.oh-thumb {
  flex:none; border-radius:10px; background:var(--teal-soft); color:var(--teal-d);
  display:grid; place-items:center; overflow:hidden;
}
.oh-thumb img { width:100%; height:100%; object-fit:cover; }

.oh-sum-row { display:flex; justify-content:space-between; gap:10px; font-size:14px; color:var(--muted); padding:5px 0; }
.oh-sum-row strong { color:var(--ink); font-weight:700; }
.oh-sum-row strong.bad { color:var(--danger); }
.oh-total {
  display:flex; justify-content:space-between; align-items:center; margin-top:8px; padding-top:12px;
  border-top:1px solid var(--line); font-size:16px; font-weight:800;
}
.oh-payment { margin-top:14px; border:1px solid var(--line); border-radius:10px; padding:12px 14px; }
.oh-label { display:block; font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:.05em; color:var(--muted); margin-bottom:6px; }
.oh-payment-row { display:flex; justify-content:space-between; align-items:center; gap:8px; flex-wrap:wrap; font-size:14px; }
.oh-dl { display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:14px; }
.oh-dl button { width:100%; }
.oh-error { color:var(--danger); font-size:12px; margin:10px 0 0; }

.oh-side .oh-card strong { font-size:14px; display:block; }
.oh-side .oh-card p { margin:4px 0 0; font-size:13px; line-height:1.5; }

.oh-driver { display:flex; align-items:center; gap:12px; }
.oh-driver-ico {
  width:42px; height:42px; border-radius:50%; background:var(--teal-soft); color:var(--teal-d);
  display:grid; place-items:center; flex:none;
}
.oh-driver-info { flex:1; min-width:0; display:flex; flex-direction:column; gap:2px; }
.oh-driver-info strong { font-size:14px; }
.oh-call {
  width:36px; height:36px; border-radius:50%; background:var(--ink); color:#fff; flex:none;
  display:grid; place-items:center;
}

.oh-toast {
  position:fixed; bottom:24px; left:50%; transform:translateX(-50%); z-index:1100;
  display:flex; align-items:center; gap:8px; background:var(--ink); color:#fff; padding:11px 18px;
  border-radius:10px; font-size:14px; font-weight:600; box-shadow:0 8px 24px rgba(0,0,0,.2);
  animation:oh-in .25s ease; max-width:calc(100vw - 32px); white-space:nowrap;
}
.oh-toast.error { background:var(--danger); }

@media (max-width:900px) {
  .oh-detail-grid { grid-template-columns:1fr; }
}
@media (max-width:640px) {
  .oh-title { font-size:20px; }
  .oh-row { padding:14px; gap:10px; }
  .oh-row-meta { align-items:flex-start; flex-direction:row; gap:12px; width:100%; }
  .oh-row .oh-btn-outline { width:100%; }
  .oh-head h2 { font-size:17px; }
  .oh-steps { grid-template-columns:1fr; gap:0; }
  .oh-steps::before { display:none; }
  .oh-steps li {
    flex-direction:row; align-items:center; text-align:left; gap:12px; padding:6px 0;
  }
  .oh-steps li:not(:last-child)::after {
    content:""; position:absolute; left:12px; top:32px; width:2px; height:calc(100% - 12px); background:var(--line);
  }
  .oh-steps li.done:not(:last-child)::after { background:var(--ink); }
  .oh-step-dot { flex:none; }
  .oh-dl { grid-template-columns:1fr; }
  .oh-pad { padding:14px; }
}
@media (prefers-reduced-motion: reduce) {
  .oh *, .oh *::before, .oh *::after { animation:none !important; transition:none !important; }
}
`;