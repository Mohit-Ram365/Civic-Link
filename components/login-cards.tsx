"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Building2, HardHat, Landmark, LucideIcon, UserRound, Eye, EyeOff, ChevronDown, Shield, UserPlus, LogIn, X, Loader2 } from "lucide-react";
import { Card } from "@/components/ui";

type LoginRole = {
  label: string;
  role: "CITIZEN" | "MUNICIPALITY" | "WORKER" | "GOVERNMENT";
  href: string;
  icon: LucideIcon;
  email: string;
  gradient: string;
  iconBg: string;
  accent: string;
};

const roles: LoginRole[] = [
  { label: "Citizen", role: "CITIZEN", href: "/citizen", icon: UserRound, email: "Sign in to your account", gradient: "from-emerald-500 to-emerald-600", iconBg: "bg-emerald-100 text-emerald-600", accent: "emerald" },
  { label: "Municipality", role: "MUNICIPALITY", href: "/municipality", icon: Building2, email: "Select your municipality", gradient: "from-blue-500 to-blue-600", iconBg: "bg-blue-100 text-blue-600", accent: "blue" },
  { label: "Worker", role: "WORKER", href: "/worker", icon: HardHat, email: "Sign in as a Worker", gradient: "from-orange-500 to-orange-600", iconBg: "bg-orange-100 text-orange-600", accent: "orange" },
  { label: "Government", role: "GOVERNMENT", href: "/government", icon: Landmark, email: "", gradient: "from-violet-500 to-violet-600", iconBg: "bg-violet-100 text-violet-600", accent: "violet" }
];

type Municipality = {
  id: string;
  name: string;
};

