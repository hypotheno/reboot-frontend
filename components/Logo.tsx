import { Activity } from "lucide-react";

export function Logo() {
  return (
    <div className="flex items-center gap-3">
      <span className="flex size-11 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-teal-700 shadow-lg shadow-emerald-500/30">
        <Activity className="size-6 text-white" />
      </span>
      <span className="text-3xl font-bold tracking-tight">
        RE<span className="text-emerald-500">:</span>BOOT
      </span>
    </div>
  );
}