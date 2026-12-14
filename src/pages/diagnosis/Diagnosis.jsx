// import { useEffect, useMemo, useState } from "react";
import { getSymptoms } from "../../services/symptomService";
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  RotateCcw,
  ClipboardCheck,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Monitor,
  Zap,
  Gauge,
  HardDrive,
  Keyboard,
  ArrowRight,
  Activity,
} from "lucide-react";

import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import AIDiagnosisPanel from "../../components/AIDiagnosisPanel";
import "../../styles/user.css";

const [symptoms, setSymptoms] = useState([]);
const [loadingSymptoms, setLoadingSymptoms] = useState(true);
const [symptomError, setSymptomError] = useState("");

useEffect(() => {
  async function fetchSymptoms() {
    try {
      setLoadingSymptoms(true);
      setSymptomError("");

      const result = await getSymptoms();

      const data = Array.isArray(result)
        ? result
        : result.data?.symptoms ||
          result.data ||
          result.symptoms ||
          [];

      setSymptoms(data);
    } catch (error) {
      setSymptomError(error.message);
    } finally {
      setLoadingSymptoms(false);
    }
  }

  fetchSymptoms();
}, []);
// const symptoms = [
//   { code: "G01", name: "Layar blank atau tidak ada sinyal", category: "display", description: "Monitor menyala tetapi tidak menampilkan gambar." },
//   { code: "G02", name: "Artefak grafis atau layar bergaris", category: "display", description: "Muncul garis atau bentuk aneh pada layar." },
//   { code: "G03", name: "Warna atau gambar tidak konsisten", category: "display", description: "Warna layar berubah atau tampilan tidak normal." },
//   { code: "G04", name: "Blank putih pada layar", category: "display", description: "Layar hanya menampilkan warna putih." },
//   { code: "G05", name: "Dead pixels pada layar", category: "display", description: "Terdapat titik pada layar yang tidak berubah warna." },
//   { code: "G06", name: "Komputer tidak menyala", category: "power", description: "Komputer tidak menunjukkan tanda-tanda kehidupan." },
//   { code: "G07", name: "Bau terbakar atau muncul asap", category: "power", description: "Tercium bau komponen terbakar atau terlihat asap." },
//   { code: "G08", name: "Tidak ada POST saat komputer dinyalakan", category: "power", description: "Komputer tidak melewati pemeriksaan awal." },
//   { code: "G09", name: "Terdengar suara beep saat booting", category: "power", description: "Komputer mengeluarkan bunyi beep ketika dinyalakan." },
//   { code: "G10", name: "Tombol power ditekan, PC tidak hidup", category: "power", description: "Menekan tombol power tidak membuat komputer menyala." },
//   { code: "G11", name: "Lampu indikator komputer mati", category: "power", description: "Lampu indikator pada komputer tidak menyala." },
//   { code: "G12", name: "Kipas komputer tidak berputar", category: "power", description: "Kipas casing atau komponen tidak berputar." },
//   { code: "G13", name: "Komputer mengalami gagal POST", category: "power", description: "Komputer gagal menyelesaikan pemeriksaan perangkat keras." },
//   { code: "G14", name: "Kabel monitor atau layar bermasalah", category: "display", description: "Koneksi kabel monitor terlihat longgar atau tidak berfungsi." },
//   { code: "G15", name: "Komputer sering hang atau restart", category: "performance", description: "Komputer berhenti merespons atau restart sendiri." },
//   { code: "G16", name: "Blue Screen of Death (BSOD)", category: "performance", description: "Muncul layar biru dengan pesan kesalahan." },
//   { code: "G17", name: "Aplikasi sering mengalami crash", category: "performance", description: "Program tiba-tiba tertutup atau berhenti bekerja." },
//   { code: "G18", name: "Kinerja komputer terasa lambat", category: "performance", description: "Komputer membutuhkan waktu lama menjalankan tugas." },
//   { code: "G19", name: "Terdengar bunyi klik atau berderak pada hard disk", category: "storage", description: "Hard disk mengeluarkan suara tidak biasa." },
//   { code: "G20", name: "File korup atau hilang", category: "storage", description: "File tidak dapat dibuka atau tiba-tiba menghilang." },
//   { code: "G21", name: "Konektor atau port tidak berfungsi", category: "input", description: "Port USB atau konektor perangkat tidak dapat digunakan." },
//   { code: "G22", name: "Beberapa tombol keyboard tidak merespons", category: "input", description: "Sebagian tombol keyboard tidak berfungsi." },
//   { code: "G23", name: "Keyboard tidak terdeteksi komputer", category: "input", description: "Keyboard tidak dikenali oleh sistem." },
//   { code: "G24", name: "Kursor mouse tidak bergerak", category: "input", description: "Mouse terhubung tetapi kursor tidak bergerak." },
// ];

