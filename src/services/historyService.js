
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://subject-stoic-confined.ngrok-free.dev"
).replace(/\/$/, "");

function getAuthHeaders() {
  const token = localStorage.getItem("access_token");

  return {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function request(endpoint) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message ||
      result.error ||
      `Gagal mengambil data (${response.status})`
    );
  }

  return result;
}

export async function getHistory() {
  return request("/api/history");
}

export async function getHistoryDetail(historyId) {
  if (!historyId) {
    throw new Error("ID riwayat tidak ditemukan.");
  }

  return request(`/api/history/${encodeURIComponent(historyId)}`);
}
