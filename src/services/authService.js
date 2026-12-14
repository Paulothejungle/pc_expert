
const API_URL = (
  import.meta.env.VITE_API_URL ||
  "https://subject-stoic-confined.ngrok-free.dev"
).replace(/\/$/, "");

async function postRequest(endpoint, data) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message ||
        result.error ||
        "Terjadi kesalahan. Silakan coba lagi."
    );
  }

  return result;
}

// REGISTER
export async function registerUser({ name, email, password }) {
  return postRequest("/api/register", {
    name,
    email,
    password,
  });
}

// LOGIN
export async function loginUser({ email, password }) {
  const result = await postRequest("/api/login", {
    email,
    password,
  });

  const session = result.data?.session;
  const user = result.data?.user;

  if (!session?.access_token) {
    throw new Error(
      result.message ||
        "Login berhasil diproses, tetapi token akses belum tersedia. Periksa verifikasi email atau respons backend."
    );
  }

  // Simpan token autentikasi
  localStorage.setItem("access_token", session.access_token);

  if (session.refresh_token) {
    localStorage.setItem("refresh_token", session.refresh_token);
  }

  // Simpan informasi pengguna
  if (user?.name) {
    localStorage.setItem("user_name", user.name);
  }

  if (user?.email) {
    localStorage.setItem("user_email", user.email);
  }

  return result;
}

// LOGOUT
export function logoutUser() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user_name");
  localStorage.removeItem("user_email");
  localStorage.removeItem("pc_expert_profile");
}
