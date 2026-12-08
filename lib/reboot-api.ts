export const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

export const TOKEN_KEY = "accessToken";

export const ENDPOINTS = {
  login: "/auth/login",
  register: "/auth/register",
  me: "/users/me",
  exercises: "/exercises",
  goals: "/goals",
  logs: "/activity-logs",
};

export const UPDATE_METHOD: "PATCH" | "PUT" = "PUT";

export type User = {
  id?: number | string;
  fullName: string;
  email?: string;
  username: string;
  weight: number | string;
  height: number | string;
};

export type Exercise = {
  id: number | string;
  name: string;
  category: string;
  caloriesPerMin: number | string;
};

export type Goal = {
  id: number | string;
  userId: number;
  type: string;
  target: number | string;
  targetDate: string;
  status: string;
};

export type ActivityLog = {
  id: number | string;
  userId: number;
  exerciseId: number | string;
  exerciseName: string;
  durationMin: number | string;
  calories: number | string;
  date: string;
};

/* ---------- token ---------- */

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

/* ---------- request ---------- */

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

function extractMessage(data: unknown): string | undefined {
  if (!data) return undefined;
  if (typeof data === "string") return data;
  if (typeof data === "object") {
    const d = data as Record<string, unknown>;
    const m = d.message ?? d.error ?? d.detail;
    if (Array.isArray(m)) return m.join(", ");
    if (typeof m === "string") return m;
  }
  return undefined;
}

export async function api<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getToken();
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError("Cannot reach the server. Please try again later.", 0);
  }

  const text = await res.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!res.ok) {
    if (res.status === 401 && token) {
      clearToken();
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload to clear state
      window.location.href = "/login";
    }
    throw new ApiError(extractMessage(data) ?? `Something went wrong (${res.status})`, res.status);
  }
  return data as T;
}

export function errMsg(e: unknown): string {
  return e instanceof Error ? e.message : "Something went wrong.";
}

export function extractList(data: unknown): unknown[] {
  if (Array.isArray(data)) return data;
  if (data && typeof data === "object") {
    const d = data as Record<string, unknown>;
    for (const key of ["data", "content", "items", "results"]) {
      if (Array.isArray(d[key])) return d[key] as unknown[];
    }
  }
  return [];
}

/* ---------- auth ---------- */

function pickToken(data: unknown): string | undefined {
  if (!data || typeof data !== "object") return undefined;
  const d = data as Record<string, unknown>;
  const nested = (d.data && typeof d.data === "object" ? d.data : {}) as Record<string, unknown>;
  const t = d.accessToken ?? d.access_token ?? d.token ?? d.jwt ?? nested.accessToken ?? nested.token;
  return typeof t === "string" ? t : undefined;
}

export async function login(email: string, password: string) {
  const data = await api(ENDPOINTS.login, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  const token = pickToken(data);
  if (!token) throw new ApiError("The server did not return a token.", 0);
  setToken(token);
}

export async function register(input: {
  fullName: string;
  email: string;
  password: string;
  weight: number;
  height: number;
}) {
  await api(ENDPOINTS.register, {
    method: "POST",
    body: JSON.stringify({
      full_name: input.fullName,
      email: input.email,
      password: input.password,
      weight_kg: input.weight,
      height_cm: input.height,
    }),
  });
}

export function logout() {
  clearToken();
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination -- full reload to clear state
  window.location.href = "/login";
}

export const num = (v: number | string | undefined | null) => Number(v ?? 0);

/* ---------- backend -> frontend mappers ---------- */

type Raw = Record<string, unknown>;
const day = (v: unknown) => (typeof v === "string" ? v.slice(0, 10) : "");

export const normGoal = (r: Raw): Goal => ({
  id: r.goal_id as number,
  userId: Number(r.user_id),
  type: String(r.goal_type ?? ""),
  target: (r.target_value as string | number) ?? 0,
  targetDate: day(r.target_date),
  status: String(r.status ?? "Active"),
});

export const normExercise = (r: Raw): Exercise => ({
  id: r.exercise_id as number,
  name: String(r.exercise_name ?? ""),
  category: String(r.category ?? ""),
  caloriesPerMin: (r.calories_per_minute as string | number) ?? 0,
});

export const normLog = (r: Raw): ActivityLog => ({
  id: r.log_id as number,
  userId: Number(r.user_id),
  exerciseId: r.exercise_id as number,
  exerciseName: String(r.exercise_name ?? ""),
  durationMin: (r.duration_minutes as string | number) ?? 0,
  calories: (r.calories_burned as string | number) ?? 0,
  date: day(r.date_completed),
});

/* ---------- current user id (from the JWT) ---------- */

export function getUserId(): number | null {
  try {
    const t = getToken();
    if (!t) return null;
    const payload = JSON.parse(atob(t.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    const id = payload.sub ?? payload.user_id ?? payload.userId ?? payload.id;
    return id != null && !Number.isNaN(Number(id)) ? Number(id) : null;
  } catch {
    return null;
  }
}