"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { signup, type Role } from "@/lib/api";

export default function SignupPage() {
  const router = useRouter();
  const [role, setRole] = useState<Role>("student");
  const [id, setId] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [isOntact, setIsOntact] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    setErrors({});

    const result = await signup({
      role,
      id,
      name,
      phone,
      ...(role === "teacher" ? { is_ontact: isOntact } : {}),
    });

    setSubmitting(false);

    if (!result.ok) {
      const flat: Record<string, string> = {};
      for (const [key, val] of Object.entries(result.errors)) {
        flat[key] = Array.isArray(val) ? val.join(" ") : String(val);
      }
      setErrors(flat);
      return;
    }

    router.push("/");
  }

  return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex items-center justify-center p-8">
      <div className="w-full max-w-sm space-y-6">
        <header className="space-y-1 text-center">
          <h1 className="text-2xl font-semibold tracking-tight">회원가입</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            가입 유형과 정보를 입력해 주세요.
          </p>
        </header>

        <form onSubmit={handleSubmit} className="space-y-4">
          <fieldset className="grid grid-cols-2 gap-2">
            <legend className="sr-only">가입 유형</legend>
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

          <Field
            id="user-id"
            label="아이디"
            value={id}
            onChange={setId}
            error={errors.id}
            autoComplete="username"
          />
          <Field
            id="user-name"
            label="이름"
            value={name}
            onChange={setName}
            error={errors.name}
            autoComplete="name"
          />
          <Field
            id="user-phone"
            label="전화번호"
            value={phone}
            onChange={setPhone}
            error={errors.phone}
            autoComplete="tel"
            placeholder="010-1234-5678"
          />

          {role === "teacher" && (
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={isOntact}
                onChange={(e) => setIsOntact(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700"
              />
              비대면(ontact) 수업 가능
            </label>
          )}

          {errors.role && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {errors.role}
            </p>
          )}
          {errors.detail && (
            <p className="text-sm text-red-600 dark:text-red-400">
              {errors.detail}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-md bg-zinc-900 dark:bg-zinc-100 text-white dark:text-zinc-900 py-2 text-sm font-medium hover:bg-zinc-800 dark:hover:bg-zinc-200 disabled:opacity-60 transition-colors"
          >
            {submitting ? "가입 중..." : "가입하기"}
          </button>
        </form>

        <Link
          href="/"
          className="block text-center text-sm font-medium underline underline-offset-4"
        >
          로그인으로 돌아가기
        </Link>
      </div>
    </main>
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

function Field({
  id,
  label,
  value,
  onChange,
  error,
  autoComplete,
  placeholder,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  autoComplete?: string;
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
        autoComplete={autoComplete}
        placeholder={placeholder}
        className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-zinc-900 dark:focus:ring-zinc-100"
      />
      {error && (
        <p className="text-xs text-red-600 dark:text-red-400">{error}</p>
      )}
    </div>
  );
}
