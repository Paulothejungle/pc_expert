
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardCheck,
  AlertCircle,
  Search,
  Wrench,
  CheckCircle2,
  Bot,
  Send,
  User,
  Sparkles,
  RotateCcw,
  Cpu,
  MessageCircle,
} from "lucide-react";

import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import "../../styles/user.css";
import "../../styles/user.css";

function DiagnosisResult() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedSymptoms = location.state?.selectedSymptoms || [];

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text:
        selectedSymptoms.length > 0
          ? `Halo! Saya PC Expert Assistant. Saya melihat kamu mengonfirmasi ${selectedSymptoms.length} gejala. Saya bisa membantu menjelaskan gejala pemeriksaan komputer kamu. Apa yang ingin kamu tanyakan?`
          : "Halo! Saya PC Expert Assistant. Silakan lakukan pemeriksaan gejala terlebih dahulu agar saya bisa membantu.",
    },
  ]);

  const handleSend = (event) => {
    event.preventDefault();

    const text = question.trim();
    if (!text) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", text },
      {
        role: "assistant",
        text: "Terima kasih atas pertanyaannya. AI Assistant ini masih berupa simulasi frontend dan belum terhubung ke layanan AI. Setelah integrasi selesai, saya dapat menjawab berdasarkan gejala dan hasil diagnosis komputer kamu.",
      },
    ]);

    setQuestion("");
  };

  const handleReset = () => {
    setMessages([
      {
        role: "assistant",
        text: "Halo! Saya PC Expert Assistant. Ada yang ingin kamu tanyakan mengenai pemeriksaan komputer?",
      },
    ]);
    setQuestion("");
  };

  const suggestions = [
    "Apa kemungkinan penyebab gejala ini?",
    "Apa langkah awal pemeriksaan komputer?",
    "Bagaimana cara mencegah kerusakan?",
  ];

  return (
    <div className="diagnosis-dashboard-layout dr-layout">
      <DashboardSidebar />

      <main className="diagnosis-main-content dr-main">
        <div className="dr-page">

          <header className="dr-hero">
            <div>
              <span className="dr-eyebrow">DIAGNOSIS RESULT</span>
              <h1>Hasil Diagnosis</h1>
              <p>
                Berikut ringkasan gejala yang telah kamu konfirmasi
                dan status pemeriksaan komputer.
              </p>
            </div>

            <div className="dr-hero-icon">
              <ClipboardCheck size={38} />
            </div>
          </header>

          <div className="dr-content">

            {/* RINGKASAN PEMERIKSAAN */}
            <section className="dr-card">
              <div className="dr-card-heading">
                <div className="dr-icon dr-blue">
                  <ClipboardCheck size={22} />
                </div>
                <div>
                  <h2>Ringkasan Pemeriksaan</h2>
                  <p>Gejala yang kamu pilih pada proses pemeriksaan.</p>
                </div>
              </div>

              <div className="dr-total">
                <div>
                  <strong>{selectedSymptoms.length}</strong>
                  <span>Gejala dikonfirmasi</span>
                </div>
                <CheckCircle2 size={25} />
              </div>

              {selectedSymptoms.length > 0 ? (
                <div className="dr-symptoms">
                  {selectedSymptoms.map((item) => (
                    <div className="dr-symptom" key={item.code}>
                      <CheckCircle2 size={18} />
                      <div>
                        <strong>{item.code}</strong>
                        <span>{item.name}</span>
                      </div>
                      <span className="dr-yes">Ya</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="dr-empty">
                  <AlertCircle size={20} />
                  <p>
                    Belum ada gejala yang dipilih. Silakan lakukan
                    pemeriksaan terlebih dahulu.
                  </p>
                </div>
              )}

              <button
                className="dr-secondary-button"
                type="button"
                onClick={() => navigate("/diagnosis")}
              >
                <RotateCcw size={16} />
                Ubah Gejala
              </button>
            </section>

            {/* IDENTIFIKASI KERUSAKAN */}
            <section className="dr-card">
              <div className="dr-card-heading">
                <div className="dr-icon dr-orange">
                  <Search size={22} />
                </div>
                <div>
                  <h2>Hasil Identifikasi Kerusakan</h2>
                  <p>Status proses pencocokan aturan diagnosis.</p>
                </div>
              </div>

              <div className="dr-pending">
                <div className="dr-pending-icon">
                  <Wrench size={27} />
                </div>
                <h3>Menunggu Proses Diagnosis</h3>
                <p>
                  Sistem Forward Chaining belum dijalankan pada
                  halaman ini. Jenis kerusakan dan rekomendasi
                  penanganan akan ditampilkan setelah proses
                  pencocokan aturan terintegrasi.
                </p>
                <span>Belum diproses</span>
              </div>
            </section>

            {/* INFORMASI */}
            <section className="dr-notice">
              <AlertCircle size={20} />
              <div>
                <strong>Informasi Pemeriksaan</strong>
                <p>
                  Gejala yang kamu konfirmasi ditampilkan pada
                  halaman ini. Hasil kerusakan dan rekomendasi
                  penanganan belum tersedia sampai mesin diagnosis
                  terintegrasi.
                </p>
              </div>
            </section>

            {/* AI ASSISTANT */}
            <section className="dr-ai">
              <div className="dr-ai-header">
                <div className="dr-ai-title">
                  <div className="dr-ai-avatar">
                    <Bot size={25} />
                  </div>
                  <div>
                    <span className="dr-eyebrow">PC EXPERT AI</span>
                    <h2>AI Diagnosis Assistant</h2>
                    <p>
                      Asisten untuk membantu memahami pemeriksaan komputer.
                    </p>
                  </div>
                </div>

                <span className="dr-ai-status">
                  <i />
                  Assistant
                </span>
              </div>

              <div className="dr-ai-context">
                <Cpu size={20} />
                <div>
                  <strong>Konteks Pemeriksaan</strong>
                  <p>
                    {selectedSymptoms.length > 0
                      ? `${selectedSymptoms.length} gejala dikonfirmasi sebagai konteks percakapan.`
                      : "Belum ada gejala yang dikonfirmasi."}
                  </p>
                </div>
              </div>

              <div className="dr-chat">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={`dr-message ${
                      message.role === "user" ? "dr-message-user" : ""
                    }`}
                  >
                    <div className="dr-message-avatar">
                      {message.role === "assistant" ? (
                        <Bot size={17} />
                      ) : (
                        <User size={17} />
                      )}
                    </div>
                    <div className="dr-message-body">
                      <span>
                        {message.role === "assistant"
                          ? "PC Expert AI"
                          : "Kamu"}
                      </span>
                      <p>{message.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="dr-suggestions">
                <span>Pertanyaan yang bisa kamu ajukan</span>
                <div>
                  {suggestions.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => setQuestion(suggestion)}
                    >
                      <Sparkles size={14} />
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>

              <form className="dr-chat-form" onSubmit={handleSend}>
                <input
                  type="text"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  placeholder="Tanyakan sesuatu tentang hasil pemeriksaan..."
                />
                <button
                  type="submit"
                  disabled={!question.trim()}
                  aria-label="Kirim pesan"
                >
                  <Send size={18} />
                </button>
              </form>

              <div className="dr-ai-footer">
                <span>
                  <MessageCircle size={14} />
                  Percakapan seputar hasil pemeriksaan
                </span>
                <button type="button" onClick={handleReset}>
                  Reset percakapan
                </button>
              </div>
            </section>

            <div className="dr-actions">
              <button
                type="button"
                onClick={() => navigate("/diagnosis")}
              >
                <ArrowLeft size={18} />
                Kembali ke Pilih Gejala
              </button>
            </div>

          </div>
        </div>
      </main>
    </div>
  );
}

export default DiagnosisResult;
