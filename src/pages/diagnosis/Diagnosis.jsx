
import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  ClipboardList,
  ArrowRight,
  CheckCircle2,
  Monitor,
  Power,
  Gauge,
  HardDrive,
  Keyboard,
  HelpCircle,
  RotateCcw,
  Info,
} from "lucide-react";

import AIDiagnosisPanel from "../../components/AIDiagnosisPanel";
import "../../styles/user.css";

const categories = [
  { id: "all", name: "Semua", icon: Monitor },
  { id: "power", name: "Daya & Booting", icon: Power },
  { id: "display", name: "Layar", icon: Monitor },
  { id: "performance", name: "Performa", icon: Gauge },
  { id: "storage", name: "Penyimpanan", icon: HardDrive },
  { id: "input", name: "Keyboard & Mouse", icon: Keyboard },
];

const symptoms = [
  {
    code: "G01",
    name: "Layar blank atau tidak ada sinyal",
    description: "Monitor menyala tetapi tidak menampilkan gambar.",
    category: "display",
  },
  {
    code: "G02",
    name: "Artefak grafis atau layar bergaris",
    description: "Muncul garis, kotak, atau bentuk aneh pada layar.",
    category: "display",
  },
  {
    code: "G03",
    name: "Warna atau gambar tidak konsisten",
    description: "Warna layar berubah atau gambar terlihat tidak normal.",
    category: "display",
  },
  {
    code: "G04",
    name: "Blank putih pada layar",
    description: "Layar hanya menampilkan warna putih.",
    category: "display",
  },
  {
    code: "G05",
    name: "Dead pixels pada layar",
    description: "Ada titik kecil yang warnanya berbeda atau tidak berubah.",
    category: "display",
  },
  {
    code: "G06",
    name: "Komputer tidak menyala",
    description: "Komputer tidak menunjukkan tanda-tanda menyala.",
    category: "power",
  },
  {
    code: "G07",
    name: "Bau terbakar atau muncul asap",
    description: "Tercium bau hangus atau terlihat asap dari komputer.",
    category: "power",
  },
  {
    code: "G08",
    name: "Tidak ada POST saat komputer dinyalakan",
    description:
      "Komputer gagal melakukan pemeriksaan awal sebelum masuk sistem.",
    category: "power",
  },
  {
    code: "G09",
    name: "Terdengar suara beep saat booting",
    description: "Komputer mengeluarkan bunyi beep ketika dinyalakan.",
    category: "power",
  },
  {
    code: "G10",
    name: "Tombol power ditekan, PC tidak hidup",
    description: "Sudah menekan tombol power tetapi komputer tidak merespons.",
    category: "power",
  },
  {
    code: "G11",
    name: "Lampu indikator komputer mati",
    description: "Lampu indikator pada casing komputer tidak menyala.",
    category: "power",
  },
  {
    code: "G12",
    name: "Kipas komputer tidak berputar",
    description: "Kipas di dalam casing tidak terlihat berputar.",
    category: "power",
  },
  {
    code: "G13",
    name: "Komputer mengalami gagal POST",
    description:
      "Komputer berhenti pada pemeriksaan awal dan tidak melanjutkan booting.",
    category: "power",
  },
  {
    code: "G14",
    name: "Kabel monitor atau layar bermasalah",
    description: "Kabel monitor longgar, rusak, atau tidak tersambung dengan baik.",
    category: "display",
  },
  {
    code: "G15",
    name: "Komputer sering hang atau restart",
    description: "Komputer sering macet atau tiba-tiba melakukan restart.",
    category: "performance",
  },
  {
    code: "G16",
    name: "Blue Screen of Death (BSOD)",
    description: "Muncul layar biru dengan pesan kesalahan pada Windows.",
    category: "performance",
  },
  {
    code: "G17",
    name: "Aplikasi sering mengalami crash",
    description: "Aplikasi tiba-tiba tertutup atau berhenti merespons.",
    category: "performance",
  },
  {
    code: "G18",
    name: "Kinerja komputer terasa lambat",
    description: "Membuka aplikasi atau menjalankan program terasa sangat lambat.",
    category: "performance",
  },
  {
    code: "G19",
    name: "Terdengar bunyi klik atau berderak pada hard disk",
    description: "Ada suara klik atau berderak dari tempat penyimpanan.",
    category: "storage",
  },
  {
    code: "G20",
    name: "File korup atau hilang",
    description: "File tidak bisa dibuka, rusak, atau tiba-tiba menghilang.",
    category: "storage",
  },
  {
    code: "G21",
    name: "Konektor atau port tidak berfungsi",
    description: "Port USB atau konektor lain tidak bisa digunakan.",
    category: "input",
  },
  {
    code: "G22",
    name: "Beberapa tombol keyboard tidak merespons",
    description:
      "Ada tombol keyboard yang ditekan tetapi tidak menghasilkan input.",
    category: "input",
  },
  {
    code: "G23",
    name: "Keyboard tidak terdeteksi komputer",
    description: "Keyboard tidak dikenali meskipun sudah disambungkan.",
    category: "input",
  },
  {
    code: "G24",
    name: "Kursor mouse tidak bergerak",
    description: "Kursor tidak bergerak meskipun mouse digunakan.",
    category: "input",
  },
];

