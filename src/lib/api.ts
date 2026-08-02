const API_URL = import.meta.env.VITE_API_URL;

export class ApiError extends Error {
  status: number;
  code: string;
  constructor(status: number, code: string, message?: string) {
    super(message ?? code);
    this.status = status;
    this.code = code;
  }
}

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  isBinary?: boolean;
  contentType?: string;
}

/**
 * Fetch wrapper กลาง: แนบ cookie เสมอ (credentials: include) เพราะ session เป็น httpOnly cookie
 * และแนบ header กัน CSRF (X-Krumook-Client) ให้ request ที่แก้ข้อมูลทุกครั้งอัตโนมัติ
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const method = options.method ?? "GET";
  const headers: Record<string, string> = {};

  if (method !== "GET") {
    headers["X-Krumook-Client"] = "1";
  }

  let body: BodyInit | undefined;
  if (options.isBinary && options.body instanceof ArrayBuffer) {
    body = options.body;
    headers["Content-Type"] = options.contentType ?? "application/octet-stream";
  } else if (options.body !== undefined) {
    body = JSON.stringify(options.body);
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body,
    credentials: "include",
  });

  if (res.status === 204) {
    return undefined as T;
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : undefined;

  if (!res.ok) {
    throw new ApiError(res.status, data?.error ?? "unknown_error", data?.message);
  }

  return data as T;
}

export function discordLoginUrl(returnTo: string): string {
  const url = new URL(`${API_URL}/auth/discord/start`);
  url.searchParams.set("returnTo", returnTo);
  return url.toString();
}

export { API_URL };
