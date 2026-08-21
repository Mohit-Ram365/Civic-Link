import { LoginCards } from "@/components/login-cards";

export default function LoginPage() {
  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden px-4 py-10">
      {/* Decorative background elements */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 -top-40 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-emerald-200/20 to-emerald-400/5 blur-3xl" />
        <div className="absolute -right-40 -bottom-40 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-blue-200/20 to-blue-400/5 blur-3xl" />
        <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gradient-to-br from-violet-200/10 to-transparent blur-3xl" />
      </div>

      <div className="relative w-full max-w-5xl animate-fade-in">
        <div className="mb-10 text-center">
          <div className="mb-6 inline-flex items-center gap-3 rounded-2xl bg-gradient-to-br from-emerald-400 to-emerald-600 px-5 py-2.5 shadow-lg shadow-emerald-500/20">
            <div className="text-sm font-black tracking-[0.25em] text-white">URBANPULSE AI</div>
          </div>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
            Civic Command
            <span className="gradient-text"> Center</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-500">
            Transform citizen reports into AI-scored municipal tasks with repair verification and government analytics.
          </p>
          <div className="mt-6 flex items-center justify-center gap-8 text-sm text-slate-400">
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> AI-Powered
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" /> Real-time
            </span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-500" /> Secure
            </span>
          </div>
        </div>
        <LoginCards />
      </div>
    </main>
  );
}