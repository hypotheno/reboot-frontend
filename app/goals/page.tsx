"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Loader2, Pencil, Plus, Target, Trash2 } from "lucide-react";
import { ConfirmModal } from "@/components/ConfirmModal";
import { EmptyState } from "@/components/EmptyState";
import { Field } from "@/components/Field";
import { Modal } from "@/components/Modal";
import { PageShell } from "@/components/PageShell";
import { Reveal } from "@/components/motion/Reveal";
import { useFetch } from "@/hooks/useFetch";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import { api, ENDPOINTS, errMsg, getUserId, normGoal, UPDATE_METHOD, type Goal } from "@/lib/reboot-api";
import { btnGhost, btnPrimary, cardCls, iconBtn } from "@/lib/styles";

const empty = { type: "", target: "", targetDate: "" };

export default function GoalsPage() {
  const ready = useRequireAuth();
  const goals = useFetch<Record<string, unknown>[]>(ready ? ENDPOINTS.goals : null, { list: true });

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
    setForm({ type: g.type, target: String(g.target), targetDate: g.targetDate });
    setError("");
    setEditing(g);
  }

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const uid = getUserId();
    if (!uid) {
      setError("Could not identify the logged-in user. Please log in again.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const data: Record<string, unknown> = {
        goal_type: form.type.trim(),
        target_value: Number(form.target),
      };
      if (form.targetDate) data.target_date = form.targetDate;
      if (editing === "new") {
        await api(ENDPOINTS.goals, { method: "POST", body: JSON.stringify({ ...data, user_id: uid, status: "Active" }) });
      } else {
        await api(`${ENDPOINTS.goals}/${editing.id}`, { method: UPDATE_METHOD, body: JSON.stringify(data) });
      }
      setEditing(null);
      goals.reload();
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  async function toggleDone(g: Goal) {
    try {
      await api(`${ENDPOINTS.goals}/${g.id}`, {
        method: UPDATE_METHOD,
        body: JSON.stringify({ status: g.status === "Completed" ? "Active" : "Completed" }),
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

  const uid = getUserId();
  const list = (goals.data ?? []).map(normGoal).filter((g) => uid === null || g.userId === uid);

  return (
    <PageShell
      title="Goals"
      subtitle="Set your targets and track your progress."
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
          title="No goals yet"
          text="Create your first goal, for example: Weight Gain with a target of 55 kg."
          action={
            <button type="button" onClick={openNew} className={btnPrimary}>
              <Plus className="size-4" /> New goal
            </button>
          }
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {list.map((g, i) => {
            const done = g.status === "Completed";
            return (
              <Reveal key={g.id} delay={i * 70}>
                <article className={`${cardCls} h-full space-y-4 p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-500/40`}>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="font-semibold">{g.type}</h2>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        done ? "bg-emerald-500/15 text-emerald-400" : "bg-white/10 text-neutral-300"
                      }`}
                    >
                      {g.status}
                    </span>
                  </div>

                  <div className="space-y-1 text-sm text-neutral-400">
                    <p>
                      Target: <span className="font-medium text-white">{Number(g.target)}</span>
                    </p>
                    <p>Target date: {g.targetDate || "Not set"}</p>
                  </div>

                  <div className="flex items-center justify-between">
                    <button type="button" className={btnGhost} onClick={() => toggleDone(g)}>
                      <CheckCircle2 className="size-4" /> {done ? "Reopen" : "Mark completed"}
                    </button>
                    <div className="flex gap-2">
                      <button type="button" className={iconBtn} onClick={() => openEdit(g)} aria-label={`Edit ${g.type}`}>
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        className={`${iconBtn} text-red-400 hover:bg-red-500/10 hover:text-red-300`}
                        onClick={() => setDeleting(g)}
                        aria-label={`Delete ${g.type}`}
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
          <Field label="Goal type" list="goal-types" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} required />
          <datalist id="goal-types">
            <option value="Weight Gain" />
            <option value="Weight Loss" />
            <option value="Muscle Gain" />
            <option value="Endurance" />
          </datalist>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Target value" type="number" step="0.01" min="0" value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })} required />
            <Field label="Target date" type="date" value={form.targetDate} onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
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
        text={`"${deleting?.type ?? ""}" will be deleted. This can't be undone.`}
        busy={busy}
        onCancel={() => setDeleting(null)}
        onConfirm={remove}
      />
    </PageShell>
  );
}