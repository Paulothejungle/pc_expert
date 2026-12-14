
import { useState } from "react";
import { registerUser } from "../../services/authService";
import { Link, useNavigate } from "react-router-dom";
import {
  Monitor,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import "../../styles/user.css";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Konfirmasi password tidak sama.");
      return;
    }

    if (password.length < 8) {
      setErrorMessage("Password minimal 8 karakter.");
      return;
    }

    if (!agree) {
      setErrorMessage("Silakan setujui syarat dan ketentuan.");
      return;
    }

    try {
      setLoading(true);

      const result = await registerUser({
        name: name.trim(),
        email: email.trim(),
        password,
      });

      alert(
        result.message ||
          "Registrasi berhasil. Silakan login menggunakan akun Anda."
      );

      navigate("/login");
    } catch (error) {
      setErrorMessage(
        error.message || "Registrasi gagal. Silakan coba lagi."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-shell">
        {/* LEFT PANEL */}
        <section className="register-aside">
          <div className="register-grid" />

          <div className="register-glow register-glow-one" />
          <div className="register-glow register-glow-two" />

          <Link to="/" className="register-brand">
            <div className="register-brand-icon">
              <Monitor size={23} />
            </div>
            <span>
              PC<span>Expert</span>
            </span>
          </Link>

          <div className="register-aside-content">
            <span className="register-eyebrow">
              <span className="register-online-dot" />
              JOIN PC EXPERT
            </span>

            <h1>
              Start Your
              <br />
              <span>Smart Diagnosis.</span>
            </h1>

            <p>
              Buat akun PC Expert dan nikmati kemudahan
              mengidentifikasi masalah komputer serta
              menyimpan riwayat pemeriksaanmu.
            </p>

            <div className="register-benefits">
              <div className="register-benefit-item">
                <div className="register-benefit-icon">
                  <ShieldCheck size={19} />
                </div>
                <span>Diagnosis komputer lebih mudah</span>
              </div>

              <div className="register-benefit-item">
                <div className="register-benefit-icon">
                  <Monitor size={19} />
                </div>
                <span>Riwayat pemeriksaan tersimpan</span>
              </div>

              <div className="register-benefit-item">
                <div className="register-benefit-icon">
                  <User size={19} />
                </div>
                <span>Akun pribadi PC Expert</span>
              </div>
            </div>
          </div>

          <div className="register-aside-footer">
            <span>© 2026 PC Expert</span>
            <span>Computer Diagnostic System</span>
          </div>
        </section>

        {/* RIGHT PANEL */}
        <section className="register-main">
          <div className="register-top">
            <span>Already have an account?</span>
            <Link to="/login">Sign in</Link>
          </div>

          <div className="register-content">
            <div className="register-heading">
              <span className="register-label">CREATE ACCOUNT</span>

              <h2>Create your account</h2>

              <p>
                Lengkapi informasi berikut untuk mulai
                menggunakan PC Expert.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="register-form">
              {/* NAME */}
              <div className="register-field">
                <label htmlFor="register-name">Full Name</label>

                <div className="register-input-wrap">
                  <User size={19} />

                  <input
                    id="register-name"
                    type="text"
                    placeholder="Masukkan nama lengkap"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              {/* EMAIL */}
              <div className="register-field">
                <label htmlFor="register-email">Email Address</label>

                <div className="register-input-wrap">
                  <Mail size={19} />

                  <input
                    id="register-email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {/* PASSWORD */}
              <div className="register-field">
                <label htmlFor="register-password">Password</label>

                <div className="register-input-wrap">
                  <Lock size={19} />

                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Buat password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="register-eye-button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Sembunyikan password"
                        : "Lihat password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* CONFIRM PASSWORD */}
              <div className="register-field">
                <label htmlFor="register-confirm">
                  Confirm Password
                </label>

                <div className="register-input-wrap">
                  <Lock size={19} />

                  <input
                    id="register-confirm"
                    type={showConfirm ? "text" : "password"}
                    placeholder="Ulangi password"
                    value={confirmPassword}
                    onChange={(event) =>
                      setConfirmPassword(event.target.value)
                    }
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="register-eye-button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={
                      showConfirm
                        ? "Sembunyikan konfirmasi password"
                        : "Lihat konfirmasi password"
                    }
                  >
                    {showConfirm ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              {/* AGREEMENT */}
              <label className="register-agree">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(event) => setAgree(event.target.checked)}
                />

                <span>
                  Saya menyetujui syarat dan ketentuan penggunaan
                  PC Expert.
                </span>
              </label>

              {/* ERROR MESSAGE */}
              {errorMessage && (
                <div
                  role="alert"
                  style={{
                    padding: "11px 13px",
                    borderRadius: "9px",
                    background: "#fff0f0",
                    color: "#c03939",
                    fontSize: "13px",
                    lineHeight: 1.5,
                  }}
                >
                  {errorMessage}
                </div>
              )}

              {/* SUBMIT */}
              <button
                type="submit"
                className="register-submit"
                disabled={loading}
                style={{
                  opacity: loading ? 0.7 : 1,
                  cursor: loading ? "not-allowed" : "pointer",
                }}
              >
                {loading ? "Memproses Registrasi..." : "Create Account"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <div className="register-secure-note">
              <ShieldCheck size={16} />
              <span>Informasi akunmu akan dijaga dengan aman.</span>
            </div>
          </div>

          <div className="register-main-footer">
            PC Expert — Intelligent Computer Diagnosis
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;
