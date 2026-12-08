"use client";

import { Loader2 } from "lucide-react";
import { Modal } from "@/components/Modal";
import { btnDanger, btnGhost } from "@/lib/styles";

type ConfirmModalProps = {
  open: boolean;
  title: string;
  text: string;
  busy?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

/** "Sigurado ka ba?" pop-up para sa delete. */
export function ConfirmModal({ open, title, text, busy, onCancel, onConfirm }: ConfirmModalProps) {
  return (
    <Modal open={open} onClose={onCancel} title={title}>
      <p className="text-neutral-400">{text}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" className={btnGhost} onClick={onCancel} disabled={busy}>
          Cancel
        </button>
        <button type="button" className={btnDanger} onClick={onConfirm} disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" />}
          Delete
        </button>
      </div>
    </Modal>
  );
}