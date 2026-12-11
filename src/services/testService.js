
const API_URL = import.meta.env.VITE_API_URL;

export const testDatabase = async () => {
  const response = await fetch(`${API_URL}/api/test-db`, {
    method: "GET",
    headers: {
      "ngrok-skip-browser-warning": "true",
    },
  });

  if (!response.ok) {
    throw new Error(`Backend error: ${response.status}`);
  }

  const data = await response.json();
  return data;
};
