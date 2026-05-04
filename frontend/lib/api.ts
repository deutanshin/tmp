export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:17778/api";

export type HealthResponse = {
  status: string;
  database: boolean;
};

export async function fetchHealth(): Promise<HealthResponse | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/health/`);
    if (!res.ok) return null;
    return (await res.json()) as HealthResponse;
  } catch {
    return null;
  }
}

export type Role = "student" | "teacher";

export type SignupPayload = {
  role: Role;
  id: string;
  name: string;
  phone: string;
  is_ontact?: boolean;
};

export type SignupResult =
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; status: number; errors: Record<string, string[] | string> };

export async function signup(payload: SignupPayload): Promise<SignupResult> {
  const res = await fetch(`${API_BASE_URL}/signup/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    return { ok: false, status: res.status, errors: body };
  }
  return { ok: true, data: body };
}

export type LoginPayload = { role: Role; id: string };

export type LoginResponse = {
  role: Role;
  id: string;
  name: string;
  phone?: string;
  is_ontact?: boolean;
};

export type LoginResult =
  | { ok: true; data: LoginResponse }
  | { ok: false; status: number; errors: Record<string, string[] | string> };

export async function login(payload: LoginPayload): Promise<LoginResult> {
  const res = await fetch(`${API_BASE_URL}/login/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, status: res.status, errors: body };
  return { ok: true, data: body as LoginResponse };
}

export type Student = { id: string; name: string; phone: string };

export async function listStudents(q = ""): Promise<Student[]> {
  const url = new URL(`${API_BASE_URL}/students/`);
  if (q) url.searchParams.set("q", q);
  const res = await fetch(url.toString());
  if (!res.ok) return [];
  return (await res.json()) as Student[];
}

export type CreateLessonPayload = {
  student_id: string;
  main_teacher_id: string;
};

export type CreateLessonResult =
  | { ok: true; data: { id: number; student_id: string; main_teacher_id: string } }
  | { ok: false; status: number; errors: Record<string, string[] | string> };

export async function createLesson(
  payload: CreateLessonPayload,
): Promise<CreateLessonResult> {
  const res = await fetch(`${API_BASE_URL}/lessons/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, status: res.status, errors: body };
  return { ok: true, data: body };
}

export type Lesson = {
  id: number;
  student_id: string;
  main_teacher_id: string;
  student_name: string;
};

export async function listLessons(params: {
  teacherId?: string;
  studentId?: string;
}): Promise<Lesson[]> {
  const url = new URL(`${API_BASE_URL}/lessons/`);
  if (params.teacherId) url.searchParams.set("teacher_id", params.teacherId);
  if (params.studentId) url.searchParams.set("student_id", params.studentId);
  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) return [];
  return (await res.json()) as Lesson[];
}

export type CreateReportPayload = {
  lesson_id: number;
  teacher_id: string;
  lesson_type: string;
  started_at: string;
  ended_at: string;
  report_content: string;
  homework_content: string;
};

export type CreateReportResult =
  | { ok: true; data: CreateReportPayload & { id: number } }
  | { ok: false; status: number; errors: Record<string, string[] | string> };

export async function createReport(
  payload: CreateReportPayload,
): Promise<CreateReportResult> {
  const res = await fetch(`${API_BASE_URL}/reports/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const body = await res.json().catch(() => ({}));
  if (!res.ok) return { ok: false, status: res.status, errors: body };
  return { ok: true, data: body };
}
