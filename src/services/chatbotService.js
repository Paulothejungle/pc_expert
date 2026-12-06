
const API_URL = "http://localhost:8000/api";

export async function sendChatMessage(message, history = []) {
  const response = await fetch(`${API_URL}/chatbot`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      message,
      history,
    }),
  });

  if (!response.ok) {
    throw new Error("Gagal menghubungi AI Assistant");
  }

  return await response.json();
}
