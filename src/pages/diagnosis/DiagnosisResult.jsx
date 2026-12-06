import { useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import "../../styles/user.css";

function DiagnosisResult() {
  const navigate = useNavigate();
  const location = useLocation();

  const selectedSymptoms = location.state?.selectedSymptoms || [];

  return (
    <div className="diagnosis-page">
      <section className="diagnosis-heading">
        <span className="section-label">DIAGNOSIS SUMMARY</span>
        <h1>Ringkasan Pemeriksaan</h1>
        <p>Berikut gejala yang telah kamu konfirmasi.</p>
      </section>

      <div className="summary-card" style={{ maxWidth: "750px", margin: "auto" }}>
        <div className="summary-icon">
          <ClipboardCheck size={23} />
        </div>

        <h3>Gejala yang Dipilih</h3>
        <p className="summary-description">
          Total {selectedSymptoms.length} gejala dijawab Ya.
        </p>

        {selectedSymptoms.length > 0 ? (
          <div className="selected-list" style={{ marginTop: "20px" }}>
            {selectedSymptoms.map((item) => (
              <div className="selected-symptom" key={item.code}>
                <ClipboardCheck size={17} />
                <div>
                  <strong>{item.code}</strong>
                  <span>{item.name}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="summary-empty">
            Belum ada data gejala. Silakan lakukan pemeriksaan terlebih dahulu.
          </p>
        )}

        <p className="summary-note">
          Mesin Forward Chaining belum dihubungkan. Hasil kerusakan akan
          ditampilkan setelah proses pencocokan aturan diintegrasikan.
        </p>

        <button
          className="process-button"
          type="button"
          onClick={() => navigate("/diagnosis")}
        >
          <ArrowLeft size={18} />
          Kembali ke Pilih Gejala
        </button>
      </div>
    </div>
  );
}

export default DiagnosisResult;