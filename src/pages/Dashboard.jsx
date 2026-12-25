
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Monitor,
  ArrowRight,
  Activity,
  ClipboardCheck,
  Clock3,
  ShieldCheck,
  ChevronRight,
  Stethoscope,
  MessageCircle,
  History,
  Zap,
  CircleHelp,
} from "lucide-react";

import DashboardSidebar from "../components/dashboard/DashboardSidebar";
import "../styles/user.css";


function Dashboard() {
  const userName = localStorage.getItem("user_name") || "Pengguna";

  const [stats] = useState({
    totalDiagnosis: 0,
    completedDiagnosis: 0,
    lastDiagnosis: "-",
  });

  const features = [
    {
      title: "Diagnosis Kerusakan",
      description:
        "Periksa kondisi komputer dan temukan kemungkinan penyebab kerusakan.",
      icon: Stethoscope,
      path: "/diagnosis",
      color: "blue",
    },
    {
      title: "AI Chatbot",
      description:
        "Konsultasikan masalah komputer menggunakan fitur bantuan AI.",
      icon: MessageCircle,
      path: "/chatbot",
      color: "purple",
    },
    {
      title: "Riwayat Diagnosis",
      description:
        "Lihat kembali hasil pemeriksaan komputer yang pernah dilakukan.",
      icon: History,
      path: "/history",
      color: "orange",
    },
  ];

  return (
    <div className="dashboard-layout">
      <DashboardSidebar />

      <main className="dashboard-main">
        {/* Header */}
        <header className="dashboard-topbar">
          <div>
            <span className="dashboard-breadcrumb">
              Halaman / Dashboard
            </span>
            <h1>Dashboard</h1>
          </div>

          <Link to="/profile" className="dashboard-user-profile">
            <div className="dashboard-avatar">
              {userName.charAt(0).toUpperCase()}
            </div>

            <div className="dashboard-user-info">
              <strong>{userName}</strong>
              <span>Pengguna</span>
            </div>
          </Link>
        </header>

        {/* Content */}
        <div className="dashboard-content">
          {/* Welcome */}
          <section className="dashboard-welcome">
            <div className="dashboard-welcome-content">
              <span className="dashboard-welcome-label">
                <Zap size={15} />
                COMPUTER EXPERT SYSTEM
              </span>

              <h2>
                Halo, {userName}! <br />
                Selamat Datang di PC Expert
              </h2>

              <p>
                Temukan solusi untuk masalah komputer Anda dengan
                sistem diagnosis kerusakan yang mudah dan praktis.
              </p>

              <Link
                to="/diagnosis"
                className="dashboard-primary-button"
              >
                Mulai Diagnosis
                <ArrowRight size={18} />
              </Link>
            </div>

            <div className="dashboard-welcome-visual">
              <div className="dashboard-visual-circle">
                <Monitor size={90} strokeWidth={1.2} />
                <div className="dashboard-visual-badge">
                  <ShieldCheck size={25} />
                </div>
              </div>
            </div>
          </section>

          {/* Statistics */}
          <section className="dashboard-stats">
            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon blue">
                <Activity size={23} />
              </div>

              <div>
                <span>Total Diagnosis</span>
                <h3>{stats.totalDiagnosis}</h3>
                <small>Seluruh pemeriksaan</small>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon purple">
                <ClipboardCheck size={23} />
              </div>

              <div>
                <span>Diagnosis Selesai</span>
                <h3>{stats.completedDiagnosis}</h3>
                <small>Pemeriksaan selesai</small>
              </div>
            </div>

            <div className="dashboard-stat-card">
              <div className="dashboard-stat-icon orange">
                <Clock3 size={23} />
              </div>

              <div>
                <span>Diagnosis Terakhir</span>
                <h3 className="dashboard-stat-date">
                  {stats.lastDiagnosis}
                </h3>
                <small>Aktivitas terakhir</small>
              </div>
            </div>
          </section>

          {/* Features */}
          <section className="dashboard-section">
            <div className="dashboard-section-heading">
              <div>
                <span className="dashboard-section-label">
                  LAYANAN KAMI
                </span>
                <h2>Fitur PC Expert</h2>
                <p>
                  Pilih layanan yang ingin Anda gunakan.
                </p>
              </div>
            </div>

            <div className="dashboard-feature-grid">
              {features.map((feature) => {
                const Icon = feature.icon;

                return (
                  <Link
                    to={feature.path}
                    className="dashboard-feature-card"
                    key={feature.title}
                  >
                    <div
                      className={`dashboard-feature-icon ${feature.color}`}
                    >
                      <Icon size={25} />
                    </div>

                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>

                    <span className="dashboard-feature-link">
                      Buka Fitur
                      <ChevronRight size={17} />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Information */}
          <section className="dashboard-bottom-grid">
            <div className="dashboard-info-card">
              <div className="dashboard-info-icon">
                <CircleHelp size={25} />
              </div>

              <div>
                <h3>Bagaimana PC Expert Bekerja?</h3>
                <p>
                  Jawab pertanyaan mengenai gejala kerusakan
                  komputer. Sistem akan menganalisis gejala
                  menggunakan metode Forward Chaining untuk
                  membantu menemukan kemungkinan kerusakan.
                </p>

                <Link to="/diagnosis">
                  Pelajari dan Mulai
                  <ArrowRight size={16} />
                </Link>
              </div>
            </div>

            <div className="dashboard-security-card">
              <ShieldCheck size={28} />

              <h3>Diagnosis Lebih Mudah</h3>

              <p>
                Bantu identifikasi masalah komputer secara
                sistematis dan praktis.
              </p>
            </div>
          </section>

          {/* Footer */}
          <footer className="dashboard-footer">
            <p>© 2026 PC Expert. All rights reserved.</p>
            <span>Computer Diagnosis Expert System</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
