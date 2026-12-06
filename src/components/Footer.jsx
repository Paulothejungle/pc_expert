
import { Monitor } from "lucide-react";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-logo">
        <Monitor size={20} />
        <span>PC<span className="blue-text">Expert</span></span>
      </div>

      <p>
        Smart Computer Diagnostic System
      </p>

      <p>
        © 2026 PC Expert. All Rights Reserved.
      </p>
    </footer>
  );
}

export default Footer;