function Diagnosis() {
    const handleUseAISymptoms = (codes) => {
    setAnswers((previous) => {
        const updated = { ...previous };

        codes.forEach((code) => {
        updated[code] = "Ya";
        });

        return updated;
    });

    setShowAI(false);
    };
  const navigate = useNavigate();

  const [showAI, setShowAI] = useState(false);
  const [answers, setAnswers] = useState({});
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

  const filteredSymptoms = useMemo(() => {
    return symptoms.filter((item) => {
      const matchesCategory =
        activeCategory === "all" || item.category === activeCategory;

      const keyword = search.toLowerCase();

      const matchesSearch =
        item.name.toLowerCase().includes(keyword) ||
        item.code.toLowerCase().includes(keyword);

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, search]);

  const answeredCount = Object.keys(answers).length;

  const yesCount = Object.values(answers).filter(
    (answer) => answer === "Ya"
  ).length;

  const progress = Math.round((answeredCount / symptoms.length) * 100);

  const handleAnswer = (code, answer) => {
    setAnswers((previous) => ({
      ...previous,
      [code]: answer,
    }));
  };

  const handleReset = () => {
    if (window.confirm("Yakin ingin menghapus semua jawaban?")) {
      setAnswers({});
      setActiveCategory("all");
      setSearch("");
    }
  };

  const handleSubmit = () => {
    if (answeredCount < symptoms.length) {
      const remaining = symptoms.length - answeredCount;

      const confirmContinue = window.confirm(
        `Masih ada ${remaining} gejala yang belum dijawab. Gejala tersebut akan dianggap belum diketahui. Lanjutkan?`
      );

      if (!confirmContinue) return;
    }

    if (yesCount === 0) {
      alert(
        "Belum ada gejala yang dijawab Ya. Periksa kembali jawaban kamu."
      );
      return;
    }

    const selectedSymptoms = symptoms.filter(
      (item) => answers[item.code] === "Ya"
    );

    navigate("/diagnosis/result", {
      state: {
        selectedSymptoms,
        answers,
      },
    });
  };

  return (
    <main className="diagnosis-page">
      <section className="diagnosis-heading">
        <span className="section-label">PC EXPERT DIAGNOSIS</span>

        <h1>
          Mari Periksa Kondisi <span>Komputer Kamu</span>
        </h1>

        <p>
          Jawab pertanyaan berikut sesuai kondisi komputer kamu.
          Tidak perlu memahami istilah teknis, cukup pilih jawaban
          yang paling sesuai.
        </p>

        <div className="diagnosis-help">
          <Info size={17} />
          <span>
            Pilih Ya jika mengalami gejala, Tidak jika tidak mengalaminya,
            atau Belum Tahu jika kamu ragu.
          </span>
        </div>

        <div className="ai-toggle-area">
          <button
            type="button"
            className="btn-ai"
            onClick={() => setShowAI((previous) => !previous)}
            aria-expanded={showAI}
          >
            <span>✨</span>
            {showAI ? "Tutup Asisten AI" : "Tanya AI"}
          </button>
        </div>

        {showAI && (
        <AIDiagnosisPanel
            onClose={() => setShowAI(false)}
            onUseSymptoms={handleUseAISymptoms}
        />
        )}
      </section>

      <section className="diagnosis-progress">
        <div className="progress-info">
          <div>
            <strong>Progres Pemeriksaan</strong>
            <p>
              {answeredCount} dari {symptoms.length} pertanyaan dijawab
            </p>
          </div>

          <strong className="progress-percent">{progress}%</strong>
        </div>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${progress}%` }}
          />
        </div>
      </section>

      <div className="diagnosis-layout">
        <section className="symptoms-section">
          <div className="diagnosis-toolbar">
            <div>
              <h2>Pertanyaan Gejala</h2>
              <p>Kenali kondisi komputer melalui pertanyaan berikut.</p>
            </div>

            <button
              type="button"
              className="reset-button"
              onClick={handleReset}
            >
              <RotateCcw size={15} />
              Reset
            </button>
          </div>

          <div className="symptom-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Cari masalah komputer..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </div>

          <div className="category-list">
            {categories.map((category) => {
              const Icon = category.icon;

              return (
                <button
                  type="button"
                  key={category.id}
                  className={`category-button ${
                    activeCategory === category.id ? "active" : ""
                  }`}
                  onClick={() => setActiveCategory(category.id)}
                >
                  <Icon size={16} />
                  {category.name}
                </button>
              );
            })}
          </div>

          <div className="symptom-list-heading">
            <span>Daftar pertanyaan</span>
            <span>{filteredSymptoms.length} gejala</span>
          </div>

          <div className="symptoms-list">
            {filteredSymptoms.map((item) => (
              <article className="symptom-item" key={item.code}>
                <div className="symptom-top">
                  <div className="symptom-number">{item.code}</div>

                  <div className="symptom-info">
                    <h3>{item.name}</h3>
                    <p>{item.description}</p>
                  </div>

                  {answers[item.code] && (
                    <CheckCircle2
                      className="symptom-completed"
                      size={19}
                    />
                  )}
                </div>

                <div className="answer-area">
                  <span>Apakah kamu mengalami ini?</span>

                  <div className="answer-options">
                    {["Ya", "Tidak", "Belum Tahu"].map((answer) => (
                      <button
                        type="button"
                        key={answer}
                        className={`answer-button ${
                          answers[item.code] === answer
                            ? `selected ${
                                answer === "Ya"
                                  ? "yes"
                                  : answer === "Tidak"
                                  ? "no"
                                  : "unknown"
                              }`
                            : ""
                        }`}
                        onClick={() => handleAnswer(item.code, answer)}
                        aria-pressed={answers[item.code] === answer}
                      >
                        {answer}
                      </button>
                    ))}
                  </div>
                </div>
              </article>
            ))}

            {filteredSymptoms.length === 0 && (
              <div className="empty-symptoms">
                <Search size={30} />
                <strong>Gejala tidak ditemukan</strong>
                <p>Coba kata kunci yang berbeda.</p>
              </div>
            )}
          </div>
        </section>

        <aside className="diagnosis-sidebar">
          <div className="summary-card">
            <div className="summary-icon">
              <ClipboardList size={23} />
            </div>

            <h3>Ringkasan Pemeriksaan</h3>

            <p className="summary-description">
              Berikut status jawaban kamu saat ini.
            </p>

            <div className="summary-stat-grid">
              <div>
                <strong>{yesCount}</strong>
                <span>Gejala Ya</span>
              </div>

              <div>
                <strong>{answeredCount}</strong>
                <span>Terjawab</span>
              </div>
            </div>

            <div className="summary-divider" />

            <h4>Gejala yang ditemukan</h4>

            <div className="selected-list">
              {yesCount > 0 ? (
                symptoms
                  .filter((item) => answers[item.code] === "Ya")
                  .map((item) => (
                    <div className="selected-symptom" key={item.code}>
                      <CheckCircle2 size={16} />

                      <div>
                        <strong>{item.code}</strong>
                        <span>{item.name}</span>
                      </div>
                    </div>
                  ))
              ) : (
                <p className="summary-empty">
                  Belum ada gejala yang ditandai Ya.
                </p>
              )}
            </div>

            <div className="summary-tip">
              <HelpCircle size={17} />

              <p>
                Kamu bisa mengubah jawaban kapan saja sebelum memproses
                diagnosis.
              </p>
            </div>

            <button
              className="process-button"
              onClick={handleSubmit}
              type="button"
            >
              Proses Diagnosis
              <ArrowRight size={18} />
            </button>

            <p className="summary-note">
              Pastikan jawaban sesuai dengan kondisi komputer.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}

export default Diagnosis;
