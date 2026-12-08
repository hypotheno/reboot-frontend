"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { iconBtn } from "@/lib/styles";

type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

/** Pop-up window gamit ang native <dialog>: may Esc, focus trap at animation. */
export function Modal({ open, onClose, title, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-white/10 bg-neutral-900 p-0 text-white shadow-2xl backdrop:bg-black/70 backdrop:backdrop-blur-sm open:animate-scale-in"
    >
      <div className="p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} className={iconBtn} aria-label="Close">
            <X className="size-4" />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}