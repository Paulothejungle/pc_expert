
import { Monitor, Menu } from "lucide-react";

function Navbar() {
  return (
    <nav className="navbar">
      <a href="/" className="nav-logo">
        <div className="logo-icon">
          <Monitor size={23} />
        </div>
        <span>PC<span className="blue-text">Expert</span></span>
      </a>

      <div className="nav-links">
        <a href="#home">Home</a>
        <a href="#features">Features</a>
        <a href="#how-it-works">How It Works</a>
      </div>

      <a href="/login" className="nav-button">
        Get Started
      </a>

      <button className="mobile-menu" aria-label="Open menu">
        <Menu size={24} />
      </button>
    </nav>
  );
}

export default Navbar;
