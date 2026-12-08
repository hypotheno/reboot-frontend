"use client";

import type { LucideIcon } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { CountUp } from "@/components/motion/CountUp";

type StatCardProps = {
  icon: LucideIcon;
  label: string;
  value: number;
  decimals?: number;
  delay?: number;
};

export function StatCard({ icon: Icon, label, value, decimals = 0, delay = 0 }: StatCardProps) {
  return (
    <Reveal delay={delay}>
      <div className="group flex items-center gap-4 rounded-2xl border border-white/10 bg-neutral-900 p-5 transition duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/10">
        <div className="flex size-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3">
          <Icon className="size-6" />
        </div>
        <div>
          <p className="text-3xl font-bold leading-none text-white">
            <CountUp value={value} decimals={decimals} />
          </p>
          <p className="mt-1 text-sm text-neutral-400">{label}</p>
        </div>
      </div>
    </Reveal>
  );
}