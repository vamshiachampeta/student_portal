import { NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  BookOpen,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Mail
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="app-shell">

      {/* Sidebar */}
      <aside className="sidebar">

        <div className="brand">
          <GraduationCap size={28} />
          <span>CampusPortal</span>
        </div>

        {/* Student Profile */}
        <div className="profile-mini">
          <div className="avatar">
            {user?.name?.charAt(0)?.toUpperCase() || "S"}
          </div>

          <div>
            <strong>{user?.name || "Student"}</strong>
            <small>{user?.role || "student"}</small>
          </div>
        </div>

        {/* Navigation */}
        <nav>

          <NavLink to="/dashboard">
            <LayoutDashboard size={18} />
            Dashboard
          </NavLink>

          <NavLink to="/courses">
            <BookOpen size={18} />
            Courses
          </NavLink>

          <NavLink to="/grades">
            <GraduationCap size={18} />
            Grades
          </NavLink>

          <NavLink to="/messages">
            <Mail size={18} />
            Messages
          </NavLink>

        </nav>

        {/* Logout */}
        <button
          className="logout-button"
          onClick={handleLogout}
        >
          <LogOut size={18} />
          Sign out
        </button>

      </aside>

      {/* Main Content */}
      <main className="main-area">

        {/* Header */}
        <header className="topbar">

          <div>
            <span className="eyebrow">
              STUDENT WORKSPACE
            </span>

            <h2>
              Welcome, {user?.name?.split(" ")[0] || "Student"}
            </h2>
          </div>

          <div className="topbar-user">
            <span className="status-dot"></span>
            Online

            <div className="avatar small">
              {user?.name?.charAt(0)?.toUpperCase() || "S"}
            </div>
          </div>

        </header>

        {/* Page Content */}
        <div className="content">
          <Outlet />
        </div>

      </main>

    </div>
  );
}
