"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { listLessons, login, type Lesson, type Role } from "@/lib/api";
import {
  clearCurrentUser,
  getCurrentUser,
  setCurrentUser,
  type CurrentUser,
} from "@/lib/auth";

export default function HomePage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setUser(getCurrentUser());
    setHydrated(true);
  }, []);

  if (!hydrated) {
    return <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950" />;
  }

  if (!user) {
    return (
      <LoginView
        onLogin={(u) => {
          setCurrentUser(u);
          setUser(u);
        }}
      />
    );
  }

  return (
    <MainView
      user={user}
      onLogout={() => {
        clearCurrentUser();
        setUser(null);
      }}
    />
  );
}

function LoginView({ onLogin }: { onLogin: (u: CurrentUser) => void }) {
  const [role, setRole] = useState<Role>("teacher");
  const [id, setId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const result = await login({ role, id });
    setSubmitting(false);

    if (!result.ok) {
      const detail =
        (result.errors as { detail?: string }).detail ??
        (result.errors as { id?: string[] }).id?.[0] ??
        "로그인에 실패했습니다.";
      setError(detail);
      return;
    }

    onLogin({
      role: result.data.role,
      id: result.data.id,
      name: result.data.name,
    });
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center p-8">
      <div className="w-full max-w-sm space-y-6">
        <header className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">로그인</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            역할과 아이디를 입력해 주세요.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <fieldset className="grid grid-cols-2 gap-2">
            <legend className="sr-only">역할</legend>
            <RoleOption
              label="학생"
              value="student"
              current={role}
              onSelect={setRole}
            />
            <RoleOption
              label="선생님"
              value="teacher"
              current={role}
              onSelect={setRole}
            />
          </fieldset>

          <div className="space-y-1.5">
            <label htmlFor="login-id" className="text-sm font-medium">
              아이디
            </label>
            <input
              id="login-id"
              type="text"
              autoComplete="username"
              required
              value={id}
              onChange={(e) => setId(e.target.value)}
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-2 text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 transition-colors"
          >
            {submitting ? "로그인 중..." : "로그인"}
          </button>
        </form>

        <div className="flex items-center gap-3">
          <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
          <span className="text-xs text-zinc-500 dark:text-zinc-400">또는</span>
          <div className="h-px flex-1 bg-zinc-200 dark:bg-zinc-800" />
        </div>

        <Link
          href="/signup"
          className="block w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 py-2 text-center text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
        >
          회원가입
        </Link>
      </div>
    </main>
  );
}

function MainView({
  user,
  onLogout,
}: {
  user: CurrentUser;
  onLogout: () => void;
}) {
  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center p-8">
      <div className="w-full max-w-xl space-y-6">
        <header className="flex items-start justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              {user.name}님, 안녕하세요
            </h1>
            <p className="text-sm text-zinc-500 dark:text-zinc-400">
              {user.role === "teacher" ? "선생님" : "학생"} · {user.id}
            </p>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
          >
            로그아웃
          </button>
        </header>

        {user.role === "teacher" ? (
          <TeacherDashboard teacherId={user.id} />
        ) : (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            학생 화면은 준비 중입니다.
          </p>
        )}
      </div>
    </main>
  );
}

function TeacherDashboard({ teacherId }: { teacherId: string }) {
  const [lessons, setLessons] = useState<Lesson[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const list = await listLessons({ teacherId });
      if (!cancelled) {
        setLessons(list);
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [teacherId]);

  return (
    <div className="space-y-4">
      <Link
        href="/lessons/new"
        className="block w-full rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-3 text-center text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors"
      >
        수업 만들기
      </Link>

      <section className="space-y-2">
        <h2 className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
          내 수업
        </h2>
        <div className="rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
          {loading ? (
            <p className="p-4 text-sm text-zinc-500 dark:text-zinc-400">
              불러오는 중...
            </p>
          ) : lessons.length === 0 ? (
            <p className="p-4 text-sm text-zinc-500 dark:text-zinc-400">
              아직 만든 수업이 없습니다.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {lessons.map((l) => (
                <li
                  key={l.id}
                  className="flex items-center justify-between gap-3 p-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium truncate">
                      #{l.id} · {l.student_name}{" "}
                      <span className="font-mono text-zinc-500 dark:text-zinc-400">
                        ({l.student_id})
                      </span>
                    </p>
                  </div>
                  <Link
                    href={`/lessons/${l.id}/report/new`}
                    className="shrink-0 rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-1.5 text-xs font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                  >
                    보고서 작성
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}

function RoleOption({
  label,
  value,
  current,
  onSelect,
}: {
  label: string;
  value: Role;
  current: Role;
  onSelect: (v: Role) => void;
}) {
  const active = current === value;
  return (
    <label
      className={`cursor-pointer rounded-md border px-3 py-2 text-center text-sm font-medium transition-colors ${
        active
          ? "border-zinc-900 dark:border-zinc-100 bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900"
          : "border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800"
      }`}
    >
      <input
        type="radio"
        name="role"
        value={value}
        checked={active}
        onChange={() => onSelect(value)}
        className="sr-only"
      />
      {label}
    </label>
  );
}
