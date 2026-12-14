
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://subject-stoic-confined.ngrok-free.dev"
).replace(/\/$/, "");

export async function getSymptoms() {
  const token = localStorage.getItem("access_token");

  const response = await fetch(`${API_URL}/api/symptoms`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || result.error || "Gagal mengambil data gejala."
    );
  }

  return result;
}
