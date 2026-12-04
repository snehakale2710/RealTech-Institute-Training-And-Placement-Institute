import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Bell, ChevronDown, Search } from "lucide-react";

import { getSession } from "../../services/authService";
import "./AdminNavbar.css";

/* Replace with your API / notification state later */
const UNREAD_NOTIFICATIONS = 3;

/* The search box jumps to the page that matches what you type */
const SEARCH_TARGETS = [
  { words: ["dashboard", "home", "overview"], path: "/admin/dashboard" },
  { words: ["student"], path: "/admin/students" },
  { words: ["course"], path: "/admin/courses" },
  { words: ["batch"], path: "/admin/batches" },
  { words: ["attendance"], path: "/admin/attendance" },
  { words: ["fee", "payment", "invoice"], path: "/admin/fees" },
  { words: ["material", "study", "notes"], path: "/admin/study-materials" },
  { words: ["assignment", "homework"], path: "/admin/assignments" },
  { words: ["calendar", "event", "holiday", "schedule"], path: "/admin/calendar" },
  { words: ["notification", "announcement", "message"], path: "/admin/notifications" },
  { words: ["report", "analytics"], path: "/admin/reports" },
  { words: ["setting"], path: "/admin/settings" },
  { words: ["help", "support", "faq"], path: "/admin/help" },
  { words: ["profile", "account", "password"], path: "/admin/profile" },
];

const DEFAULT_PLACEHOLDER =
  "Search students, batches, courses, assignments, payments...";

function AdminNavbar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [missed, setMissed] = useState(false);
  const name = getSession()?.name || "Admin";

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const target = SEARCH_TARGETS.find((t) =>
      t.words.some((w) => q.includes(w) || (q.length >= 3 && w.startsWith(q)))
    );
    if (target) {
      setQuery("");
      setMissed(false);
      navigate(target.path);
    } else {
      setQuery("");
      setMissed(true);
    }
  };

  return (
    <header className="admin-navbar">
      <form className="admin-navbar-search" onSubmit={handleSearch} role="search">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          placeholder={
            missed
              ? "No page found. Try students, fees, batches or reports"
              : DEFAULT_PLACEHOLDER
          }
          aria-label="Search the admin panel"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setMissed(false);
          }}
        />
      </form>

      <div className="admin-navbar-right">
        <button
          type="button"
          className="navbar-icon-btn notification-btn"
          aria-label={`Notifications, ${UNREAD_NOTIFICATIONS} unread`}
          onClick={() => navigate("/admin/notifications")}
        >
          <Bell size={20} />
          {UNREAD_NOTIFICATIONS > 0 && (
            <span className="notification-badge">{UNREAD_NOTIFICATIONS}</span>
          )}
        </button>

        <span className="navbar-divider" aria-hidden="true" />

        <Link
          to="/admin/profile"
          className="navbar-profile"
          style={{ textDecoration: "none" }}
          aria-label="Open your profile"
        >
          <div className="navbar-profile-avatar">{name[0].toUpperCase()}</div>

          <div className="navbar-profile-info">
            <h4>{name}</h4>
            <p>Administrator</p>
          </div>

          <ChevronDown size={16} />
        </Link>
      </div>
    </header>
  );
}

export default AdminNavbar;