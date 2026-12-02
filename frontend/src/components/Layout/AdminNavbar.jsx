import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, ChevronDown, Search } from "lucide-react";

import "./AdminNavbar.css";

/* Replace with your API / notification state later */
const UNREAD_NOTIFICATIONS = 3;

function AdminNavbar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    // TODO: connect to a global search page / API
    console.log("Search:", query.trim());
  };

  return (
    <header className="admin-navbar">
      <form className="admin-navbar-search" onSubmit={handleSearch} role="search">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          placeholder="Search students, batches, courses, assignments, payments..."
          aria-label="Search the admin panel"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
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

        <div className="navbar-profile">
          <div className="navbar-profile-avatar">A</div>

          <div className="navbar-profile-info">
            <h4>Admin</h4>
            <p>Administrator</p>
          </div>

          <ChevronDown size={16} />
        </div>
      </div>
    </header>
  );
}

export default AdminNavbar;