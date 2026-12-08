"use client";

import { useId, type InputHTMLAttributes } from "react";
import { inputCls } from "@/lib/styles";

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string };

/** Label + input na magkasama. Tanggap ang lahat ng normal na input props. */
export function Field({ label, className, ...props }: FieldProps) {
  const id = useId();
  return (
    <div className="space-y-1.5">
      <label htmlFor={id} className="text-sm font-medium text-neutral-200">
        {label}
      </label>
      <input id={id} {...props} className={className ?? inputCls} />
    </div>
  );
}