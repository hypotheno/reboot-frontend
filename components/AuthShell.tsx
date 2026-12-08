import type { ReactNode } from "react";

// Adjust the text here
const features = [
  "Set your fitness goals",
  "Log your daily activity",
  "Track your burned calories",
];

/** Split layout para sa login at register: brand panel sa kaliwa, form sa kanan. */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen bg-neutral-950 text-white lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-center gap-8 overflow-hidden border-r border-white/10 bg-gradient-to-br from-emerald-950 via-neutral-950 to-neutral-950 p-16 lg:flex">
        {/* Dekorasyon na lumulutang */}
        <div className="pointer-events-none absolute -left-20 -top-20 size-72 rounded-full bg-emerald-500/20 blur-3xl animate-float" />
        <div
          className="pointer-events-none absolute -bottom-24 right-0 size-80 rounded-full bg-emerald-400/10 blur-3xl animate-float"
          style={{ animationDelay: "2s" }}
        />

        <h1 className="relative text-6xl font-bold tracking-tight animate-fade-up">
          RE<span className="text-emerald-500">:</span>BOOT
        </h1>
        <p className="relative max-w-md text-xl text-neutral-300 animate-fade-up" style={{ animationDelay: "100ms" }}>
          Better habits, stronger you.
        </p>
        <ul className="relative space-y-4">
          {features.map((feature, i) => (
            <li
              key={feature}
              className="flex items-center gap-3 text-neutral-200 animate-fade-up"
              style={{ animationDelay: `${200 + i * 100}ms` }}
            >
              <span className="size-2 rounded-full bg-emerald-500" />
              {feature}
            </li>
          ))}
        </ul>
      </aside>

      <div className="flex min-w-0 flex-col justify-center animate-scale-in">{children}</div>
    </div>
  );
}