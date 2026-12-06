
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { sendChatMessage } from "../../services/chatbotService";

export default function Chatbot() {
  const location = useLocation();
  const navigate = useNavigate();

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  const fromDiagnosis = location.state?.source === "diagnosis";

  async function handleSend() {
    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((prev) => [
      ...prev,
      { role: "user", content: userMessage },
    ]);

    setMessage("");
    setLoading(true);

    try {
      const history = messages.map((item) => ({
        role: item.role,
        content: item.content,
      }));

      const result = await sendChatMessage(userMessage, history);

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: result.answer,
        },
      ]);

      setSuggestions(result.suggested_symptoms || []);
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Maaf, AI Assistant belum dapat dihubungi.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function useSuggestions() {
    navigate("/diagnosis", {
      state: {
        suggestedSymptoms: suggestions,
      },
    });
  }

  return (
    <main className="chatbot-page">
      <h1>AI Assistant PC Expert</h1>
      <p>
        Ceritakan masalah komputer yang sedang kamu alami.
        AI akan membantu mengenali gejalanya.
      </p>

      {fromDiagnosis && (
        <p>
          Kamu sedang dibantu untuk mengenali gejala
          sebelum melakukan diagnosis.
        </p>
      )}

      <section className="chat-messages">
        {messages.map((item, index) => (
          <div key={index} className={`chat-${item.role}`}>
            <strong>
              {item.role === "user" ? "Kamu" : "AI Assistant"}
            </strong>
            <p>{item.content}</p>
          </div>
        ))}

        {loading && <p>AI sedang menganalisis keluhan...</p>}
      </section>

      {suggestions.length > 0 && (
        <section className="suggested-symptoms">
          <h3>Gejala yang disarankan AI</h3>

          {suggestions.map((item) => (
            <div key={item.code}>
              <strong>{item.code}</strong> - {item.name}
              <p>{item.question}</p>
            </div>
          ))}

          <button onClick={useSuggestions}>
            Konfirmasi gejala di halaman diagnosis
          </button>
        </section>
      )}

      <form
        onSubmit={(event) => {
          event.preventDefault();
          handleSend();
        }}
      >
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Ceritakan masalah komputer kamu..."
        />
        <button type="submit" disabled={loading || !message.trim()}>
          Kirim
        </button>
      </form>
    </main>
  );
}
