
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  GraduationCap,
  ShieldCheck,
  Pencil,
  Save,
  X,
  Camera,
  LockKeyhole,
  CalendarDays,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  LogOut,
} from "lucide-react";

import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import {
  getProfile,
  updateProfile,
} from "../../services/profileService";

import "../../styles/user.css";
import "../../styles/profile.css";

function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState({
    name: "",
    email: "",
    phone: "",
    institution: "",
  });

  const [form, setForm] = useState({
    name: "",
    phone: "",
    institution: "",
  });

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    const data = getProfile();

    setProfile(data);
    setForm({
      name: data.name,
      phone: data.phone,
      institution: data.institution,
    });
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSave = (event) => {
    event.preventDefault();

    if (!form.name.trim()) {
      setNotice({
        type: "error",
        text: "Nama tidak boleh kosong.",
      });
      return;
    }

    setSaving(true);

    try {
      const updated = updateProfile(form);

      setProfile(updated);
      setForm({
        name: updated.name,
        phone: updated.phone,
        institution: updated.institution,
      });

      setEditing(false);
      setNotice({
        type: "success",
        text: "Perubahan profil berhasil disimpan di browser ini.",
      });
    } catch {
      setNotice({
        type: "error",
        text: "Gagal menyimpan perubahan profil.",
      });
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setForm({
      name: profile.name,
      phone: profile.phone,
      institution: profile.institution,
    });

    setEditing(false);
    setNotice(null);
  };

  const handleLogout = () => {
    const confirmed = window.confirm(
      "Apakah kamu yakin ingin keluar dari akun?"
    );

    if (!confirmed) return;

    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user_name");
    localStorage.removeItem("user_email");
    localStorage.removeItem("pc_expert_profile");

    navigate("/login");
  };

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");

  return (
    <div className="diagnosis-dashboard-layout profile-layout">
      <DashboardSidebar />

      <main className="diagnosis-main-content profile-main">
        <div className="profile-page">

          {/* HEADER */}
          <header className="profile-hero">
            <div>
              <span className="profile-eyebrow">
                PC EXPERT / ACCOUNT
              </span>

              <h1>Profil Saya</h1>

              <p>
                Kelola informasi akun dan data pribadi
                yang digunakan pada PC Expert.
              </p>
            </div>

            <div className="profile-hero-icon">
              <UserRound size={38} />
            </div>
          </header>

          {/* PROFILE CONTENT */}
          <div className="profile-content">

            {/* PROFILE IDENTITY */}
            <section className="profile-identity-card">
              <div className="profile-cover" />

              <div className="profile-identity-body">
                <div className="profile-avatar">
                  {initials || <UserRound size={38} />}
                </div>

                <div className="profile-identity-info">
                  <h2>{profile.name}</h2>

                  <p>
                    {profile.email || "Email belum tersedia"}
                  </p>

                  <span className="profile-account-badge">
                    <ShieldCheck size={14} />
                    Akun PC Expert
                  </span>
                </div>

                {!editing && (
                  <button
                    type="button"
                    className="profile-edit-button"
                    onClick={() => {
                      setEditing(true);
                      setNotice(null);
                    }}
                  >
                    <Pencil size={16} />
                    Edit Profil
                  </button>
                )}
              </div>
            </section>

            {/* NOTICE */}
            {notice && (
              <div
                className={`profile-notice ${notice.type}`}
                role="status"
              >
                {notice.type === "success" ? (
                  <CheckCircle2 size={19} />
                ) : (
                  <AlertCircle size={19} />
                )}

                <span>{notice.text}</span>
              </div>
            )}

            {/* PERSONAL INFORMATION */}
            <section className="profile-card">
              <div className="profile-card-heading">
                <div className="profile-section-icon">
                  <UserRound size={21} />
                </div>

                <div>
                  <h2>Informasi Pribadi</h2>
                  <p>Informasi dasar akun pengguna kamu.</p>
                </div>
              </div>

              <form onSubmit={handleSave}>
                <div className="profile-form-grid">

                  <div className="profile-field">
                    <label htmlFor="profile-name">
                      Nama Lengkap
                    </label>

                    <div className="profile-input-wrap">
                      <UserRound size={17} />

                      <input
                        id="profile-name"
                        type="text"
                        name="name"
                        value={form.name}
                        onChange={handleChange}
                        disabled={!editing}
                        placeholder="Masukkan nama lengkap"
                      />
                    </div>
                  </div>

                  <div className="profile-field">
                    <label htmlFor="profile-email">
                      Email
                    </label>

                    <div className="profile-input-wrap">
                      <Mail size={17} />

                      <input
                        id="profile-email"
                        type="email"
                        value={profile.email}
                        disabled
                        placeholder="Email akun"
                      />
                    </div>

                    <small>Email tidak dapat diubah dari halaman ini.</small>
                  </div>

                  <div className="profile-field">
                    <label htmlFor="profile-phone">
                      Nomor Telepon
                    </label>

                    <div className="profile-input-wrap">
                      <Phone size={17} />

                      <input
                        id="profile-phone"
                        type="tel"
                        name="phone"
                        value={form.phone}
                        onChange={handleChange}
                        disabled={!editing}
                        placeholder="Masukkan nomor telepon"
                      />
                    </div>
                  </div>

                  <div className="profile-field">
                    <label htmlFor="profile-institution">
                      Institusi / Sekolah
                    </label>

                    <div className="profile-input-wrap">
                      <GraduationCap size={17} />

                      <input
                        id="profile-institution"
                        type="text"
                        name="institution"
                        value={form.institution}
                        onChange={handleChange}
                        disabled={!editing}
                        placeholder="Masukkan institusi"
                      />
                    </div>
                  </div>

                </div>

                {editing && (
                  <div className="profile-form-actions">
                    <button
                      type="button"
                      className="profile-cancel-button"
                      onClick={cancelEdit}
                      disabled={saving}
                    >
                      <X size={17} />
                      Batal
                    </button>

                    <button
                      type="submit"
                      className="profile-save-button"
                      disabled={saving}
                    >
                      <Save size={17} />
                      {saving ? "Menyimpan..." : "Simpan Perubahan"}
                    </button>
                  </div>
                )}
              </form>
            </section>

            {/* ACCOUNT INFORMATION */}
            <section className="profile-card">
              <div className="profile-card-heading">
                <div className="profile-section-icon">
                  <ShieldCheck size={21} />
                </div>

                <div>
                  <h2>Informasi Akun</h2>
                  <p>Pengaturan dan keamanan akun PC Expert.</p>
                </div>
              </div>

              <div className="profile-account-list">
                <div className="profile-account-row">
                  <div className="profile-account-row-icon">
                    <Mail size={18} />
                  </div>

                  <div>
                    <strong>Alamat Email</strong>
                    <span>
                      {profile.email || "Belum tersedia"}
                    </span>
                  </div>

                  <span className="profile-readonly">
                    Terdaftar
                  </span>
                </div>

                <div className="profile-account-row">
                  <div className="profile-account-row-icon">
                    <LockKeyhole size={18} />
                  </div>

                  <div>
                    <strong>Password</strong>
                    <span>
                      Demi keamanan, password tidak ditampilkan.
                    </span>
                  </div>

                  <span className="profile-readonly">
                    Privat
                  </span>
                </div>
              </div>
            </section>

            {/* QUICK LINKS */}
            <section className="profile-card">
              <div className="profile-card-heading">
                <div className="profile-section-icon">
                  <ClipboardList size={21} />
                </div>

                <div>
                  <h2>Aktivitas Akun</h2>
                  <p>Akses fitur lain dari PC Expert.</p>
                </div>
              </div>

              <div className="profile-quick-links">
                <button
                  type="button"
                  onClick={() => navigate("/history")}
                >
                  <CalendarDays size={19} />
                  <span>Riwayat Diagnosis</span>
                  <span className="profile-link-arrow">›</span>
                </button>

                <button
                  type="button"
                  onClick={() => navigate("/diagnosis")}
                >
                  <ClipboardList size={19} />
                  <span>Mulai Diagnosis Baru</span>
                  <span className="profile-link-arrow">›</span>
                </button>
              </div>
            </section>

            {/* LOGOUT */}
            <section className="profile-logout-card">
              <div>
                <h3>Keluar dari Akun</h3>
                <p>
                  Akhiri sesi penggunaan PC Expert pada perangkat ini.
                </p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
              >
                <LogOut size={17} />
                Logout
              </button>
            </section>

          </div>
        </div>
      </main>
    </div>
  );
}

export default Profile;