function Modal({ open, onClose, children }: { open: boolean; onClose: () => void; children: React.ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="relative w-full max-w-md animate-scale-in rounded-2xl bg-white p-6 shadow-modal" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700">
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

function InputField({ label, required, ...props }: { label: string; required?: boolean } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <input
        {...props}
        className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
      />
    </div>
  );
}

export function LoginCards() {
  const router = useRouter();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);
  const [showWorkerLogin, setShowWorkerLogin] = useState(false);
  const [showWorkerRegister, setShowWorkerRegister] = useState(false);
  const [showMunicipalityLogin, setShowMunicipalityLogin] = useState(false);
  const [showCitizenLogin, setShowCitizenLogin] = useState(false);
  const [showCitizenRegister, setShowCitizenRegister] = useState(false);
  const [workerEmail, setWorkerEmail] = useState("");
  const [workerPassword, setWorkerPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [workerRegForm, setWorkerRegForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [municipalities, setMunicipalities] = useState<Municipality[]>([]);
  const [selectedMunicipalityId, setSelectedMunicipalityId] = useState("");
  const [municipalityDropdownOpen, setMunicipalityDropdownOpen] = useState(false);

  // Citizen Login Form
  const [citizenEmail, setCitizenEmail] = useState("");
  const [citizenPassword, setCitizenPassword] = useState("");

  // Citizen Registration Form
  const [regForm, setRegForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  // Demo credentials are served from /api/demo-credentials (read from .env at
  // runtime) so that no secret is ever hardcoded in client source.
  const [demo, setDemo] = useState<{
    emailDomain?: string | null;
    government?: { email?: string | null; password?: string | null };
    municipalityPassword?: string | null;
    workerPassword?: string | null;
  } | null>(null);

  useEffect(() => {
    fetch("/api/demo-credentials")
      .then((r) => r.json())
      .then((d) =>
        setDemo({
          emailDomain: d.emailDomain,
          government: { email: d.government?.email, password: d.government?.password },
          municipalityPassword: d.municipalityPassword,
          workerPassword: d.workerPassword,
        })
      )
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/municipalities")
      .then((r) => r.json())
      .then((d) => setMunicipalities(d.municipalities || []))
      .catch(() => {});
  }, []);

  async function login(role: LoginRole) {
    if (role.role === "WORKER") {
      setShowWorkerLogin(true);
      return;
    }
    if (role.role === "MUNICIPALITY") {
      setShowMunicipalityLogin(true);
      return;
    }
    if (role.role === "CITIZEN") {
      setShowCitizenLogin(true);
      return;
    }

    setLoadingRole(role.role);
    if (!demo?.government?.email || !demo?.government?.password) {
      setLoadingRole(null);
      toast.error("Demo credentials are not configured. Set the DEMO_* variables in .env");
      return;
    }
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: demo.government.email, password: demo.government.password, role: role.role })
    });

    setLoadingRole(null);
    if (!response.ok) {
      toast.error("Login failed. Seed the database and try again.");
      return;
    }

    toast.success(`Logged in as ${role.label}`);
    router.push(role.href);
    router.refresh();
  }

  async function citizenLogin() {
    if (!citizenEmail || !citizenPassword) {
      toast.error("Please enter your email and password");
      return;
    }

    setLoadingRole("CITIZEN");
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: citizenEmail, password: citizenPassword, role: "CITIZEN" })
    });

    setLoadingRole(null);
    if (!response.ok) {
      toast.error("Invalid email or password");
      return;
    }

    toast.success("Logged in as Citizen");
    setShowCitizenLogin(false);
    router.push("/citizen");
    router.refresh();
  }

  async function citizenRegister() {
    if (!regForm.name || !regForm.email || !regForm.password) {
      toast.error("Name, email, and password are required");
      return;
    }
    if (regForm.password !== regForm.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (regForm.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoadingRole("CITIZEN");
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: regForm.name,
          email: regForm.email,
          phone: regForm.phone || undefined,
          password: regForm.password,
        })
      });

      const data = await response.json();
      setLoadingRole(null);

      if (!response.ok) {
        toast.error(data.error || "Registration failed");
        return;
      }

      toast.success("Account created! Your anonymous ID: " + data.user.anonymousId);

      // Auto-login after registration
      const loginRes = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: regForm.email, password: regForm.password, role: "CITIZEN" })
      });

      if (loginRes.ok) {
        setShowCitizenRegister(false);
        setShowCitizenLogin(false);
        router.push("/citizen");
        router.refresh();
      }
    } catch {
      setLoadingRole(null);
      toast.error("Registration failed. Check your connection.");
    }
  }

  async function municipalityLogin() {
    if (!selectedMunicipalityId) {
      toast.error("Please select a municipality");
      return;
    }

    const municipality = municipalities.find((m) => m.id === selectedMunicipalityId);
    if (!municipality) {
      toast.error("Invalid municipality selection");
      return;
    }

    const domain = demo?.emailDomain;
    const demoPassword = demo?.municipalityPassword;
    if (!domain || !demoPassword) {
      toast.error("Demo credentials are not configured. Set the DEMO_* variables in .env");
      return;
    }

    const email = `${municipality.name.toLowerCase().replace(/\s+municipality/i, "").replace(/\s+/g, "")}@${domain}`;

    setLoadingRole("MUNICIPALITY");
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: demoPassword, role: "MUNICIPALITY" })
    });

    setLoadingRole(null);
    if (!response.ok) {
      toast.error("Login failed. Check that municipalities are seeded.");
      return;
    }

    toast.success(`Logged in to ${municipality.name}`);
    setShowMunicipalityLogin(false);
    router.push("/municipality");
    router.refresh();
  }

  async function workerLogin(email?: string) {
    const loginEmail = email || workerEmail;
    const password = workerPassword || demo?.workerPassword || "";

    if (!loginEmail) {
      toast.error("Please select or enter a worker email");
      return;
    }

    setLoadingRole("WORKER");
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: loginEmail, password, role: "WORKER" })
    });

    setLoadingRole(null);
    if (!response.ok) {
      toast.error("Login failed. Check email/password.");
      return;
    }

    toast.success("Logged in as Worker");
    router.push("/worker");
    router.refresh();
  }

  async function workerRegister() {
    if (!workerRegForm.name || !workerRegForm.email || !workerRegForm.password) {
      toast.error("Name, email, and password are required");
      return;
    }
    if (workerRegForm.password !== workerRegForm.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (workerRegForm.password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    setLoadingRole("WORKER");
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: workerRegForm.name,
          email: workerRegForm.email,
          password: workerRegForm.password,
          role: "WORKER",
        })
      });

      const data = await response.json();
      setLoadingRole(null);

      if (!response.ok) {
        toast.error(data.error || "Registration failed");
        return;
      }

      toast.success("Worker account created!");

      // Auto-login after registration
      const loginRes = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: workerRegForm.email, password: workerRegForm.password, role: "WORKER" })
      });

      if (loginRes.ok) {
        setShowWorkerRegister(false);
        setShowWorkerLogin(false);
        router.push("/worker");
        router.refresh();
      }
    } catch {
      setLoadingRole(null);
      toast.error("Registration failed. Check your connection.");
    }
  }

  // Privacy Notice Card Component
  const PrivacyNotice = () => (
    <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4">
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700">
          <Shield size={18} />
        </span>
        <div>
          <h3 className="text-sm font-bold text-blue-900">🔒 Your Privacy Matters</h3>
          <p className="mt-1 text-xs leading-5 text-blue-800">
            Your personal information is kept private and secure. Your name, phone number, email, and profile details are never visible to municipality officials, workers, or government authorities while handling your reports.
          </p>
          <p className="mt-1 text-xs leading-5 text-blue-800">
            Reports are identified only by an anonymous ID, allowing you to earn reward points without revealing your identity.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="grid gap-5 md:grid-cols-4">
        {roles.map((role, i) => (
          <button
            key={role.role}
            type="button"
            onClick={() => login(role)}
            className="group text-left animate-fade-in"
            style={{ animationDelay: `${i * 0.1}s` }}
          >
            <Card className="relative h-full overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-card-hover">
              {/* Gradient top bar */}
              <div className={cn("absolute inset-x-0 top-0 h-1 bg-gradient-to-r", role.gradient)} />
              
              <span className={cn("grid h-12 w-12 place-items-center rounded-xl", role.iconBg)}>
                <role.icon size={24} />
              </span>
              <h2 className="mt-5 text-xl font-bold text-slate-950">{role.label}</h2>
              <p className="mt-1.5 text-sm text-slate-500">{role.role === "GOVERNMENT" ? demo?.government?.email ?? "" : role.email}</p>
              <div className="mt-5 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em]">
                {loadingRole === role.role ? (
                  <span className="flex items-center gap-2 text-slate-400">
                    <Loader2 size={14} className="animate-spin" /> Signing in...
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-slate-400 transition-colors group-hover:text-slate-700">
                    <LogIn size={14} /> Login
                  </span>
                )}
              </div>
            </Card>
          </button>
        ))}
      </div>

      {/* Citizen Login Modal */}
      <Modal open={showCitizenLogin} onClose={() => setShowCitizenLogin(false)}>
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
            <UserRound size={24} />
          </span>
          <div>
            <h2 className="text-xl font-bold text-slate-950">Citizen Login</h2>
            <p className="text-sm text-slate-500">Sign in to your account</p>
          </div>
        </div>

        <div className="mt-5">
          <PrivacyNotice />
        </div>

        <div className="mt-5 grid gap-4">
          <InputField
            label="Email"
            type="email"
            value={citizenEmail}
            onChange={(e) => setCitizenEmail(e.target.value)}
            placeholder="Enter your email"
          />
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-slate-700">Password</label>
            <input
              type="password"
              value={citizenPassword}
              onChange={(e) => setCitizenPassword(e.target.value)}
              placeholder="Enter your password"
              className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
            />
          </div>
          <button
            onClick={citizenLogin}
            disabled={loadingRole === "CITIZEN"}
            className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 hover:shadow-emerald-500/30 disabled:opacity-60 active:scale-[0.98]"
          >
            {loadingRole === "CITIZEN" ? (
              <><Loader2 size={18} className="animate-spin" /> Signing in...</>
            ) : (
              <><LogIn size={18} /> Sign In</>
            )}
          </button>
        </div>

        <div className="mt-5 text-center">
          <button
            onClick={() => { setShowCitizenLogin(false); setShowCitizenRegister(true); }}
            className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
          >
            <UserPlus size={16} className="inline mr-1.5" />
            Don't have an account? Register here
          </button>
        </div>
      </Modal>

      {/* Citizen Registration Modal */}
      <Modal open={showCitizenRegister} onClose={() => setShowCitizenRegister(false)}>
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-emerald-100 text-emerald-600">
            <UserPlus size={24} />
          </span>
          <div>
            <h2 className="text-xl font-bold text-slate-950">Create Citizen Account</h2>
            <p className="text-sm text-slate-500">Join UrbanPulse AI — report issues anonymously and earn rewards</p>
          </div>
        </div>

        <div className="mt-5">
          <PrivacyNotice />
        </div>

        <div className="mt-5 grid gap-4">
          <InputField label="Full Name" required type="text" value={regForm.name} onChange={(e) => setRegForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" />
          <InputField label="Email" required type="email" value={regForm.email} onChange={(e) => setRegForm(f => ({ ...f, email: e.target.value }))} placeholder="Your email address" />
          <InputField label="Phone Number" type="tel" value={regForm.phone} onChange={(e) => setRegForm(f => ({ ...f, phone: e.target.value }))} placeholder="Your phone number (optional)" />
          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label="Password" required type="password" value={regForm.password} onChange={(e) => setRegForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 6 characters" />
            <InputField label="Confirm Password" required type="password" value={regForm.confirmPassword} onChange={(e) => setRegForm(f => ({ ...f, confirmPassword: e.target.value }))} placeholder="Repeat password" />
          </div>
          <button
            onClick={citizenRegister}
            disabled={loadingRole === "CITIZEN"}
            className="mt-2 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 disabled:opacity-60 active:scale-[0.98]"
          >
            {loadingRole === "CITIZEN" ? (
              <><Loader2 size={18} className="animate-spin" /> Creating Account...</>
            ) : (
              <><UserPlus size={18} /> Create Account</>
            )}
          </button>
        </div>

        <div className="mt-5 text-center">
          <button
            onClick={() => { setShowCitizenRegister(false); setShowCitizenLogin(true); }}
            className="text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
          >
            Already have an account? Sign in
          </button>
        </div>
      </Modal>

      {/* Municipality Login Modal */}
      <Modal open={showMunicipalityLogin} onClose={() => setShowMunicipalityLogin(false)}>
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-100 text-blue-600">
            <Building2 size={24} />
          </span>
          <div>
            <h2 className="text-xl font-bold text-slate-950">Municipality Login</h2>
            <p className="text-sm text-slate-500">Select your municipality to sign in</p>
          </div>
        </div>

        <div className="mt-5 relative">
          <label className="mb-2 block text-sm font-semibold text-slate-700">Select Municipality</label>
          <button
            type="button"
            onClick={() => setMunicipalityDropdownOpen(!municipalityDropdownOpen)}
            className="flex w-full items-center justify-between min-h-12 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none transition-all duration-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
          >
            <span className={selectedMunicipalityId ? "" : "text-slate-400"}>
              {selectedMunicipalityId ? municipalities.find(m => m.id === selectedMunicipalityId)?.name : "Choose a municipality..."}
            </span>
            <ChevronDown size={18} className={`text-slate-400 transition-transform duration-200 ${municipalityDropdownOpen ? "rotate-180" : ""}`} />
          </button>
          {municipalityDropdownOpen && (
            <div className="absolute z-10 mt-1 w-full rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden animate-slide-down">
              {municipalities.map((mun) => (
                <button
                  key={mun.id}
                  type="button"
                  onClick={() => { setSelectedMunicipalityId(mun.id); setMunicipalityDropdownOpen(false); }}
                  className={`w-full px-4 py-3 text-left text-sm font-semibold transition hover:bg-blue-50 ${selectedMunicipalityId === mun.id ? "bg-blue-50 text-blue-700" : "text-slate-900"}`}
                >
                  <div className="flex items-center justify-between">
                    <span>{mun.name}</span>
                    {selectedMunicipalityId === mun.id && <span className="text-blue-600 text-xs">✔</span>}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {mun.name.toLowerCase().replace(/\s+municipality/i, "").replace(/\s+/g, "")}@{demo?.emailDomain ?? "…"}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={municipalityLogin}
          disabled={loadingRole === "MUNICIPALITY" || !selectedMunicipalityId}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-blue-500 px-4 font-bold text-white shadow-lg shadow-blue-500/20 transition-all duration-200 hover:from-blue-700 hover:to-blue-600 disabled:opacity-60 active:scale-[0.98]"
        >
          {loadingRole === "MUNICIPALITY" ? (
            <><Loader2 size={18} className="animate-spin" /> Signing in...</>
          ) : (
            <><Building2 size={18} /> Sign In</>
          )}
        </button>

        <p className="mt-4 text-center text-xs text-slate-400">
          Password: <span className="font-mono font-bold text-slate-600">{demo?.municipalityPassword ?? "…"}</span>
        </p>
      </Modal>

      {/* Worker Login Modal */}
      <Modal open={showWorkerLogin} onClose={() => setShowWorkerLogin(false)}>
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-orange-100 text-orange-600">
            <HardHat size={24} />
          </span>
          <div>
            <h2 className="text-xl font-bold text-slate-950">Worker Login</h2>
            <p className="text-sm text-slate-500">Sign in with your worker credentials</p>
          </div>
        </div>

        {!showWorkerRegister ? (
          <>
            <div className="mt-5 grid gap-4">
              <InputField label="Email" type="email" value={workerEmail} onChange={(e) => setWorkerEmail(e.target.value)} placeholder="Enter worker email" />
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={workerPassword}
                    onChange={(e) => setWorkerPassword(e.target.value)}
                    placeholder="Enter password"
                    className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 pr-10 text-sm text-slate-900 outline-none transition-all duration-200 placeholder:text-slate-400 focus:border-orange-500 focus:ring-4 focus:ring-orange-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>
              <button
                onClick={() => workerLogin()}
                disabled={loadingRole === "WORKER"}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 px-4 font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-200 hover:from-orange-700 hover:to-orange-600 disabled:opacity-60 active:scale-[0.98]"
              >
                {loadingRole === "WORKER" ? (
                  <><Loader2 size={18} className="animate-spin" /> Signing in...</>
                ) : (
                  <><HardHat size={18} /> Sign In as Worker</>
                )}
              </button>
            </div>

            <p className="mt-4 text-center text-xs text-slate-400">
              Default password: <span className="font-mono font-bold text-slate-600">{demo?.workerPassword ?? "…"}</span>
            </p>

            <div className="mt-4 text-center">
              <button
                onClick={() => setShowWorkerRegister(true)}
                className="text-sm font-semibold text-orange-700 transition hover:text-orange-800"
              >
                <UserPlus size={16} className="inline mr-1.5" />
                Don't have an account? Register here
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="mt-5 grid gap-4">
              <InputField label="Full Name" required type="text" value={workerRegForm.name} onChange={(e) => setWorkerRegForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" />
              <InputField label="Email" required type="email" value={workerRegForm.email} onChange={(e) => setWorkerRegForm(f => ({ ...f, email: e.target.value }))} placeholder="Your email address" />
              <div className="grid gap-4 sm:grid-cols-2">
                <InputField label="Password" required type="password" value={workerRegForm.password} onChange={(e) => setWorkerRegForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 6 characters" />
                <InputField label="Confirm Password" required type="password" value={workerRegForm.confirmPassword} onChange={(e) => setWorkerRegForm(f => ({ ...f, confirmPassword: e.target.value }))} placeholder="Repeat password" />
              </div>
              <button
                onClick={workerRegister}
                disabled={loadingRole === "WORKER"}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-600 to-orange-500 px-4 font-bold text-white shadow-lg shadow-orange-500/20 transition-all duration-200 hover:from-orange-700 hover:to-orange-600 disabled:opacity-60 active:scale-[0.98]"
              >
                {loadingRole === "WORKER" ? (
                  <><Loader2 size={18} className="animate-spin" /> Creating Account...</>
                ) : (
                  <><UserPlus size={18} /> Create Account</>
                )}
              </button>
            </div>

            <div className="mt-5 text-center">
              <button
                onClick={() => setShowWorkerRegister(false)}
                className="text-sm font-semibold text-orange-700 transition hover:text-orange-800"
              >
                Already have an account? Sign in
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}