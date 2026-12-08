"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Pencil, Plus, Target, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { EmptyState } from "@/components/EmptyState";
import { Field } from "@/components/Field";
import { Modal } from "@/components/Modal";
import { PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/motion/Reveal";
import { useFetch } from "@/hooks/useFetch";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { api, ENDPOINTS, errMsg, num, UPDATE_METHOD, type Goal } from "@/lib/reboot-api";
import { btnGhost, btnPrimary, cardCls, iconBtn } from "@/lib/styles";

const empty = { title: "", target: "", current: "0" };

export default function GoalsPage() {
  const ready = useRequireAuth();
  const goals = useFetch<Goal[]>(ready ? ENDPOINTS.goals : null, { list: true });

  const [editing, setEditing] = useState<Goal | "new" | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function openNew() {
    setForm(empty);
    setError("");
    setEditing("new");
  }

  function openEdit(g: Goal) {
    setForm({ title: g.title, target: String(num(g.target)), current: String(num(g.current)) });
    setError("");
    setEditing(g);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    try {
      const body = JSON.stringify({
        title: form.title.trim(),
        target: Number(form.target),
        current: Number(form.current),
      });
      if (editing === "new") await api(ENDPOINTS.goals, { method: "POST", body });
      else await api(`${ENDPOINTS.goals}/${editing.id}`, { method: UPDATE_METHOD, body });
      setEditing(null);
      goals.reload();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function addProgress(g: Goal) {
    try {
      await api(`${ENDPOINTS.goals}/${g.id}`, {
        method: UPDATE_METHOD,
        body: JSON.stringify({ current: num(g.current) + 1 }),
      });
      goals.reload();
    } catch (err) {
      setError(errMsg(err));
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`${ENDPOINTS.goals}/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      goals.reload();
    } catch (err) {
      setError(errMsg(err));
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;

  const list = goals.data ?? [];

  return (
    <PageShell
      title="Goals"
      subtitle="Mag-set ng target at subaybayan ang progress mo."
      action={
        <button type="button" onClick={openNew} className={btnPrimary}>
          <Plus className="size-4" /> New goal
        </button>
      }
    >
      {(goals.error || (error && !editing)) && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {goals.error || error}
        </p>
      )}

      {goals.loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-44 animate-pulse rounded-2xl bg-neutral-900" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <EmptyState
          icon={Target}
          title="Wala ka pang goals"
          text="Gumawa ng unang goal, halimbawa: 20 workouts ngayong buwan."
          action={
            <button type="button" onClick={openNew} className={btnPrimary}>
              <Plus className="size-4" /> New goal
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((g, i) => {
            const target = Math.max(1, num(g.target));
            const pct = Math.min(100, Math.round((num(g.current) / target) * 100));
            const done = num(g.current) >= target;
            return (
              <Reveal key={g.id} delay={i * 70}>
                <article className={`${cardCls} h-full space-y-4 p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-500/40`}>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold">{g.title}</h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        done ? "bg-emerald-500/15 text-emerald-400" : "bg-white/10 text-neutral-300"
                      }`}
                    >
                      {done ? "Completed" : "Active"}
                    </span>
                  </div>

                  <div>
                    <div
                      className="h-2 overflow-hidden rounded-full bg-neutral-800"
                      role="progressbar"
                      aria-valuenow={pct}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div className="h-full rounded-full bg-emerald-500 transition-[width] duration-700" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="mt-2 text-sm text-neutral-400">
                      {num(g.current)} / {num(g.target)} ({pct}%)
                    </p>
                  </div>

                  <div className="flex items-center justify-between">
                    <button type="button" className={btnGhost} onClick={() => addProgress(g)} disabled={done}>
                      <Plus className="size-4" /> +1
                    </button>
                    <div className="flex gap-2">
                      <button type="button" className={iconBtn} onClick={() => openEdit(g)} aria-label={`Edit ${g.title}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        className={`${iconBtn} text-red-400 hover:bg-red-500/10 hover:text-red-300`}
                        onClick={() => setDeleting(g)}
                        aria-label={`Delete ${g.title}`}
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "New goal" : "Edit goal"}>
        <form onSubmit={save} className="space-y-4">
          <Field label="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
          <div className="grid grid-cols-2 gap-3">
            <Field label="Target" type="number" min="1" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} required />
            <Field label="Current" type="number" min="0" value={form.current} onChange={(e) => setForm({ ...form, current: e.target.value })} required />
          </div>
          {error && <p role="alert" className="text-sm text-red-400">{error}</p>}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={btnGhost} onClick={() => setEditing(null)}>
              Cancel
            </button>
            <button type="submit" className={btnPrimary} disabled={busy}>
              {busy && <Loader2 className="size-4 animate-spin" />} Save
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={deleting !== null}
        title="Delete goal?"
        text={`Buburahin ang "${deleting?.title ?? ""}". Hindi na ito mababawi.`}
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      />
    </PageShell>
  );
}