// O mensageiro central que usa fetch e envia o token!
const API_URL = "http://localhost:8080/api";

export async function apiFetch<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  // Pega o token de login salvo no navegador (se existir)
  const token = localStorage.getItem("flowwer_token");
  const visualPreview =
    import.meta.env.DEV &&
    new URLSearchParams(window.location.search).has("visual");

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...(visualPreview ? { "X-Flowwer-Visual-Preview": "1" } : {}),
    ...(!visualPreview && token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || "Erro ao comunicar com o servidor");
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json();
}
