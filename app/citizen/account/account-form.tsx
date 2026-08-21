"use client";

import Link from "next/link";
import { useState, useRef } from "react";
import toast from "react-hot-toast";
import { UserRound, Camera, Shield, Trophy, Mail, Phone, Calendar, CheckCircle2, X, Clock, Star, ArrowLeft, Save, Loader2 } from "lucide-react";
import { Card } from "@/components/ui";

type AccountUser = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  profilePhoto: string | null;
  rewardPoints: number;
  anonymousId: string | null;
  createdAt: string;
};

type RewardEntry = {
  points: number;
  reason: string;
  date: string;
};

export function CitizenAccountForm({
  user,
  recentRewards,
  complaintsCount,
  solvedCount,
}: {
  user: AccountUser;
  recentRewards: RewardEntry[];
  complaintsCount: number;
  solvedCount: number;
}) {
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || "");
  const [profilePhoto, setProfilePhoto] = useState(user.profilePhoto || "");
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const pendingCount = complaintsCount - solvedCount;

  async function saveProfile() {
    setSaving(true);
    try {
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone: phone || null, profilePhoto }),
      });
      const data = await res.json();
      if (res.ok) {
        toast.success("Profile updated successfully");
      } else {
        toast.error(data.error || "Failed to update profile");
      }
    } catch {
      toast.error("Network error");
    } finally {
      setSaving(false);
    }
  }

  function handlePhoto(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please choose an image file");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = String(reader.result ?? "");
      setProfilePhoto(base64);
    };
    reader.readAsDataURL(file);
  }

  const joinDate = new Date(user.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // Achievement badges
  const badgeFirstReport = complaintsCount >= 1 ? "First Report" : null;
  const badgeFiveReports = complaintsCount >= 5 ? "Active Citizen" : null;
  const badgeFirstSolved = solvedCount >= 1 ? "First Resolved" : null;
  const badgeFiveSolved = solvedCount >= 5 ? "Community Champion" : null;
  const badgeHundredPoints = user.rewardPoints >= 100 ? "Century Club" : null;
  const badges = [badgeFirstReport, badgeFiveReports, badgeFirstSolved, badgeFiveSolved, badgeHundredPoints].filter(Boolean);

  return (
    <div className="grid gap-6 animate-fade-in">
      {/* Privacy Reminder Banner */}
      <div className="rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-white p-4">
        <div className="flex items-start gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700">
            <Shield size={20} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-blue-900">🔒 Your Data Stays Private</h3>
            <p className="mt-1 text-xs leading-5 text-blue-800">
              Your personal information is <strong>never visible</strong> to municipality officials, workers, or government authorities. Reports are identified only by your anonymous ID: <strong>{user.anonymousId || "Not assigned"}</strong>.
            </p>
          </div>
        </div>
      </div>

      {/* Profile Card */}
      <Card>
        <h2 className="text-lg font-bold text-slate-950 mb-5">Profile Information</h2>
        <div className="grid gap-6 sm:grid-cols-[auto_1fr]">
          {/* Profile Photo */}
          <div className="flex flex-col items-center gap-3">
            <div className="relative">
              {profilePhoto ? (
                <div className="relative h-32 w-32 overflow-hidden rounded-2xl border-4 border-emerald-100 shadow-md">
                  <img src={profilePhoto} alt="Profile" className="h-full w-full object-cover" />
                  <button
                    onClick={() => setProfilePhoto("")}
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-white/80 text-slate-600 hover:bg-white shadow-sm transition"
                    aria-label="Remove photo"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <div className="grid h-32 w-32 place-items-center rounded-2xl bg-gradient-to-br from-emerald-50 to-emerald-100 border-4 border-emerald-100">
                  <UserRound size={48} className="text-emerald-400" />
                </div>
              )}
              <button
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-emerald-600 text-white shadow-lg transition-all duration-200 hover:bg-emerald-700 hover:scale-105 active:scale-95"
                aria-label="Change photo"
              >
                <Camera size={16} />
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handlePhoto(e.target.files?.[0])}
            />
            <p className="text-xs text-slate-500 text-center max-w-[140px] leading-relaxed">
              Your photo is private. Only you can see it.
            </p>
          </div>

          {/* Profile Fields */}
          <div className="grid gap-4">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-slate-700">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  <Mail size={14} className="inline mr-1.5" /> Email
                </label>
                <input
                  type="email"
                  value={user.email}
                  disabled
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500 cursor-not-allowed"
                />
                <p className="mt-1 text-[11px] text-slate-400">Email cannot be changed</p>
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  <Phone size={14} className="inline mr-1.5" /> Phone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Not set"
                  className="min-h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition-all duration-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-100"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-gradient-to-br from-blue-50 to-blue-50/50 p-3.5">
                <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider">Anonymous ID</p>
                <p className="mt-1 text-lg font-bold text-blue-900 font-mono">{user.anonymousId || "Not assigned"}</p>
              </div>
              <div className="rounded-xl bg-gradient-to-br from-emerald-50 to-emerald-50/50 p-3.5">
                <p className="text-xs text-emerald-600 font-semibold uppercase tracking-wider">Member Since</p>
                <p className="mt-1 text-sm font-bold text-emerald-900">{joinDate}</p>
              </div>
            </div>

            <button
              onClick={saveProfile}
              disabled={saving}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 px-4 font-bold text-white shadow-lg shadow-emerald-500/20 transition-all duration-200 hover:from-emerald-700 hover:to-emerald-600 disabled:opacity-60 active:scale-[0.98]"
            >
              {saving ? (
                <><Loader2 size={18} className="animate-spin" /> Saving...</>
              ) : (
                <><Save size={18} /> Save Changes</>
              )}
            </button>
          </div>
        </div>
      </Card>

      {/* Stats Summary */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl bg-gradient-to-br from-amber-50 to-amber-100/50 p-4 text-center transition-all hover:shadow-sm">
          <Trophy size={24} className="mx-auto text-amber-500" />
          <p className="mt-2 text-2xl font-bold text-amber-900">{user.rewardPoints}</p>
          <p className="text-xs font-semibold text-amber-700">Reward Points</p>
        </div>
        <div className="rounded-xl bg-gradient-to-br from-green-50 to-green-100/50 p-4 text-center transition-all hover:shadow-sm">
          <CheckCircle2 size={24} className="mx-auto text-green-500" />
          <p className="mt-2 text-2xl font-bold text-green-900">{solvedCount}</p>
          <p className="text-xs font-semibold text-green-700">Resolved</p>
        </div>
        <div className="rounded-xl bg-gradient-to-br from-orange-50 to-orange-100/50 p-4 text-center transition-all hover:shadow-sm">
          <Clock size={24} className="mx-auto text-orange-500" />
          <p className="mt-2 text-2xl font-bold text-orange-900">{pendingCount}</p>
          <p className="text-xs font-semibold text-orange-700">Pending</p>
        </div>
      </div>

      {/* Achievement Badges */}
      <Card>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-violet-100 text-violet-600">
            <Star size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950">Achievement Badges</h2>
            <p className="text-xs text-slate-500">Badges earned for your contributions</p>
          </div>
        </div>
        {badges.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {badges.map((badge) => (
              <div
                key={badge}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-50 to-purple-50 px-4 py-2.5 border border-violet-100 transition-all hover:from-violet-100 hover:to-purple-100"
              >
                <Star size={16} className="text-violet-500" />
                <span className="text-sm font-bold text-violet-900">{badge}</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-slate-500 py-4 text-center">No achievements yet. Start reporting issues to earn badges!</p>
        )}
      </Card>

      {/* Recent Rewards */}
      <Card>
        <div className="flex items-center gap-2.5 mb-5">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-amber-100 text-amber-600">
            <Trophy size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-950">Recent Reward History</h2>
            <p className="text-xs text-slate-500">Points earned from resolved complaints</p>
          </div>
        </div>
        {recentRewards.length > 0 ? (
          <div className="grid gap-2.5">
            {recentRewards.map((reward, i) => (
              <div key={i} className="flex items-center justify-between rounded-xl bg-gradient-to-r from-amber-50 to-amber-50/50 p-3.5 transition-all hover:from-amber-100 hover:to-amber-100/50">
                <div className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-amber-100 text-sm font-bold text-amber-700">+{reward.points}</span>
                  <div>
                    <p className="text-sm font-semibold text-amber-900">{reward.reason}</p>
                    <p className="text-xs text-amber-600">{new Date(reward.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-amber-700">{reward.points} pts</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-6 text-center">
            <Trophy size={32} className="mx-auto mb-2 text-slate-300" />
            <p className="text-sm text-slate-500">No rewards yet. Submit reports and get them resolved to earn points!</p>
          </div>
        )}
      </Card>
    </div>
  );
}
