
import { useState } from "react";
import {
  X,
  Bot,
  Send,
  User,
  Sparkles,
  CheckCircle2,
  PlusCircle,
} from "lucide-react";

const recommendations = [
  {
    code: "G01",
    name: "Layar blank atau tidak ada sinyal",
    description: "Monitor menyala tetapi tidak menampilkan gambar.",
  },
  {
    code: "G14",
    name: "Kabel monitor atau layar bermasalah",
    description: "Kabel monitor longgar, rusak, atau tidak tersambung.",
  },
];

function AIDiagnosisPanel({ onClose, onUseSymptoms }) {
  const [message, setMessage] = useState("");
  const [selected, setSelected] = useState([]);

  const [messages, setMessages] = useState([
    {
      sender: "ai",
      text: "Halo! Ceritakan masalah komputer yang sedang kamu alami. Saya akan membantu mengidentifikasi gejalanya.",
    },
  ]);

  const handleSend = (event) => {
    event.preventDefault();

    const text = message.trim();
    if (!text) return;

    setMessages((previous) => [
      ...previous,
      { sender: "user", text },
      {
        sender: "ai",
        text: "Terima kasih sudah menjelaskan masalahnya. Berikut contoh rekomendasi gejala yang bisa kamu pilih. Rekomendasi ini masih berupa data contoh, belum dianalisis oleh AI sungguhan.",
      },
    ]);

    setMessage("");
  };

  const toggleRecommendation = (code) => {
    setSelected((previous) =>
      previous.includes(code)
        ? previous.filter((item) => item !== code)
        : [...previous, code]
    );
  };

  const handleUseSymptoms = () => {
    if (selected.length === 0) return;

    onUseSymptoms(selected);
  };

  return (
    <div className="ai-panel">
      <div className="ai-header">
        <div className="ai-title">
          <div className="ai-avatar">
            <Bot size={22} />
          </div>

          <div>
            <strong>Asisten AI PC Expert</strong>
            <p>
              <Sparkles size={12} />
              Asisten identifikasi gejala
            </p>
          </div>
        </div>

        <button type="button" onClick={onClose} aria-label="Tutup panel AI">
          <X size={20} />
        </button>
      </div>

      <div className="ai-chat">
        {messages.map((item, index) => (
          <div
            key={index}
            className={`ai-chat-row ${
              item.sender === "user" ? "user-row" : ""
            }`}
          >
            <div className="ai-chat-avatar">
              {item.sender === "ai" ? (
                <Bot size={17} />
              ) : (
                <User size={17} />
              )}
            </div>

            <div
              className={`ai-message ${
                item.sender === "user" ? "user-message" : ""
              }`}
            >
              {item.text}
            </div>
          </div>
        ))}

        <div className="ai-recommendation">
          <div className="ai-recommendation-heading">
            <Sparkles size={18} />
            <strong>Contoh Rekomendasi Gejala</strong>
          </div>

          <p className="ai-recommendation-description">
            Pilih gejala yang sesuai dengan kondisi komputer kamu.
          </p>

          {recommendations.map((item) => {
            const isSelected = selected.includes(item.code);

            return (
              <button
                type="button"
                key={item.code}
                className={`ai-recommendation-item ${
                  isSelected ? "selected" : ""
                }`}
                onClick={() => toggleRecommendation(item.code)}
              >
                <div className="ai-recommendation-check">
                  {isSelected ? (
                    <CheckCircle2 size={20} />
                  ) : (
                    <PlusCircle size={20} />
                  )}
                </div>

                <div>
                  <strong>
                    {item.code} — {item.name}
                  </strong>
                  <p>{item.description}</p>
                </div>
              </button>
            );
          })}

          <button
            type="button"
            className="ai-use-button"
            disabled={selected.length === 0}
            onClick={handleUseSymptoms}
          >
            Gunakan Gejala Ini ({selected.length})
          </button>
        </div>
      </div>

      <form className="ai-input" onSubmit={handleSend}>
        <input
          type="text"
          placeholder="Ceritakan masalah komputer..."
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />

        <button type="submit" disabled={!message.trim()}>
          <Send size={18} />
        </button>
      </form>

      <div className="ai-disclaimer">
        <span>AI PC Expert</span>
        <span>Mode tampilan — belum terhubung ke server AI</span>
      </div>
    </div>
  );
}

export default AIDiagnosisPanel;
