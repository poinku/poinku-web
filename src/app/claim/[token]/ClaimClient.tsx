"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Mail, Smartphone, Sparkles } from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import PoinkuLogo from "@/components/PoinkuLogo";

interface ClaimInfo {
  token: string;
  points: number;
  billReference: string | null;
  status: string;
  expiresAt: string;
  merchant: {
    name: string;
    slug: string;
    primaryColor: string;
  };
  pointSystem: {
    name: string;
    pointValidityDays: number;
  };
}

export default function ClaimClient({ token }: { token: string }) {
  const [info, setInfo] = useState<ClaimInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mode, setMode] = useState<"phone" | "email">("phone");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [claimedBalance, setClaimedBalance] = useState<number | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`${API_BASE_URL}/api/claim/${token}`);
        const data = await res.json();
        if (!res.ok) {
          setError(data.error || "Invalid or expired QR code.");
          return;
        }
        setInfo(data);
      } catch {
        setError("Could not reach Poinku API.");
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, [token]);

  async function handleClaim(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const payload = mode === "phone" ? { phone } : { email };
      const res = await fetch(`${API_BASE_URL}/api/claim/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to claim points.");
        return;
      }
      setClaimedBalance(data.newTotalBalance);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
      <Link href="/" className="mb-6 flex items-center">
        <PoinkuLogo size="lg" />
      </Link>

      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        {loading ? (
          <p className="text-center text-sm text-slate-500">Loading voucher...</p>
        ) : claimedBalance !== null && info ? (
          <div className="text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
            <h1 className="mt-4 text-2xl font-black text-slate-900">
              +{info.points} Points Added!
            </h1>
            <p className="mt-2 text-sm text-slate-600">
              Your balance at <strong>{info.merchant.name}</strong> is now{" "}
              <strong>{claimedBalance} points</strong>.
            </p>
            <Link
              href={`/store/${info.merchant.slug}`}
              className="mt-6 inline-flex w-full items-center justify-center rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Check My Points at {info.merchant.name}
            </Link>
          </div>
        ) : error && !info ? (
          <div className="text-center">
            <p className="text-sm font-semibold text-red-600">{error}</p>
          </div>
        ) : info && info.status !== "PENDING" ? (
          <div className="text-center">
            <p className="text-lg font-bold text-slate-900">
              This voucher is {info.status.toLowerCase()}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              Ask the cashier to generate a new Poinku QR code.
            </p>
          </div>
        ) : info ? (
          <>
            <div className="text-center">
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white"
                style={{ backgroundColor: info.merchant.primaryColor || "#4F46E5" }}
              >
                <Sparkles className="h-6 w-6" />
              </div>
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                {info.merchant.name}
              </p>
              <h1 className="mt-1 text-2xl font-black text-slate-900">
                Claim +{info.points} Points
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {info.pointSystem.name}
              </p>
            </div>

            {error && (
              <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setMode("phone")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                  mode === "phone"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile Number
              </button>
              <button
                type="button"
                onClick={() => setMode("email")}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                  mode === "email"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                Email
              </button>
            </div>

            <form onSubmit={handleClaim} className="mt-4 space-y-4">
              {mode === "phone" ? (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    WhatsApp / Mobile Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="081234567890"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              ) : (
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
              >
                {submitting ? "Adding Points..." : "Add Points to My Account"}
              </button>
            </form>
          </>
        ) : null}
      </div>
    </div>
  );
}
