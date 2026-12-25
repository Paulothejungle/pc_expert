
import { Monitor, Menu } from "lucide-react";
import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav className="navbar">
      <Link to="/" className="nav-logo">
        <div className="logo-icon">
          <Monitor size={23} />
        </div>

        <span>
          PC<span className="blue-text">Expert</span>
        </span>
      </Link>

      <div className="nav-links">
        <Link to="/">Beranda</Link>
        <Link to="/#features">Fitur</Link>
        <Link to="/#how-it-works">Cara Kerja</Link>
      </div>

      <Link to="/login" className="nav-button">
        Mulai Sekarang
      </Link>

      <button className="mobile-menu" aria-label="Buka menu">
        <Menu size={24} />
      </button>
    </nav>
  );
}

export default Navbar;
