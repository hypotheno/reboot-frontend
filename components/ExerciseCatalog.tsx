"use client";

import { useState, type FormEvent } from "react";
import { Dumbbell, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { EmptyState } from "@/components/EmptyState";
import { Field } from "@/components/Field";
import { Modal } from "@/components/Modal";
import { api, ENDPOINTS, errMsg, normExercise, num, UPDATE_METHOD, type Exercise } from "@/lib/reboot-api";
import { btnGhost, btnPrimary, cardCls, iconBtn } from "@/lib/styles";

const empty = { name: "", category: "", caloriesPerMin: "" };

type Props = { exercises: Exercise[]; onChanged: () => void };

export function ExerciseCatalog({ exercises, onChanged }: Props) {
  const [editing, setEditing] = useState<Exercise | "new" | null>(null);
  const [deleting, setDeleting] = useState<Exercise | null>(null);
  const [form, setForm] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const rows = (exercises as unknown as Record<string, unknown>[]).map(normExercise);

  function openNew() {
    setForm(empty);
    setError("");
    setEditing("new");
  }

  function openEdit(ex: Exercise) {
    setForm({ name: ex.name, category: ex.category, caloriesPerMin: String(num(ex.caloriesPerMin)) });
    setError("");
    setEditing(ex);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setBusy(true);
    setError("");
    try {
      const body = JSON.stringify({
  exercise_name: form.name.trim(),
  category: form.category.trim(),
  calories_per_minute: Number(form.caloriesPerMin),
});
      if (editing === "new") {
        await api(ENDPOINTS.exercises, { method: "POST", body });
      } else {
        await api(`${ENDPOINTS.exercises}/${editing.id}`, { method: UPDATE_METHOD, body });
      }
      setEditing(null);
      onChanged();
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
      await api(`${ENDPOINTS.exercises}/${deleting.id}`, { method: "DELETE" });
      setDeleting(null);
      onChanged();
    } catch (err) {
      setError(errMsg(err));
      setDeleting(null);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className={`${cardCls} p-6`}>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Exercise catalog</h2>
        <button type="button" onClick={openNew} className={btnPrimary}>
          <Plus className="size-4" /> Add
        </button>
      </div>

      {error && !editing && (
        <p role="alert" className="mb-3 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-400">
          {error}
        </p>
      )}

      {rows.length === 0 ? (
        <EmptyState
          icon={Dumbbell}
          title="No exercises yet"
          text="Add your first exercise to use it in your activity logs."
        />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-white/10 text-neutral-400">
              <tr>
                <th className="py-3 pr-4 font-medium">Exercise</th>
                <th className="py-3 pr-4 font-medium">Category</th>
                <th className="py-3 pr-4 text-right font-medium">Cal/min</th>
                <th className="py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((ex) => (
                <tr key={ex.id} className="border-b border-white/5 transition-colors last:border-0 hover:bg-white/5">
                  <td className="py-3 pr-4 font-medium">{ex.name}</td>
                  <td className="py-3 pr-4 text-neutral-300">{ex.category}</td>
                  <td className="py-3 pr-4 text-right tabular-nums">{num(ex.caloriesPerMin).toFixed(2)}</td>
                  <td className="py-3">
                    <div className="flex justify-end gap-2">
                      <button type="button" className={iconBtn} onClick={() => openEdit(ex)} aria-label={`Edit ${ex.name}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        className={`${iconBtn} text-red-400 hover:bg-red-500/10 hover:text-red-300`}
                        onClick={() => setDeleting(ex)}
                        aria-label={`Delete ${ex.name}`}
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
      )}

      <Modal
        open={editing !== null}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Add exercise" : "Edit exercise"}
      >
        <form onSubmit={save} className="space-y-4">
          <Field label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Field
            label="Category"
            list="exercise-categories"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}
            required
          />
          <datalist id="exercise-categories">
            <option value="Strength" />
            <option value="Cardio" />
            <option value="Flexibility" />
          </datalist>
          <Field
            label="Calories per minute"
            type="number"
            step="0.01"
            min="0"
            value={form.caloriesPerMin}
            onChange={(e) => setForm({ ...form, caloriesPerMin: e.target.value })}
            required
          />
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
        title="Delete exercise?"
        text={`"${deleting?.name ?? ""}" will be deleted. This can't be undone.`}
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      />
    </section>
  );
}