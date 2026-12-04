import { NavLink } from "react-router-dom";

import {
  LayoutDashboard,
  Users,
  BookOpen,
  Layers,
  ClipboardCheck,
  IndianRupee,
  FileText,
  ClipboardList,
  CalendarDays,
  Bell,
  ChartColumn,
  Settings,
  CircleHelp,
  LogOut,
} from "lucide-react";

import { logout } from "../../services/authService";
import "./AdminSidebar.css";

const menuGroups = [
  {
    title: null,
    items: [
      {
        name: "Dashboard",
        sub: "Institute overview and KPIs",
        path: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Institute management",
    items: [
      { name: "Students", path: "/admin/students", icon: Users },
      { name: "Courses", path: "/admin/courses", icon: BookOpen },
      { name: "Batches", path: "/admin/batches", icon: Layers },
    ],
  },
  {
    title: "Operations",
    items: [
      { name: "Attendance", path: "/admin/attendance", icon: ClipboardCheck },
      { name: "Fees & Payments", path: "/admin/fees", icon: IndianRupee },
    ],
  },
  {
    title: "Academic resources",
    items: [
      { name: "Study Materials", path: "/admin/study-materials", icon: FileText },
      { name: "Assignments", path: "/admin/assignments", icon: ClipboardList },
      { name: "Calendar", path: "/admin/calendar", icon: CalendarDays },
    ],
  },
  {
    title: "Communication",
    items: [
      {
        name: "Notifications & Announcements",
        path: "/admin/notifications",
        icon: Bell,
      },
    ],
  },
  {
    title: "Analytics & administration",
    items: [
      { name: "Reports", path: "/admin/reports", icon: ChartColumn },
      { name: "Settings", path: "/admin/settings", icon: Settings },
      { name: "Help & Support", path: "/admin/help", icon: CircleHelp },
    ],
  },
];

function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar-logo">
        <svg
          className="admin-logo-mark"
          width="40"
          height="38"
          viewBox="0 0 40 38"
          aria-hidden="true"
        >
          <path d="M20 2 38 36h-8.5L20 17.5 10.5 36H2L20 2Z" fill="#ff790d" />
          <path d="M20 22.5 25 31l-5 5-5-5 5-8.5Z" fill="#30251f" />
        </svg>

        <div className="admin-logo-text">
          <h3>
            REALTECH <span>INSTITUTE</span>
          </h3>
          <p>Learn &bull; Build &bull; Grow</p>
        </div>
      </div>

      <nav className="admin-sidebar-menu" aria-label="Admin navigation">
        {menuGroups.map((group, index) => (
          <div className="sidebar-group" key={group.title || index}>
            {group.title && (
              <p className="sidebar-section-title">{group.title}</p>
            )}

            {group.items.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  title={item.name}
                  className={({ isActive }) =>
                    `admin-menu-item ${isActive ? "active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />
                  <span className="admin-menu-label">
                    <span className="admin-menu-name">{item.name}</span>
                    {item.sub && (
                      <span className="admin-menu-sub">{item.sub}</span>
                    )}
                  </span>
                </NavLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="admin-sidebar-footer">
        {/* logout() clears the session, then the link opens the login page */}
        <NavLink
          to="/login"
          className="admin-menu-item admin-logout"
          title="Logout"
          onClick={logout}
        >
          <LogOut size={19} strokeWidth={1.8} />
          <span className="admin-menu-label">
            <span className="admin-menu-name">Logout</span>
          </span>
        </NavLink>
      </div>
    </aside>
  );
}

export default AdminSidebar;