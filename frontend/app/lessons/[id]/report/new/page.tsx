"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useEffect, useState } from "react";

import { createReport } from "@/lib/api";
import { getCurrentUser, type CurrentUser } from "@/lib/auth";

export default function NewReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: lessonIdParam } = use(params);
  const lessonId = Number(lessonIdParam);

  const router = useRouter();
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [hydrated, setHydrated] = useState(false);

  const [lessonType, setLessonType] = useState("");
  const [startedAt, setStartedAt] = useState("");
  const [endedAt, setEndedAt] = useState("");
  const [reportContent, setReportContent] = useState("");
  const [homeworkContent, setHomeworkContent] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [topError, setTopError] = useState<string | null>(null);

  useEffect(() => {
    const u = getCurrentUser();
    setUser(u);
    setHydrated(true);
    if (!u || u.role !== "teacher") {
      router.replace("/");
    }
  }, [router]);

  if (!hydrated || !user || user.role !== "teacher") {
    return <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950" />;
  }

  if (Number.isNaN(lessonId)) {
    return (
      <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center p-8">
        <p className="text-sm text-red-600 dark:text-red-400">
          유효하지 않은 수업 ID입니다.
        </p>
      </main>
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!user) return;
    setSubmitting(true);
    setErrors({});
    setTopError(null);

    const result = await createReport({
      lesson_id: lessonId,
      teacher_id: user.id,
      lesson_type: lessonType,
      started_at: startedAt,
      ended_at: endedAt,
      report_content: reportContent,
      homework_content: homeworkContent,
    });

    setSubmitting(false);

    if (!result.ok) {
      const flat: Record<string, string> = {};
      for (const [key, val] of Object.entries(result.errors)) {
        flat[key] = Array.isArray(val) ? val.join(" ") : String(val);
      }
      setErrors(flat);
      if (flat.detail) setTopError(flat.detail);
      return;
    }

    router.push("/");
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center p-8">
      <div className="w-full max-w-lg space-y-6">
        <header className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-tight">보고서 작성</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            수업 #{lessonId} · 작성자 {user.name} ({user.id})
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Field
            id="lesson-type"
            label="수업 유형"
            value={lessonType}
            onChange={setLessonType}
            error={errors.lesson_type}
            placeholder="대면 / 비대면 / 보충 등"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DateTimeField
              id="started-at"
              label="시작 시각"
              value={startedAt}
              onChange={setStartedAt}
              error={errors.started_at}
            />
            <DateTimeField
              id="ended-at"
              label="종료 시각"
              value={endedAt}
              onChange={setEndedAt}
              error={errors.ended_at}
            />
          </div>

          <TextareaField
            id="report-content"
            label="수업 내용"
            value={reportContent}
            onChange={setReportContent}
            error={errors.report_content}
          />

          <TextareaField
            id="homework-content"
            label="과제"
            value={homeworkContent}
            onChange={setHomeworkContent}
            error={errors.homework_content}
          />

          {topError && (
            <p className="text-sm text-red-600 dark:text-red-400">{topError}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-2 text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 transition-colors"
          >
            {submitting ? "저장 중..." : "보고서 저장"}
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

function Field({
  id,
  label,
  value,
  onChange,
  error,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="text"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
      />
      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

function DateTimeField({
  id,
  label,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        type="datetime-local"
        required
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
      />
      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}

function TextareaField({
  id,
  label,
  value,
  onChange,
  error,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <textarea
        id={id}
        rows={4}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
      />
      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