const categories = [
  { id: "all", label: "Semua", icon: Monitor },
  { id: "power", label: "Daya", icon: Zap },
  { id: "display", label: "Tampilan", icon: Monitor },
  { id: "performance", label: "Performa", icon: Gauge },
  { id: "storage", label: "Penyimpanan", icon: HardDrive },
  { id: "input", label: "Perangkat Input", icon: Keyboard },
];

export default function Diagnosis() {
  const navigate = useNavigate();

  const [answers, setAnswers] = useState({});
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [showAI, setShowAI] = useState(false);

  const filteredSymptoms = useMemo(() => {
    return symptoms.filter((item) => {
      const matchesCategory =
        activeCategory === "all" || item.category === activeCategory;

      const keyword = search.toLowerCase();

      const matchesSearch =
        item.name.toLowerCase().includes(keyword) ||
        item.code.toLowerCase().includes(keyword) ||
        item.description.toLowerCase().includes(keyword);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const answeredCount = Object.keys(answers).length;
  const yesCount = Object.values(answers).filter((value) => value === "Ya").length;
  const noCount = Object.values(answers).filter((value) => value === "Tidak").length;
  const progress = Math.round((answeredCount / symptoms.length) * 100);

  const selectedSymptoms = symptoms.filter(
    (item) => answers[item.code] === "Ya"
  );

  const handleAnswer = (code, value) => {
    setAnswers((previous) => ({
      ...previous,
      [code]: value,
    }));
  };

  const handleUseAISymptoms = (codes) => {
    if (!Array.isArray(codes)) return;

    setAnswers((previous) => {
      const updated = { ...previous };

      codes.forEach((code) => {
        if (symptoms.some((item) => item.code === code)) {
          updated[code] = "Ya";
        }
      });

      return updated;
    });

    setShowAI(false);
  };

  const handleReset = () => {
    if (window.confirm("Yakin ingin menghapus semua jawaban diagnosis?")) {
      setAnswers({});
      setSearch("");
      setActiveCategory("all");
    }
  };

  const handleSubmit = () => {
    if (answeredCount < symptoms.length) {
      const confirmed = window.confirm(
        `Masih ada ${symptoms.length - answeredCount} gejala yang belum dijawab. Lanjutkan diagnosis dengan gejala yang sudah dijawab?`
      );

      if (!confirmed) return;
    }

    if (yesCount === 0) {
      window.alert("Pilih minimal satu gejala dengan jawaban Ya.");
      return;
    }

    navigate("/diagnosis/result", {
      state: {
        selectedSymptoms,
        answers,
      },
    });
  };

  return (
    <div className="diagnosis-dashboard-layout">
      <DashboardSidebar />

      <main className="diagnosis-main-content">
        <div className="diagnosis-page">

          {/* HEADER */}
          <header className="diagnosis-hero">
            <div className="diagnosis-hero-text">
              <div className="diagnosis-eyebrow">
                <Activity size={15} />
                PC EXPERT SYSTEM
              </div>

              <h1>Diagnosis Kerusakan Komputer</h1>

              <p>
                Identifikasi masalah komputer dengan menjawab daftar gejala
                berikut. Hasil jawaban akan dianalisis oleh sistem pakar.
              </p>

              <button
                className="diagnosis-ai-button"
                onClick={() => setShowAI(!showAI)}
              >
                <Sparkles size={17} />
                Bantu Identifikasi dengan AI
              </button>
            </div>

            <div className="diagnosis-hero-visual">
              <Monitor size={72} strokeWidth={1.2} />
            </div>
          </header>

          {/* AI PANEL */}
          {showAI && (
            <section className="diagnosis-ai-panel">
              <div className="diagnosis-ai-heading">
                <div>
                  <span>AI ASSISTANT</span>
                  <h2>Identifikasi Gejala</h2>
                </div>

                <button onClick={() => setShowAI(false)}>
                  Tutup
                </button>
              </div>

              <AIDiagnosisPanel onUseSymptoms={handleUseAISymptoms} />
            </section>
          )}

          {/* PROGRESS */}
          <section className="diagnosis-progress">
            <div className="diagnosis-progress-heading">
              <div>
                <span className="diagnosis-label">PROGRESS PEMERIKSAAN</span>
                <h2>Daftar Gejala</h2>
                <p>{answeredCount} dari {symptoms.length} gejala telah dijawab</p>
              </div>

              <strong>{progress}%</strong>
            </div>

            <div className="diagnosis-progress-track">
              <div
                className="diagnosis-progress-value"
                style={{ width: `${progress}%` }}
              />
            </div>

            <div className="diagnosis-progress-info">
              <span><CheckCircle2 size={15} /> Ya: {yesCount}</span>
              <span><XCircle size={15} /> Tidak: {noCount}</span>
            </div>
          </section>

          {/* CONTENT */}
          <div className="diagnosis-layout">

            {/* LEFT: QUESTIONS */}
            <section className="diagnosis-questions">
              <div className="diagnosis-section-heading">
                <div>
                  <span className="diagnosis-label">PEMERIKSAAN</span>
                  <h2>Pilih Gejala yang Dialami</h2>
                  <p>Pilih Ya atau Tidak untuk setiap gejala.</p>
                </div>

                <button
                  className="diagnosis-reset"
                  onClick={handleReset}
                >
                  <RotateCcw size={15} />
                  Reset
                </button>
              </div>

              {/* SEARCH */}
              <div className="diagnosis-search">
                <Search size={17} />
                <input
                  type="text"
                  placeholder="Cari nama gejala atau kode..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              {/* FILTER */}
              <div className="diagnosis-filters">
                {categories.map((category) => {
                  const Icon = category.icon;

                  return (
                    <button
                      key={category.id}
                      className={
                        activeCategory === category.id ? "active" : ""
                      }
                      onClick={() => setActiveCategory(category.id)}
                    >
                      <Icon size={15} />
                      {category.label}
                    </button>
                  );
                })}
              </div>

              {/* SYMPTOMS */}
              {/* SYMPTOMS */}
              <div className="diagnosis-list">
                {loadingSymptoms ? (
                  <div className="diagnosis-empty">
                    <p>Memuat data gejala...</p>
                  </div>
                ) : symptomError ? (
                  <div className="diagnosis-empty">
                    <p>{symptomError}</p>
                    <button onClick={() => window.location.reload()}>
                      Coba lagi
                    </button>
                  </div>
                ) : filteredSymptoms.length > 0 ? (
                  filteredSymptoms.map((item) => (
                    <article
                      key={item.code}
                      className={`diagnosis-item ${
                        answers[item.code] === "Ya" ? "active-yes" : ""
                      }`}
                    >
                      <div className="diagnosis-item-info">
                        <span className="diagnosis-code">{item.code}</span>

                        <div>
                          <h3>{item.name}</h3>
                          <p>{item.description}</p>
                        </div>
                      </div>

                      <div className="diagnosis-item-actions">
                        <button
                          className={
                            answers[item.code] === "Ya" ? "selected-yes" : ""
                          }
                          onClick={() => handleAnswer(item.code, "Ya")}
                        >
                          <CheckCircle2 size={15} />
                          Ya
                        </button>

                        <button
                          className={
                            answers[item.code] === "Tidak" ? "selected-no" : ""
                          }
                          onClick={() => handleAnswer(item.code, "Tidak")}
                        >
                          <XCircle size={15} />
                          Tidak
                        </button>
                      </div>
                    </article>
                  ))
                ) : (
                  <div className="diagnosis-empty">
                    <Search size={30} />
                    <h3>Gejala tidak ditemukan</h3>
                    <p>Coba gunakan kata kunci lainnya.</p>
                  </div>
                )}
              </div>
            </section>

            {/* RIGHT: SUMMARY */}
            <aside className="diagnosis-sidebar">

              <section className="diagnosis-summary">
                <div className="diagnosis-summary-heading">
                  <div className="diagnosis-summary-icon">
                    <ClipboardCheck size={20} />
                  </div>

                  <div>
                    <span className="diagnosis-label">RINGKASAN</span>
                    <h2>Gejala Terpilih</h2>
                  </div>
                </div>

                <div className="diagnosis-summary-total">
                  <strong>{yesCount}</strong>
                  <span>gejala ditemukan</span>
                </div>

                {selectedSymptoms.length > 0 ? (
                  <div className="diagnosis-selected-list">
                    {selectedSymptoms.map((item) => (
                      <div key={item.code} className="diagnosis-selected-item">
                        <CheckCircle2 size={16} />
                        <div>
                          <strong>{item.code}</strong>
                          <span>{item.name}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="diagnosis-summary-empty">
                    <ClipboardCheck size={28} />
                    <p>Belum ada gejala dipilih.</p>
                    <span>Pilih Ya pada gejala yang kamu alami.</span>
                  </div>
                )}

                <button
                  className="diagnosis-submit"
                  onClick={handleSubmit}
                  disabled={yesCount === 0}
                >
                  Proses Diagnosis
                  <ArrowRight size={17} />
                </button>

                <p className="diagnosis-summary-note">
                  Sistem akan mencocokkan gejala dengan aturan Forward Chaining.
                </p>
              </section>

              <section className="diagnosis-warning">
                <AlertTriangle size={20} />
                <div>
                  <h3>Perhatian Keamanan</h3>
                  <p>
                    Jika tercium bau terbakar atau muncul asap, segera
                    matikan komputer dan cabut sumber listrik jika aman.
                  </p>
                </div>
              </section>

              <section className="diagnosis-help">
                <Sparkles size={19} />
                <div>
                  <strong>Perlu bantuan?</strong>
                  <p>AI dapat membantu mengenali gejala komputer kamu.</p>
                  <button onClick={() => setShowAI(true)}>
                    Tanya AI <ArrowRight size={14} />
                  </button>
                </div>
              </section>

            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
