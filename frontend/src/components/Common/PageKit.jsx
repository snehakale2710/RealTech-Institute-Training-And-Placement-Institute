import { useEffect } from "react";
import { X } from "lucide-react";

import "./pageKit.css";

/* Small building blocks shared by the newer pages. They use the same
   look as the admin Students, Batches and Dashboard pages. */

export function PageHeader({ icon: Icon, title, text, children }) {
  return (
    <header className="pk-head">
      <div className="pk-title-row">
        <span className="pk-title-icon" aria-hidden="true">
          <Icon size={30} strokeWidth={1.8} />
        </span>
        <div className="pk-title-text">
          <h1>{title}</h1>
          <p>{text}</p>
        </div>
      </div>
      {children && <div className="pk-actions">{children}</div>}
    </header>
  );
}

/* items: [{ Icon, title, value, note, tone, onClick }] */
export function Tiles({ items, label }) {
  return (
    <section className="pk-summary" aria-label={label}>
      {items.map(({ Icon, title, value, note, tone, onClick }) => {
        const body = (
          <>
            <span className={`pk-tile-icon ${tone ? `tone-${tone}` : ""}`} aria-hidden="true">
              <Icon size={24} />
            </span>
            <span className="pk-tile-text">
              <span className="pk-tile-title">{title}</span>
              <strong>{value}</strong>
              <span className="pk-tile-note">{note}</span>
            </span>
          </>
        );
        return onClick ? (
          <button key={title} type="button" className="pk-tile is-link" onClick={onClick}>
            {body}
          </button>
        ) : (
          <div key={title} className="pk-tile">{body}</div>
        );
      })}
    </section>
  );
}

export function Notice({ notice, onClose }) {
  if (!notice) return null;
  return (
    <div className={`pk-notice pk-notice-${notice.type || "success"}`} role="status">
      <span>{notice.text}</span>
      <button type="button" onClick={onClose} aria-label="Dismiss message">
        <X size={16} />
      </button>
    </div>
  );
}

export function Modal({ title, onClose, children, wide }) {
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="pk-modal-overlay" onClick={onClose}>
      <div
        className={`pk-modal ${wide ? "pk-modal-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="pk-modal-header">
          <h3>{title}</h3>
          <button type="button" className="pk-modal-close" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

/* tone: good | bad | warn | info | mute */
export function Pill({ tone = "mute", children }) {
  return <span className={`pk-pill pk-pill-${tone}`}>{children}</span>;
}

/* tone: good | warn | bad (empty = brand orange) */
export function Bar({ value, tone, label }) {
  return (
    <div
      className={`pk-bar ${tone ? `pk-bar-${tone}` : ""}`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <div className="pk-bar-fill" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

/* data: [{ label, value }] */
export function BarChart({ data, max, format = (v) => v, label }) {
  const top = max || Math.max(...data.map((d) => d.value), 1);
  return (
    <div
      className="pk-chart"
      role="img"
      aria-label={`${label}: ${data.map((d) => `${d.label} ${format(d.value)}`).join(", ")}`}
    >
      {data.map((d) => (
        <div className="pk-chart-col" key={d.label}>
          <span className="pk-chart-value">{format(d.value)}</span>
          <div className="pk-chart-track">
            <div className="pk-chart-bar" style={{ height: `${(d.value / top) * 100}%` }} />
          </div>
          <span className="pk-chart-label">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function Empty({ children }) {
  return <div className="pk-empty">{children}</div>;
}