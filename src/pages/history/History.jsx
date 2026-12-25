
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  History as HistoryIcon,
  ClipboardList,
  CalendarDays,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  FileSearch,
  CheckCircle2,
  Clock3,
  ArrowRight,
} from "lucide-react";

import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import { getHistory } from "../../services/historyService";

import "../../styles/user.css";
import "../../styles/history.css";

function getItems(response) {
  if (Array.isArray(response)) return response;

  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.history)) return response.history;
  if (Array.isArray(response?.data?.history)) return response.data.history;
  if (Array.isArray(response?.data?.items)) return response.data.items;

  return [];
}

function getId(item) {
  return (
    item.id ??
    item.history_id ??
    item.diagnosis_id ??
    item.id_riwayat
  );
}

function getDate(item) {
  return (
    item.created_at ??
    item.diagnosis_date ??
    item.createdAt ??
    item.tanggal ??
    item.date ??
    null
  );
}

function getSymptoms(item) {
  const symptoms =
    item.symptoms ??
    item.selected_symptoms ??
    item.symptom_codes ??
    item.gejala ??
    [];

  if (Array.isArray(symptoms)) return symptoms;

  if (typeof symptoms === "string") {
    try {
      const parsed = JSON.parse(symptoms);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return symptoms
        .split(",")
        .map((value) => value.trim())
        .filter(Boolean);
    }
  }

  return [];
}

function getStatus(item) {
  const rawStatus = String(
    item.status ??
    item.diagnosis_status ??
    item.status_diagnosis ??
    ""
  ).toLowerCase();

  if (
    ["completed", "success", "selesai", "berhasil"].includes(rawStatus)
  ) {
    return "completed";
  }

  if (
    ["pending", "processing", "diproses", "menunggu"].includes(rawStatus)
  ) {
    return "pending";
  }

  if (
    ["failed", "error", "gagal"].includes(rawStatus)
  ) {
    return "failed";
  }

  // Jika backend belum mengirim status, jangan mengarang status selesai.
  return rawStatus || "unknown";
}

