"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, LayoutDashboard, LogOut, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { logout } from "@/lib/reboot-api";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/goals", label: "Goals", icon: Target },
  { href: "/logs", label: "Logs", icon: ClipboardList },
];

type AppHeaderProps = {
  /** Optional: kung gusto mong sarili mong logout function ang gamitin. */
  onLogout?: () => void;
};

export function AppHeader({ onLogout }: AppHeaderProps) {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-neutral-950/80 backdrop-blur-md animate-fade-in">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4">
        <Link href="/dashboard" className="text-2xl font-bold tracking-tight text-white">
          RE<span className="text-emerald-500">:</span>BOOT
        </Link>

        <nav className="flex items-center gap-1">
          {links.map(({ href, label, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  active ? "text-emerald-400" : "text-neutral-400 hover:text-white",
                )}
              >
                <Icon className="size-4" />
                <span className="hidden sm:inline">{label}</span>
                <span
                  className={cn(
                    "absolute inset-x-3 -bottom-px h-0.5 origin-left rounded bg-emerald-500 transition-transform duration-300",
                    active ? "scale-x-100" : "scale-x-0",
                  )}
                />
              </Link>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={onLogout ?? logout}
          className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm text-white transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Logout</span>
        </button>
      </div>
    </header>
  );
}