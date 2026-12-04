import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Bell, ChevronDown } from "lucide-react";

import { getSession } from "../../services/authService";
import "./StudentNavbar.css";

/* Replace with your API / notification state later */
const UNREAD_NOTIFICATIONS = 3;

/* The search box jumps to the page that matches what you type */
const SEARCH_TARGETS = [
  { words: ["dashboard", "home"], path: "/student/dashboard" },
  { words: ["profile", "account", "password"], path: "/student/profile" },
  { words: ["course", "subject"], path: "/student/courses" },
  { words: ["batch", "class", "teacher", "meeting", "schedule"], path: "/student/my-batch" },
  { words: ["attendance"], path: "/student/attendance" },
  { words: ["assignment", "homework", "marks"], path: "/student/assignments" },
  { words: ["fee", "payment", "receipt"], path: "/student/fees" },
  { words: ["material", "study", "notes"], path: "/student/study-material" },
  { words: ["notification", "announcement"], path: "/student/notifications" },
];

const DEFAULT_PLACEHOLDER = "Search classes, teachers, materials...";

const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

function StudentNavbar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [missed, setMissed] = useState(false);
  const name = getSession()?.name || "Student";

  const handleSearch = (e) => {
    e.preventDefault();
    const q = query.trim().toLowerCase();
    if (!q) return;
    const target = SEARCH_TARGETS.find((t) =>
      t.words.some((w) => q.includes(w) || (q.length >= 3 && w.startsWith(q)))
    );
    setQuery("");
    setMissed(!target);
    if (target) navigate(target.path);
  };

  return (
    <header className="student-navbar">
      <form className="student-navbar-search" onSubmit={handleSearch} role="search">
        <Search size={19} aria-hidden="true" />
        <input
          type="search"
          placeholder={
            missed ? "No page found. Try classes, fees or assignments" : DEFAULT_PLACEHOLDER
          }
          aria-label="Search your portal"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setMissed(false);
          }}
        />
      </form>

      <div className="student-navbar-right">
        <button
          type="button"
          className="student-navbar-bell"
          aria-label={`Notifications, ${UNREAD_NOTIFICATIONS} unread`}
          onClick={() => navigate("/student/notifications")}
        >
          <Bell size={20} />
          {UNREAD_NOTIFICATIONS > 0 && <span className="student-navbar-dot" />}
        </button>

        <Link to="/student/profile" className="student-navbar-profile" aria-label="Open your profile">
          <div className="student-navbar-avatar">{initials(name)}</div>

          <div className="student-navbar-info">
            <h4>{name}</h4>
          </div>

          <ChevronDown size={16} />
        </Link>
      </div>
    </header>
  );
}

export default StudentNavbar;