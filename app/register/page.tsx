"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { Field } from "@/components/Field";
import { errMsg, login, register } from "@/lib/reboot-api";
import { btnPrimary, cardCls } from "@/lib/styles";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirm: "",
    weight: "",
    height: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key: keyof typeof form) => (e: ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) {
      setError("Password and confirm password do not match.");
      return;
    }
    setBusy(true);
    try {
      const email = form.email.trim();
      await register({
        fullName: form.fullName.trim(),
        email,
        password: form.password,
        weight: Number(form.weight),
        height: Number(form.height),
      });
      await login(email, form.password);
      router.push("/dashboard");
    } catch (err) {
      setError(errMsg(err));
      setBusy(false);
    }
  }

  return (
    <div className="px-6 py-12">
      <form onSubmit={onSubmit} className={`${cardCls} mx-auto w-full max-w-md space-y-4 p-8`}>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            RE<span className="text-emerald-500">:</span>BOOT
          </h1>
          <p className="mt-1 text-neutral-400">Create an account to get started.</p>
        </div>

        <Field label="Full name" value={form.fullName} onChange={set("fullName")} autoComplete="name" required />
        <Field label="Email" type="email" value={form.email} onChange={set("email")} autoComplete="email" required />

        <div className="grid grid-cols-2 gap-3">
          <Field label="Weight (kg)" type="number" step="0.01" min="1" value={form.weight} onChange={set("weight")} required />
          <Field label="Height (cm)" type="number" step="0.01" min="1" value={form.height} onChange={set("height")} required />
        </div>

        <Field label="Password" type="password" minLength={6} value={form.password} onChange={set("password")} autoComplete="new-password" required />
        <Field label="Confirm password" type="password" value={form.confirm} onChange={set("confirm")} autoComplete="new-password" required />

        {error && (
          <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400 animate-fade-in">
            {error}
          </p>
        )}

        <button type="submit" disabled={busy} className={`${btnPrimary} w-full`}>
          {busy && <Loader2 className="size-4 animate-spin" />}
          {busy ? "Creating account..." : "Create account"}
        </button>

        <p className="text-center text-sm text-neutral-400">
          Already have an account?{" "}
          <Link href="/login" className="text-emerald-400 underline-offset-4 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}