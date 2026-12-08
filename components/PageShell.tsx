"use client";

import type { ReactNode } from "react";
import { AppHeader } from "@/components/AppHeader";

type PageShellProps = {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
};

/** Header + container na ginagamit ng lahat ng loob na pages. */
export function PageShell({ title, subtitle, action, children }: PageShellProps) {
  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <AppHeader />
      <main className="mx-auto max-w-5xl space-y-6 px-4 py-8">
        {title && (
          <div className="flex flex-wrap items-end justify-between gap-3 animate-fade-up">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
              {subtitle && <p className="text-neutral-400">{subtitle}</p>}
            </div>
            {action}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}