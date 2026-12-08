import Link from "next/link";
import { Dumbbell, Target, ClipboardList } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";

// I-adjust ang text dito
const modules = [
  { icon: Target, title: "Goals", text: "Mag-set ng target at tingnan ang progress mo." },
  { icon: ClipboardList, title: "Activity Logs", text: "I-record ang bawat workout at calories." },
  { icon: Dumbbell, title: "Exercises", text: "Sariling catalog na may calories per minute." },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-neutral-950 px-6 py-24 text-white">
      <div className="pointer-events-none absolute left-1/2 top-0 size-[32rem] -translate-x-1/2 rounded-full bg-emerald-500/15 blur-3xl animate-float" />

      <section className="relative mx-auto max-w-3xl space-y-6 text-center">
        <h1 className="text-5xl font-bold tracking-tight sm:text-7xl animate-fade-up">
          RE<span className="text-emerald-500">:</span>BOOT
        </h1>
        <p className="text-xl text-neutral-400 animate-fade-up" style={{ animationDelay: "100ms" }}>
          Better habits, stronger you.
        </p>
        <div className="flex justify-center gap-3 animate-fade-up" style={{ animationDelay: "200ms" }}>
          <Link
            href="/register"
            className="rounded-lg bg-emerald-500 px-6 py-3 font-medium text-white shadow-lg shadow-emerald-500/20 transition hover:-translate-y-0.5 hover:bg-emerald-600"
          >
            Get started
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-white/15 px-6 py-3 font-medium transition hover:-translate-y-0.5 hover:bg-white/5"
          >
            Login
          </Link>
        </div>
      </section>

      <section className="relative mx-auto mt-24 grid max-w-5xl gap-4 md:grid-cols-3">
        {modules.map(({ icon: Icon, title, text }, i) => (
          <Reveal key={title} delay={i * 100}>
            <div className="group h-full rounded-2xl border border-white/10 bg-neutral-900 p-6 transition duration-300 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg hover:shadow-emerald-500/10">
              <div className="mb-4 flex size-12 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 transition-transform duration-300 group-hover:scale-110">
                <Icon className="size-6" />
              </div>
              <h3 className="text-lg font-semibold text-white">{title}</h3>
              <p className="mt-1 text-neutral-400">{text}</p>
            </div>
          </Reveal>
        ))}
      </section>
    </main>
  );
}