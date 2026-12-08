import { Activity, Dumbbell, HeartPulse, PersonStanding } from "lucide-react";

export function ExerciseImage({ category = "" }: { category?: string }) {
  const c = category.toLowerCase();
  const Icon = c.includes("strength")
    ? Dumbbell
    : c.includes("cardio")
      ? HeartPulse
      : c.includes("flex")
        ? PersonStanding
        : Activity;

  return (
    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/30 to-teal-900/40">
      <Icon className="size-6 text-emerald-300" />
    </span>
  );
}