function formatDate(value) {
  if (!value) return "Tanggal tidak tersedia";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function statusLabel(status) {
  const labels = {
    completed: "Selesai",
    pending: "Diproses",
    failed: "Gagal",
    unknown: "Status belum tersedia",
  };

  return labels[status] || status;
}

function History() {
  const navigate = useNavigate();

  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchHistory = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getHistory();
      setHistory(getItems(response));
    } catch (err) {
      setError(err.message || "Gagal memuat riwayat diagnosis.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const filteredHistory = useMemo(() => {
    return history.filter((item) => {
      const id = String(getId(item) ?? "").toLowerCase();
      const date = formatDate(getDate(item)).toLowerCase();

      const symptoms = getSymptoms(item)
        .map((symptom) =>
          typeof symptom === "string"
            ? symptom
            : `${symptom.code ?? ""} ${symptom.name ?? symptom.nama ?? ""}`
        )
        .join(" ")
        .toLowerCase();

      const searchMatch =
        id.includes(search.toLowerCase()) ||
        date.includes(search.toLowerCase()) ||
        symptoms.includes(search.toLowerCase());

      const status = getStatus(item);
      const filterMatch = filter === "all" || status === filter;

      return searchMatch && filterMatch;
    });
  }, [history, search, filter]);

  const totalSymptoms = history.reduce(
    (total, item) => total + getSymptoms(item).length,
    0
  );

  return (
    <div className="diagnosis-dashboard-layout history-layout">
      <DashboardSidebar />

      <main className="diagnosis-main-content history-main">
        <div className="history-page">

          {/* HEADER */}
          <header className="history-hero">
            <div>
              <span className="history-eyebrow">
                PC EXPERT / HISTORY
              </span>

              <h1>Riwayat Diagnosis</h1>

              <p>
                Lihat dan kelola seluruh riwayat pemeriksaan
                kerusakan komputer yang pernah kamu lakukan.
              </p>
            </div>

            <div className="history-hero-icon">
              <HistoryIcon size={38} />
            </div>
          </header>

          {/* STATISTICS */}
          <section className="history-stats">
            <div className="history-stat-card">
              <div className="history-stat-icon blue">
                <ClipboardList size={22} />
              </div>

              <div>
                <strong>{history.length}</strong>
                <span>Total Pemeriksaan</span>
              </div>
            </div>

            <div className="history-stat-card">
              <div className="history-stat-icon green">
                <CheckCircle2 size={22} />
              </div>

              <div>
                <strong>
                  {history.filter(
                    (item) => getStatus(item) === "completed"
                  ).length}
                </strong>
                <span>Diagnosis Selesai</span>
              </div>
            </div>

            <div className="history-stat-card">
              <div className="history-stat-icon orange">
                <FileSearch size={22} />
              </div>

              <div>
                <strong>{totalSymptoms}</strong>
                <span>Total Gejala Diperiksa</span>
              </div>
            </div>
          </section>

          {/* HISTORY LIST */}
          <section className="history-section">
            <div className="history-section-heading">
              <div>
                <h2>Daftar Pemeriksaan</h2>
                <p>Riwayat diagnosis yang tersimpan di akunmu.</p>
              </div>

              <button
                type="button"
                className="history-refresh"
                onClick={fetchHistory}
                disabled={loading}
              >
                <RefreshCw
                  size={16}
                  className={loading ? "history-spin" : ""}
                />
                Perbarui
              </button>
            </div>

            {/* SEARCH AND FILTER */}
            <div className="history-toolbar">
              <div className="history-search">
                <Search size={18} />

                <input
                  type="text"
                  placeholder="Cari ID, tanggal, atau gejala..."
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>

              <select
                value={filter}
                onChange={(event) => setFilter(event.target.value)}
                aria-label="Filter status"
              >
                <option value="all">Semua Status</option>
                <option value="completed">Selesai</option>
                <option value="pending">Diproses</option>
                <option value="failed">Gagal</option>
                <option value="unknown">Status belum tersedia</option>
              </select>
            </div>

            {/* LOADING */}
            {loading && (
              <div className="history-state">
                <RefreshCw size={30} className="history-spin" />
                <h3>Memuat Riwayat</h3>
                <p>Sedang mengambil data pemeriksaan kamu.</p>
              </div>
            )}

            {/* ERROR */}
            {!loading && error && (
              <div className="history-state history-error">
                <AlertCircle size={32} />
                <h3>Gagal Memuat Riwayat</h3>
                <p>{error}</p>

                <button type="button" onClick={fetchHistory}>
                  Coba Lagi
                </button>
              </div>
            )}

            {/* EMPTY */}
            {!loading && !error && history.length === 0 && (
              <div className="history-state">
                <div className="history-empty-icon">
                  <FileSearch size={35} />
                </div>

                <h3>Belum Ada Riwayat Diagnosis</h3>

                <p>
                  Kamu belum memiliki pemeriksaan yang tersimpan.
                  Mulai diagnosis untuk melihat riwayat di sini.
                </p>

                <button
                  type="button"
                  onClick={() => navigate("/diagnosis")}
                >
                  Mulai Diagnosis
                  <ArrowRight size={17} />
                </button>
              </div>
            )}

            {/* NO SEARCH RESULT */}
            {!loading &&
              !error &&
              history.length > 0 &&
              filteredHistory.length === 0 && (
                <div className="history-state">
                  <Search size={30} />
                  <h3>Riwayat Tidak Ditemukan</h3>
                  <p>Coba gunakan kata kunci atau filter lain.</p>

                  <button
                    type="button"
                    onClick={() => {
                      setSearch("");
                      setFilter("all");
                    }}
                  >
                    Reset Pencarian
                  </button>
                </div>
              )}

            {/* DATA */}
            {!loading && !error && filteredHistory.length > 0 && (
              <div className="history-list">
                {filteredHistory.map((item, index) => {
                  const id = getId(item);
                  const status = getStatus(item);
                  const symptoms = getSymptoms(item);

                  return (
                    <article
                      className="history-item"
                      key={id ?? index}
                    >
                      <div className="history-item-icon">
                        <ClipboardList size={23} />
                      </div>

                      <div className="history-item-content">
                        <div className="history-item-top">
                          <div>
                            <h3>
                              Pemeriksaan #{id ?? index + 1}
                            </h3>

                            <span className="history-date">
                              <CalendarDays size={14} />
                              {formatDate(getDate(item))}
                            </span>
                          </div>

                          <span
                            className={`history-status ${status}`}
                          >
                            {status === "pending" && (
                              <Clock3 size={13} />
                            )}

                            {status === "completed" && (
                              <CheckCircle2 size={13} />
                            )}

                            {statusLabel(status)}
                          </span>
                        </div>

                        <div className="history-item-meta">
                          <span>
                            <FileSearch size={15} />
                            {symptoms.length} gejala dikonfirmasi
                          </span>
                        </div>

                        {symptoms.length > 0 && (
                          <div className="history-symptom-tags">
                            {symptoms.slice(0, 4).map((symptom, i) => {
                              const code =
                                typeof symptom === "string"
                                  ? symptom
                                  : symptom.code ?? `Gejala ${i + 1}`;

                              return (
                                <span key={`${code}-${i}`}>
                                  {code}
                                </span>
                              );
                            })}

                            {symptoms.length > 4 && (
                              <span>
                                +{symptoms.length - 4} lainnya
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        className="history-detail-button"
                        disabled={!id}
                        onClick={() =>
                          navigate(`/history/${encodeURIComponent(id)}`)
                        }
                      >
                        Detail
                        <ChevronRight size={17} />
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          <div className="history-bottom">
            <button
              type="button"
              onClick={() => navigate("/dashboard")}
            >
              Kembali ke Dashboard
            </button>
          </div>

        </div>
      </main>
    </div>
  );
}

export default History;
