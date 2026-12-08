import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

type EmptyStateProps = {
  icon: LucideIcon;
  title: string;
  text?: string;
  action?: ReactNode;
};

/** Ipakita kapag walang laman ang listahan (hal. 0 activity logs). */
export function EmptyState({ icon: Icon, title, text, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/15 px-6 py-12 text-center animate-scale-in">
      <div className="flex size-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400 animate-float">
        <Icon className="size-7" />
      </div>
      <h3 className="text-lg font-semibold text-white">{title}</h3>
      {text && <p className="max-w-sm text-sm text-neutral-400">{text}</p>}
      {action}
    </div>
  );
}