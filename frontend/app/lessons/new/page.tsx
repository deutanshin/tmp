"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { createLesson, listStudents, type Student } from "@/lib/api";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";

export default function NewLessonPage() {
  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [query, setQuery] = useState("");
  const [students, setStudents] = useState<Student[]>([]);
  const [selected, setSelected] = useState<Student | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    setHydrated(true);
    if (!u || u.role !== "teacher") {
      router.replace("/");
    }
  }, [router]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      const list = await listStudents(query);
      if (!cancelled) setStudents(list);
    }, 200);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [query, user]);

  if (!hydrated || !user || user.role !== "teacher") {
    return <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950" />;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!selected || !user) return;
    setSubmitting(true);
    setError(null);

    const result = await createLesson({
      student_id: selected.id,
      main_teacher_id: user.id,
    });

    setSubmitting(false);

    if (!result.ok) {
      const errs = result.errors;
      const first =
        (errs as { detail?: string }).detail ??
        Object.values(errs).flat().filter(Boolean)[0] ??
        "수업 생성에 실패했습니다.";
      setError(String(first));
      return;
    }

    router.push("/");
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center p-8">
      <div className="w-full max-w-lg space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">수업 만들기</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            담당 선생님: {user.name} ({user.id})
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="student-search" className="text-sm font-medium">
              학생 검색
            </label>
            <input
              id="student-search"
              type="text"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelected(null);
              }}
              placeholder="아이디 또는 이름"
              className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
            />
          </div>

          <div className="rounded-md border border-zinc-200 dark:border-zinc-800 max-h-64 overflow-y-auto">
            {students.length === 0 ? (
              <p className="p-3 text-sm text-zinc-500 dark:text-zinc-400">
                결과가 없습니다.
              </p>
            ) : (
              <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                {students.map((s) => {
                  const active = selected?.id === s.id;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => setSelected(s)}
                        className={`w-full text-left px-3 py-2 text-sm transition-colors ${
                          active
                            ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900"
                            : "hover:bg-zinc-100 dark:hover:bg-zinc-800"
                        }`}
                      >
                        <span className="font-mono">{s.id}</span> · {s.name}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {selected && (
            <p className="text-sm">
              선택됨:{" "}
              <span className="font-medium">{selected.name}</span>{" "}
              <span className="font-mono text-zinc-500 dark:text-zinc-400">
                ({selected.id})
              </span>
            </p>
          )}

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
          )}

          <button
            type="submit"
            disabled={!selected || submitting}
            className="w-full rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-2 text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 transition-colors"
          >
            {submitting ? "생성 중..." : "수업 생성"}
          </button>
        </form>

        <Link
          href="/"
          className="block text-center text-sm font-medium underline underline-offset-4"
        >
          돌아가기
        </Link>
      </div>
    </main>
  );
}
