
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ScanSearch,
  Bot,
  ShieldCheck,
  Cpu,
  CheckCircle2,
  MessageCircle,
  Wrench,
} from "lucide-react";

import { testDatabase } from "../services/testService";
import "../styles/user.css";

function Home() {
  // TEST KONEKSI BACKEND
  const handleTest = async () => {
    try {
      const result = await testDatabase();

      console.log("Hasil test database:", result);
      alert("Berhasil menghubungi backend!");
    } catch (error) {
      console.error("Backend error:", error);
      alert(error.message);
    }
  };

  // DATA FEATURES
  const features = [
    {
      icon: ScanSearch,
      title: "Diagnosis Kerusakan",
      description:
        "Identifikasi kerusakan komputer berdasarkan gejala yang dialami.",
      link: "/diagnosis",
      label: "Mulai Diagnosis",
    },
    {
      icon: Bot,
      title: "AI Chatbot",
      description:
        "Konsultasikan masalah komputer dan dapatkan informasi melalui AI.",
      link: "/chatbot",
      label: "Chat Sekarang",
    },
    {
      icon: ShieldCheck,
      title: "Solusi Terpercaya",
      description:
        "Dapatkan rekomendasi penanganan berdasarkan basis pengetahuan sistem.",
      link: "/diagnosis",
      label: "Pelajari Solusi",
    },
  ];

  // DATA STEPS
  const steps = [
    {
      number: "01",
      title: "Pilih Gejala",
      description:
        "Pilih gejala yang sesuai dengan kondisi komputer kamu.",
    },
    {
      number: "02",
      title: "Analisis Sistem",
      description:
        "Sistem akan menganalisis gejala berdasarkan aturan yang tersedia.",
    },
    {
      number: "03",
      title: "Dapatkan Solusi",
      description:
        "Lihat hasil diagnosis dan rekomendasi penanganan kerusakan.",
    },
  ];

  return (
    <div className="home-page">

      {/* TOMBOL TEST BACKEND - HAPUS SETELAH BERHASIL */}
      <div style={{ padding: "12px 5%", textAlign: "right" }}>
        <button type="button" onClick={handleTest}>
          Test Koneksi Backend
        </button>
      </div>

      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="hero-container">

          <div className="hero-content">
            <div className="hero-label">
              <span className="status-dot"></span>
              SMART COMPUTER DIAGNOSTIC SYSTEM
            </div>

            <h1>
              Kenali Masalah
              <br />
              <span>Komputermu.</span>
              <br />
              Temukan Solusinya.
            </h1>

            <p className="hero-description">
              Tidak perlu bingung ketika komputer mengalami masalah.
              PC Expert membantu mengidentifikasi kerusakan komputer
              melalui sistem pakar dan AI Chatbot.
            </p>

            <div className="hero-buttons">
              <Link to="/diagnosis" className="btn-primary">
                Mulai Diagnosis
                <ArrowRight size={18} />
              </Link>

              <Link to="/chatbot" className="btn-secondary">
                <MessageCircle size={18} />
                Tanya AI
              </Link>
            </div>

            <div className="hero-trust">
              <div className="trust-icon">
                <CheckCircle2 size={17} />
              </div>

              <span>
                Identifikasi gejala dan rekomendasi solusi komputer
              </span>
            </div>
          </div>

          <div className="hero-image-wrapper">
            <div className="hero-image">
              <img
                src="https://images.unsplash.com/photo-1587202372634-32705e3bf49c?w=1000&q=85"
                alt="Komponen komputer dan motherboard"
              />

              <div className="image-overlay"></div>

              <div className="floating-card">
                <div className="floating-icon">
                  <Cpu size={22} />
                </div>

                <div>
                  <strong>PC Expert</strong>
                  <span>Smart Diagnostic System</span>
                </div>

                <CheckCircle2
                  className="floating-check"
                  size={20}
                />
              </div>
            </div>

            <div className="hero-decoration"></div>
          </div>

        </div>
      </section>

      {/* FEATURES SECTION */}
      <section className="features-section">
        <div className="section-container">

          <div className="section-heading">
            <span className="section-label">OUR FEATURES</span>

            <h2>
              Semua Kebutuhan
              <span> Diagnosis Komputer</span>
            </h2>

            <p>
              Temukan fitur yang membantu kamu memahami dan
              mengatasi masalah pada komputer.
            </p>
          </div>

          <div className="features-grid">
            {features.map((feature, index) => {
              const Icon = feature.icon;

              return (
                <div className="feature-card" key={index}>
                  <div className="feature-icon">
                    <Icon size={27} />
                  </div>

                  <h3>{feature.title}</h3>

                  <p>{feature.description}</p>

                  <Link
                    to={feature.link}
                    className="feature-link"
                  >
                    {feature.label}
                    <ArrowRight size={16} />
                  </Link>
                </div>
              );
            })}
          </div>

        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="steps-section">
        <div className="section-container">

          <div className="section-heading">
            <span className="section-label">HOW IT WORKS</span>

            <h2>
              Diagnosis Mudah
              <span> Dalam 3 Langkah</span>
            </h2>

            <p>
              Proses identifikasi kerusakan komputer yang sederhana
              dan mudah dipahami.
            </p>
          </div>

          <div className="steps-grid">
            {steps.map((step, index) => (
              <div className="step-card" key={index}>
                <span className="step-number">
                  {step.number}
                </span>

                <div className="step-line"></div>

                <h3>{step.title}</h3>

                <p>{step.description}</p>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* CTA SECTION */}
      <section className="cta-section">
        <div className="cta-container">

          <div className="cta-icon">
            <Wrench size={32} />
          </div>

          <span className="section-label">
            PC EXPERT ASSISTANT
          </span>

          <h2>
            Komputermu Bermasalah?
            <br />
            <span>Temukan Solusinya Sekarang.</span>
          </h2>

          <p>
            Mulai pemeriksaan dan kenali kemungkinan kerusakan
            komputer melalui PC Expert.
          </p>

          <Link to="/diagnosis" className="btn-primary">
            Periksa Komputer
            <ArrowRight size={18} />
          </Link>

        </div>
      </section>

    </div>
  );
}

export default Home;
