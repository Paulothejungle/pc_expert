
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Monitor,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
  User,
} from "lucide-react";

import { loginUser } from "../../services/authService";
import "../../styles/user.css";

function Login() {
  const navigate = useNavigate();
  const [rememberMe, setRememberMe] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (!email.trim() || !password) {
      setErrorMessage("Email dan password wajib diisi.");
      return;
    }

    try {
      setLoading(true);

      await loginUser({
        email: email.trim(),
        password,
      });

      navigate("/dashboard", { replace: true });
    } catch (error) {
      setErrorMessage(
        error.message || "Login gagal. Periksa email dan password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-login-page">
      <div className="auth-login-shell">

        {/* LEFT PANEL */}
        <section className="auth-login-aside">
          <Link to="/" className="auth-login-brand">
            <span className="auth-brand-symbol">
              <Monitor size={21} strokeWidth={2} />
            </span>
            <span>PC Expert</span>
          </Link>

          <div className="auth-aside-content">
            <span className="auth-kicker">
              COMPUTER DIAGNOSTIC SYSTEM
            </span>

            <h1>
              Understand your PC.
              <br />
              <span>Fix it with confidence.</span>
            </h1>

            <p>
              Kenali masalah komputer, pahami penyebabnya,
              dan temukan langkah perbaikan yang tepat
              melalui satu platform.
            </p>

            <div className="auth-aside-divider" />

            <div className="auth-aside-bottom">
              <div className="auth-aside-icon">
                <ShieldCheck size={20} />
              </div>
              <div>
                <strong>Diagnosis lebih terarah</strong>
                <span>
                  Informasi dan solusi untuk masalah komputer.
                </span>
              </div>
            </div>
          </div>

          <div className="auth-aside-footer">
            <span>© 2026 PC Expert</span>
            <span>Computer Support Platform</span>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="auth-login-main">
          <div className="auth-login-top">
            <span>Belum punya akun?</span>
            <Link to="/register">
              Buat akun <ArrowRight size={15} />
            </Link>
          </div>

          <div className="auth-login-content">
            <div className="auth-heading">
              <span className="auth-kicker">WELCOME BACK</span>
              <h2>Masuk ke akunmu</h2>
              <p>
                Masukkan email dan password untuk melanjutkan
                ke PC Expert.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-field">
                <label htmlFor="login-email">Email</label>

                <div className="auth-input-wrap">
                  <Mail size={18} />
                  <input
                    id="login-email"
                    type="email"
                    placeholder="nama@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <label htmlFor="login-password">Password</label>

                <div className="auth-input-wrap">
                  <Lock size={18} />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="auth-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Tampilkan password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="auth-form-options">
                <label className="auth-remember">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>Ingat saya</span>
                </label>

                <Link to="/forgot-password">
                  Lupa password?
                </Link>
              </div>

              <button type="submit" className="auth-submit">
                Masuk ke akun
                <ArrowRight size={18} />
              </button>
            </form>

            <div className="auth-security-note">
              <ShieldCheck size={17} />
              <span>Informasi akunmu terlindungi.</span>
            </div>
          </div>

          <footer className="auth-login-footer">
            <span>PC Expert</span>
            <span>Built for better computer care.</span>
          </footer>
        </section>
      </div>
    </main>
  );
}

export default Login;
