"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Award,
  Banknote,
  Bot,
  CheckCircle2,
  ClipboardList,
  Clock,
  Gauge,
  HardHat,
  HeartHandshake,
  IndianRupee,
  Landmark,
  LogOut,
  ShieldCheck,
  Star,
  TrendingUp,
  Trophy,
  type LucideIcon
} from "lucide-react";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function Card({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("glass-card rounded-xl p-5 transition-all duration-200", className)}>
      {children}
    </section>
  );
}

const iconRegistry = {
  "alert-triangle": AlertTriangle,
  award: Award,
  banknote: Banknote,
  bot: Bot,
  "check-circle-2": CheckCircle2,
  "clipboard-list": ClipboardList,
  clock: Clock,
  gauge: Gauge,
  "hard-hat": HardHat,
  "heart-handshake": HeartHandshake,
  "indian-rupee": IndianRupee,
  landmark: Landmark,
  "shield-check": ShieldCheck,
  star: Star,
  "trending-up": TrendingUp,
  trophy: Trophy
} satisfies Record<string, LucideIcon>;

export type DashboardIconName = keyof typeof iconRegistry;

export function StatCard({
  label,
  value,
  icon,
  tone = "blue",
  detail,
  className
}: {
  label: string;
  value: string | number;
  icon: DashboardIconName;
  tone?: "blue" | "green" | "amber" | "red" | "violet";
  detail?: string;
  className?: string;
}) {
  const Icon = iconRegistry[icon];
  const tones: Record<string, string> = {
    blue: "bg-blue-50 text-blue-700 ring-blue-100",
    green: "bg-emerald-50 text-emerald-700 ring-emerald-100",
    amber: "bg-amber-50 text-amber-700 ring-amber-100",
    red: "bg-red-50 text-red-700 ring-red-100",
    violet: "bg-violet-50 text-violet-700 ring-violet-100"
  };
  const iconBg: Record<string, string> = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-emerald-100 text-emerald-600",
    amber: "bg-amber-100 text-amber-600",
    red: "bg-red-100 text-red-600",
    violet: "bg-violet-100 text-violet-600"
  };
  return (
    <Card className={cn("min-h-[130px] animate-fade-in", className)}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-950">{value}</p>
          {detail && <p className="mt-1.5 text-xs text-slate-500">{detail}</p>}
        </div>
        <span className={cn("grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1", tones[tone])}>
          <Icon size={22} />
        </span>
      </div>
    </Card>
  );
}

export function ButtonLink({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-white/20 hover:-translate-y-0.5 active:translate-y-0",
        className
      )}
    >
      {children}
    </Link>
  );
}

export function PriorityPill({ level }: { level: string }) {
  const config: Record<string, { bg: string; text: string; ring: string; dot: string }> = {
    CRITICAL: { bg: "bg-red-50", text: "text-red-700", ring: "ring-red-200", dot: "bg-red-500" },
    HIGH: { bg: "bg-orange-50", text: "text-orange-700", ring: "ring-orange-200", dot: "bg-orange-500" },
    MEDIUM: { bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-200", dot: "bg-amber-500" },
    LOW: { bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200", dot: "bg-emerald-500" },
  };
  const style = config[level] || config.LOW;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ring-1", style.bg, style.text, style.ring)}>
      <span className={cn("h-1.5 w-1.5 rounded-full", style.dot)} />
      {level}
    </span>
  );
}

export function StatusPill({ status }: { status: string }) {
  const s = status?.replaceAll("_", " ").toLowerCase();
  const config: Record<string, { bg: string; text: string; ring: string }> = {
    open: { bg: "bg-blue-50", text: "text-blue-700", ring: "ring-blue-200" },
    assigned: { bg: "bg-violet-50", text: "text-violet-700", ring: "ring-violet-200" },
    in_progress: { bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-200" },
    completed: { bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200" },
    verified: { bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200" },
    closed: { bg: "bg-slate-50", text: "text-slate-700", ring: "ring-slate-200" },
    rejected: { bg: "bg-red-50", text: "text-red-700", ring: "ring-red-200" },
  };
  const style = config[s] || { bg: "bg-slate-50", text: "text-slate-700", ring: "ring-slate-200" };
  return (
    <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1", style.bg, style.text, style.ring)}>
      {status?.replaceAll("_", " ")}
    </span>
  );
}

export function LogoutButton() {
  const router = useRouter();

  async function logout() {
    await fetch("/api/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <button
      type="button"
      onClick={logout}
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-white/5 px-4 text-sm font-semibold text-slate-300 shadow-sm ring-1 ring-white/10 transition-all duration-200 hover:bg-white/10 hover:text-white hover:ring-white/20 active:scale-[0.98]"
    >
      <LogOut size={16} /> Logout
    </button>
  );
}

export function AppShell({
  role,
  children,
  actions
}: {
  role: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <main className="min-h-screen px-4 py-4 sm:px-6 lg:px-8 animate-fade-in">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 rounded-2xl border border-slate-800/50 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 px-6 py-6 text-white shadow-glass lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg shadow-emerald-500/20">
              <div className="text-lg font-black text-white">UP</div>
            </div>
            <div>
              <div className="flex items-center gap-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-emerald-300/80">UrbanPulse AI</p>
                <span className="h-1 w-1 rounded-full bg-emerald-500/40" />
                <span className="rounded-md bg-white/5 px-2 py-0.5 text-[10px] font-semibold text-slate-400 ring-1 ring-white/10">{role}</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">
                AI Powered Urban Intelligence
              </h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-400">
                Priority queues, civic workflows, field verification and government analytics in one live command center.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {actions}
            <LogoutButton />
          </div>
        </header>
        {children}
      </div>
    </main>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action
}: {
  icon: DashboardIconName;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  const Icon = iconRegistry[icon];
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50/50 p-10 text-center animate-fade-in">
      <div className="mb-4 grid h-16 w-16 place-items-center rounded-2xl bg-slate-100">
        <Icon size={32} className="text-slate-400" />
      </div>
      <h3 className="text-base font-semibold text-slate-700">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton animate-shimmer", className)} />;
}
