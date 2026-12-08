// src/lib/api.ts
const API_BASE = import.meta.env.PROD
  ? (import.meta.env.VITE_API_URL as string) || ""
  : ""; // dev: pakai vite proxy

// Default timeout 20 detik — cukup untuk slow upload Excel ringan, tidak
// terlalu agresif. Caller bisa override via 3rd arg (mis. import bulk).
const DEFAULT_TIMEOUT_MS = 20_000;

class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T = any>(
  url: string,
  options: RequestInit = {},
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<T> {
  // Try state token first since authStore uses persist 'auth-storage'.
  let token = null;
  if (typeof window !== "undefined") {
    token = localStorage.getItem("token");
    if (!token) {
      const authStorage = localStorage.getItem("auth-storage");
      if (authStorage) {
        try {
          const parsed = JSON.parse(authStorage);
          token = parsed?.state?.token;
        } catch(e) {}
      }
    }
  }

  const headers: HeadersInit = {
    "Content-Type": "application/json",
    // Anti-bot interstitial Hostinger biasanya exempt XHR yg mark dirinya
    // dengan header ini. Tidak ngubah API behavior — cuma signal "ini AJAX".
    "X-Requested-With": "XMLHttpRequest",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  // AbortController — cegah request hang lama saat WiFi sekolah goyang.
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${url}`, {
      ...options,
      headers,
      credentials: "include",
      signal: controller.signal,
    });
  } catch (err: any) {
    if (err?.name === 'AbortError') {
      throw new ApiError(
        `Permintaan timeout setelah ${Math.round(timeoutMs / 1000)} detik — koneksi lambat. Coba lagi.`,
        408
      );
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }

  // Handle no-content responses
  if (res.status === 204) return undefined as T;

  let data: any;
  const contentType = res.headers.get("content-type");
  if (contentType?.includes("application/json")) {
    data = await res.json();
  } else {
    data = await res.text();
  }

  if (!res.ok) {
    // Body non-JSON (mis. halaman HTML 404/502 dari proxy hosting) jangan
    // ditampilkan mentah ke pengguna — pakai pesan umum.
    const isHtml = typeof data === "string" && /^\s*</.test(data);
    const message =
      data?.error ||
      (typeof data === "string" && data && !isHtml && data.length < 300 ? data : "") ||
      (res.status >= 500 ? "Server sedang bermasalah. Coba lagi nanti." : `Permintaan gagal (${res.status})`);
    throw new ApiError(message, res.status);
  }

  return data;
}

/**
 * Unduh file (Excel/PDF) dari endpoint API yang butuh token.
 * Nama file diambil dari header Content-Disposition; fallback ke `fallbackName`.
 */
async function download(url: string, fallbackName: string, timeoutMs: number = 60_000): Promise<void> {
  let token: string | null = null;
  if (typeof window !== "undefined") {
    token = localStorage.getItem("token");
    if (!token) {
      try {
        token = JSON.parse(localStorage.getItem("auth-storage") || "null")?.state?.token ?? null;
      } catch(e) {}
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${url}`, {
      headers: {
        "X-Requested-With": "XMLHttpRequest",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      credentials: "include",
      signal: controller.signal,
    });
  } catch (err: any) {
    if (err?.name === 'AbortError') throw new ApiError('Unduhan timeout — koneksi lambat. Coba lagi.', 408);
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    let message = `Gagal mengunduh file (${res.status})`;
    try {
      const data = await res.json();
      if (data?.error) message = data.error;
    } catch(e) {}
    throw new ApiError(message, res.status);
  }

  const disposition = res.headers.get("content-disposition") || "";
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(disposition);
  const filename = match ? decodeURIComponent(match[1]) : fallbackName;

  const blob = await res.blob();
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(href);
}

export const api = {
  get:    <T = any>(url: string, timeoutMs?: number) =>
    request<T>(url, { method: "GET" }, timeoutMs),
  post:   <T = any>(url: string, body?: any, timeoutMs?: number) =>
    request<T>(url, { method: "POST", body: body ? JSON.stringify(body) : undefined }, timeoutMs),
  put:    <T = any>(url: string, body?: any, timeoutMs?: number) =>
    request<T>(url, { method: "PUT", body: body ? JSON.stringify(body) : undefined }, timeoutMs),
  patch:  <T = any>(url: string, body?: any, timeoutMs?: number) =>
    request<T>(url, { method: "PATCH", body: body ? JSON.stringify(body) : undefined }, timeoutMs),
  delete: <T = any>(url: string, timeoutMs?: number) =>
    request<T>(url, { method: "DELETE" }, timeoutMs),
  download,
};

export default api;
export { ApiError };
