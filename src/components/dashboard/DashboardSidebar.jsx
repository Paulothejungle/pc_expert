
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Monitor,
  LayoutDashboard,
  Stethoscope,
  MessageCircle,
  History,
  User,
  LogOut,
  Menu,
  X,
  Cpu,
} from "lucide-react";

function DashboardSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    {
      name: "Dashboard",
      path: "/dashboard",
      icon: LayoutDashboard,
    },
    {
      name: "Diagnosis",
      path: "/diagnosis",
      icon: Stethoscope,
    },
    {
      name: "AI Chatbot",
      path: "/chatbot",
      icon: MessageCircle,
    },
    {
      name: "Riwayat Diagnosis",
      path: "/history",
      icon: History,
    },
    {
      name: "Profil Saya",
      path: "/profile",
      icon: User,
    },
  ];

  const handleLogout = () => {
    const confirmLogout = window.confirm(
      "Apakah kamu yakin ingin keluar?"
    );

    if (!confirmLogout) return;

    localStorage.removeItem("access_token");
    localStorage.removeItem("user_name");

    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <>
      {/* Mobile Toggle */}
      <button
        className="dashboard-mobile-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Toggle sidebar"
      >
        {isOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Overlay Mobile */}
      {isOpen && (
        <div
          className="dashboard-sidebar-overlay"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`dashboard-sidebar ${
          isOpen ? "dashboard-sidebar-open" : ""
        }`}
      >
        {/* Logo */}
        <Link
          to="/dashboard"
          className="dashboard-sidebar-brand"
          onClick={() => setIsOpen(false)}
        >
          <div className="dashboard-logo-icon">
            <Monitor size={23} />
          </div>

          <div>
            <h2>PC Expert</h2>
            <span>Computer Diagnosis</span>
          </div>
        </Link>

        {/* Menu */}
        <div className="dashboard-sidebar-menu">
          <p className="dashboard-menu-label">MENU UTAMA</p>

          <nav>
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`dashboard-menu-item ${
                    isActive(item.path) ? "active" : ""
                  }`}
                >
                  <Icon size={19} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom */}
        <div className="dashboard-sidebar-bottom">
          <div className="dashboard-sidebar-help">
            <div className="dashboard-help-icon">
              <Cpu size={20} />
            </div>

            <div>
              <strong>PC Expert</strong>
              <p>Solusi masalah komputer Anda.</p>
            </div>
          </div>

          <button
            className="dashboard-logout"
            onClick={handleLogout}
          >
            <LogOut size={19} />
            <span>Keluar</span>
          </button>
        </div>
      </aside>
    </>
  );
}

export default DashboardSidebar;
