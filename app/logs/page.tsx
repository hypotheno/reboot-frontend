"use client";

import { useState, type FormEvent } from "react";
import { ClipboardList, Flame, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { EmptyState } from "@/components/EmptyState";
import { Field } from "@/components/Field";
import { Modal } from "@/components/Modal";
import { PageShell } from "@/components/PageShell";
import { useFetch } from "@/hooks/useFetch";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import {
  api,
  ENDPOINTS,
  errMsg,
  getUserId,
  normExercise,
  normLog,
  num,
  UPDATE_METHOD,
  type ActivityLog,
} from "@/lib/reboot-api";
import { btnGhost, btnPrimary, cardCls, iconBtn } from "@/lib/styles";

const emptyForm = () => ({ exerciseId: "", minutes: "", date: "" });
const selectCls =
  "w-full rounded-lg border border-white/10 bg-neutral-900 px-3 py-2.5 text-sm text-white outline-none focus:border-emerald-500";

export default function LogsPage() {
  const ready = useRequireAuth();
  const logs = useFetch<Record<string, unknown>[]>(ready ? ENDPOINTS.logs : null, { list: true });
  const exs = useFetch<Record<string, unknown>[]>(ready ? ENDPOINTS.exercises : null, { list: true });

  const [editing, setEditing] = useState<ActivityLog | "new" | null>(null);
  const [deleting, setDeleting] = useState<ActivityLog | null>(null);
  const [form, setForm] = useState(emptyForm());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const exercises = (exs.data ?? []).map(normExercise);

  function openNew() {
  setForm({ exerciseId: "", minutes: "", date: new Date().toISOString().slice(0, 10) });
  setError("");
  setEditing("new");
}

  function openEdit(l: ActivityLog) {
    setForm({ exerciseId: String(l.exerciseId), minutes: String(num(l.durationMin)), date: l.date || new Date().toISOString().slice(0, 10), });
    setError("");
    setEditing(l);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const uid = getUserId();
    if (!uid) {
      setError("Could not identify the logged-in user. Please log in again.");
      return;
    }
    const ex = exercises.find((x) => String(x.id) === form.exerciseId);
    if (!ex) {
      setError("Please choose an exercise.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const minutes = Number(form.minutes);
      const data = {
        user_id: uid,
        exercise_id: Number(ex.id),
        duration_minutes: minutes,
        calories_burned: Math.round(num(ex.caloriesPerMin) * minutes * 100) / 100,
        date_completed: form.date,
      };
      if (editing === "new") await api(ENDPOINTS.logs, { method: "POST", body: JSON.stringify(data) });
      else await api(`${ENDPOINTS.logs}/${editing.id}`, { method: UPDATE_METHOD, body: JSON.stringify(data) });
      setEditing(null);
      logs.reload();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`${ENDPOINTS.logs}/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      logs.reload();
    } catch (err) {
      setError(errMsg(err));
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;

  const uid = getUserId();
  const list = (logs.data ?? []).map(normLog).filter((l) => uid === null || l.userId === uid);
  const totalCalories = list.reduce((sum, l) => sum + num(l.calories), 0);

  return (
    <PageShell
      title="Activity Logs"
      subtitle="Record your workouts and see the calories you burn."
      action={
        <button type="button" onClick={openNew} className={btnPrimary}>
          <Plus className="size-4" /> New log
        </button>
      }
    >
      {(logs.error || (error && !editing)) && (
        <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {logs.error || error}
        </p>
      )}

      <div className={`${cardCls} flex items-center gap-4 p-5`}>
        <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
          <Flame className="size-6" />
        </div>
        <div>
          <p className="text-2xl font-bold">{totalCalories.toFixed(2)} kcal</p>
          <p className="text-sm text-neutral-400">Total calories burned</p>
        </div>
      </div>

      {logs.loading ? (
        <div className="h-44 animate-pulse rounded-2xl bg-neutral-900" />
      ) : list.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No activity logs yet"
          text="Log your first workout to start tracking your burned calories."
          action={
            <button type="button" onClick={openNew} className={btnPrimary}>
              <Plus className="size-4" /> New log
            </button>
          }
        />
      ) : (
        <section className={`${cardCls} p-6`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-neutral-400">
                <tr>
                  <th className="py-3 pr-4 font-medium">Date</th>
                  <th className="py-3 pr-4 font-medium">Exercise</th>
                  <th className="py-3 pr-4 text-right font-medium">Minutes</th>
                  <th className="py-3 pr-4 text-right font-medium">Calories</th>
                  <th className="py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {list.map((l) => (
                  <tr key={l.id} className="border-b border-white/5 transition-colors last:border-0 hover:bg-white/5">
                    <td className="py-3 pr-4 text-neutral-300">{l.date}</td>
                    <td className="py-3 pr-4 font-medium">{l.exerciseName}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{num(l.durationMin)}</td>
                    <td className="py-3 pr-4 text-right tabular-nums">{num(l.calories).toFixed(2)}</td>
                    <td className="py-3">
                      <div className="flex justify-end gap-2">
                        <button type="button" className={iconBtn} onClick={() => openEdit(l)} aria-label={`Edit ${l.exerciseName} log`}>
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          className={`${iconBtn} text-red-400 hover:bg-red-500/10 hover:text-red-300`}
                          onClick={() => setDeleting(l)}
                          aria-label={`Delete ${l.exerciseName} log`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "New activity log" : "Edit activity log"}>
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium">Exercise</label>
            <select
              className={selectCls}
              value={form.exerciseId}
              onChange={(e) => setForm({ ...form, exerciseId: e.target.value })}
              required
            >
              <option value="">Select an exercise</option>
              {exercises.map((x) => (
                <option key={x.id} value={String(x.id)}>
                  {x.name} ({num(x.caloriesPerMin)} cal/min)
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Duration (minutes)" type="number" min="1" value={form.minutes} onChange={(e) => setForm({ ...form, minutes: e.target.value })} required />
            <Field label="Date" type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required />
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
        title="Delete activity log?"
        text={`The "${deleting?.exerciseName ?? ""}" log will be deleted. This can't be undone.`}
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      />
    </PageShell>
  );
}