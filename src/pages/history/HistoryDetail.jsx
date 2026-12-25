
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ClipboardCheck,
  CalendarDays,
  AlertCircle,
  CheckCircle2,
  Clock3,
  FileSearch,
  Wrench,
  RefreshCw,
} from "lucide-react";

import DashboardSidebar from "../../components/dashboard/DashboardSidebar";
import { getHistoryDetail } from "../../services/historyService";

import "../../styles/user.css";
import "../../styles/history.css";

function unwrapDetail(response) {
  if (response?.data && !Array.isArray(response.data)) {
    return response.data.history ?? response.data;
  }

  return response?.history ?? response;
}

function readSymptoms(item) {
  const value =
    item?.symptoms ??
    item?.selected_symptoms ??
    item?.symptom_codes ??
    item?.gejala ??
    [];

  if (Array.isArray(value)) return value;

  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return value.split(",").map((v) => v.trim()).filter(Boolean);
    }
  }

  return [];
}

function formatDate(value) {
  if (!value) return "Tanggal tidak tersedia";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return String(value);

  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "full",
    timeStyle: "short",
  }).format(date);
}

function HistoryDetail() {
  const navigate = useNavigate();
  const { historyId } = useParams();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDetail = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await getHistoryDetail(historyId);
      setDetail(unwrapDetail(response));
    } catch (err) {
      setError(err.message || "Gagal mengambil detail riwayat.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [historyId]);

  const symptoms = detail ? readSymptoms(detail) : [];

  const status = String(
    detail?.status ??
    detail?.diagnosis_status ??
    detail?.status_diagnosis ??
    "unknown"
  ).toLowerCase();

  const statusText = {
    completed: "Selesai",
    success: "Selesai",
    selesai: "Selesai",
    pending: "Diproses",
    processing: "Diproses",
    diproses: "Diproses",
    failed: "Gagal",
    error: "Gagal",
    gagal: "Gagal",
  }[status] || "Status belum tersedia";

  const date =
    detail?.created_at ??
    detail?.diagnosis_date ??
    detail?.createdAt ??
    detail?.tanggal ??
    detail?.date;

  const damages =
    detail?.damages ??
    detail?.damage_results ??
    detail?.diagnosis_results ??
    detail?.results ??
    detail?.kerusakan ??
    [];

  const damageList = Array.isArray(damages)
    ? damages
    : damages
      ? [damages]
      : [];

  return (
    <div className="diagnosis-dashboard-layout history-layout">
      <DashboardSidebar />

      <main className="diagnosis-main-content history-main">
        <div className="history-page">

          <header className="history-hero history-detail-hero">
            <div>
              <span className="history-eyebrow">
                PC EXPERT / HISTORY DETAIL
              </span>

              <h1>Detail Diagnosis</h1>

              <p>
                Informasi lengkap pemeriksaan komputer yang
                pernah kamu lakukan.
              </p>
            </div>

            <div className="history-hero-icon">
              <ClipboardCheck size={38} />
            </div>
          </header>

          <button
            type="button"
            className="history-back-button"
            onClick={() => navigate("/history")}
          >
            <ArrowLeft size={17} />
            Kembali ke Riwayat
          </button>

          {loading && (
            <div className="history-state">
              <RefreshCw size={30} className="history-spin" />
              <h3>Memuat Detail Diagnosis</h3>
              <p>Mohon tunggu sebentar.</p>
            </div>
          )}

          {!loading && error && (
            <div className="history-state history-error">
              <AlertCircle size={32} />
              <h3>Gagal Memuat Detail</h3>
              <p>{error}</p>

              <button type="button" onClick={fetchDetail}>
                Coba Lagi
              </button>
            </div>
          )}

          {!loading && !error && detail && (
            <div className="history-detail-content">

              <section className="history-detail-card">
                <div className="history-detail-heading">
                  <div className="history-detail-icon">
                    <ClipboardCheck size={22} />
                  </div>

                  <div>
                    <h2>Informasi Pemeriksaan</h2>
                    <p>Ringkasan informasi riwayat diagnosis.</p>
                  </div>
                </div>

                <div className="history-info-grid">
                  <div className="history-info-item">
                    <span>ID Pemeriksaan</span>
                    <strong>
                      #{detail.id ?? detail.history_id ?? historyId}
                    </strong>
                  </div>

                  <div className="history-info-item">
                    <span>Tanggal Pemeriksaan</span>
                    <strong>
                      <CalendarDays size={15} />
                      {formatDate(date)}
                    </strong>
                  </div>

                  <div className="history-info-item">
                    <span>Status</span>
                    <strong className={`history-status ${status}`}>
                      {statusText}
                    </strong>
                  </div>

                  <div className="history-info-item">
                    <span>Jumlah Gejala</span>
                    <strong>
                      <FileSearch size={15} />
                      {symptoms.length} gejala
                    </strong>
                  </div>
                </div>
              </section>

              <section className="history-detail-card">
                <div className="history-detail-heading">
                  <div className="history-detail-icon">
                    <FileSearch size={22} />
                  </div>

                  <div>
                    <h2>Gejala yang Dikonfirmasi</h2>
                    <p>Daftar gejala dari pemeriksaan ini.</p>
                  </div>
                </div>

                {symptoms.length > 0 ? (
                  <div className="history-detail-symptoms">
                    {symptoms.map((symptom, index) => {
                      const code =
                        typeof symptom === "string"
                          ? symptom
                          : symptom.code ?? `G${index + 1}`;

                      const name =
                        typeof symptom === "string"
                          ? ""
                          : symptom.name ??
                            symptom.nama ??
                            symptom.description ??
                            "";

                      return (
                        <div
                          className="history-detail-symptom"
                          key={`${code}-${index}`}
                        >
                          <CheckCircle2 size={18} />

                          <div>
                            <strong>{code}</strong>
                            {name && <span>{name}</span>}
                          </div>

                          <span>Ya</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="history-inline-empty">
                    <AlertCircle size={18} />
                    Data gejala tidak tersedia pada detail ini.
                  </div>
                )}
              </section>

              <section className="history-detail-card">
                <div className="history-detail-heading">
                  <div className="history-detail-icon orange">
                    <Wrench size={22} />
                  </div>

                  <div>
                    <h2>Hasil Identifikasi Kerusakan</h2>
                    <p>Informasi hasil pencocokan aturan diagnosis.</p>
                  </div>
                </div>

                {damageList.length > 0 ? (
                  <div className="history-damage-list">
                    {damageList.map((damage, index) => {
                      const name =
                        typeof damage === "string"
                          ? damage
                          : damage.name ??
                            damage.damage_name ??
                            damage.nama ??
                            damage.title ??
                            "Hasil identifikasi";

                      const solution =
                        typeof damage === "object"
                          ? damage.solution ??
                            damage.solusi ??
                            damage.description ??
                            damage.description_solution
                          : "";

                      return (
                        <div
                          className="history-damage-item"
                          key={damage.id ?? index}
                        >
                          <strong>{name}</strong>
                          {solution && <p>{solution}</p>}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="history-inline-empty">
                    <Clock3 size={18} />
                    Data hasil identifikasi belum tersedia pada
                    response riwayat ini.
                  </div>
                )}
              </section>

              <div className="history-detail-actions">
                <button
                  type="button"
                  onClick={() => navigate("/diagnosis")}
                >
                  <RefreshCw size={17} />
                  Diagnosis Baru
                </button>
              </div>

            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default HistoryDetail;
