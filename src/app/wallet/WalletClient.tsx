"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Store,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import PoinkuLogo from "@/components/PoinkuLogo";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import CustomerVouchersSection, {
  type RedeemedVoucherTransaction,
} from "@/components/CustomerVouchersSection";

const CUSTOMER_TOKEN_KEY = "poinku_customer_token";

interface CustomerWalletRow {
  id: string;
  totalPoints: number;
  lifetimePoints: number;
  merchant: {
    id: string;
    name: string;
    slug: string;
    primaryColor: string;
  };
}

interface CustomerOverview {
  account: {
    id: string;
    email: string | null;
    name: string | null;
  };
  phoneLinks: Array<{ id: string; phone: string }>;
  summary: {
    totalActivePoints: number;
    merchantsCount: number;
  };
  wallets: CustomerWalletRow[];
  transactions?: RedeemedVoucherTransaction[];
}

export default function WalletClient() {
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [overview, setOverview] = useState<CustomerOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [channel, setChannel] = useState<"WHATSAPP" | "EMAIL">("WHATSAPP");
  const [target, setTarget] = useState("");
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(CUSTOMER_TOKEN_KEY);
    if (!saved) {
      setLoading(false);
      return;
    }
    void loadOverview(saved);
  }, []);

  async function loadOverview(token: string) {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/customer/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
        setSessionToken(null);
        setOverview(null);
        return;
      }
      const data = await res.json();
      setSessionToken(token);
      setOverview(data.overview ?? null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setLoading(false);
    }
  }

  async function handleRequestOtp(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSimulatedCode(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/customer/auth/request-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, target: target.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to send verification code.");
        return;
      }
      setOtpSent(true);
      if (data.simulatedCode) setSimulatedCode(String(data.simulatedCode));
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/customer/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ channel, target: target.trim(), code: code.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid verification code.");
        return;
      }
      if (data.token) {
        window.localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token);
        setSessionToken(data.token);
      }
      setOverview(data.overview ?? null);
      setCode("");
      setSimulatedCode(null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleCredential(idToken: string) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/customer/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Google sign-in failed.");
        return;
      }
      if (data.token) {
        window.localStorage.setItem(CUSTOMER_TOKEN_KEY, data.token);
        setSessionToken(data.token);
      }
      setOverview(data.overview ?? null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSubmitting(false);
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    setSessionToken(null);
    setOverview(null);
    setOtpSent(false);
    setCode("");
    setSimulatedCode(null);
    setError(null);
  }

  const identityLabel =
    overview?.account.email || overview?.phoneLinks[0]?.phone || "Member";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center">
            <PoinkuLogo size="sm" suffix="wallet" />
          </Link>
          {overview && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => sessionToken && loadOverview(sessionToken)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Refresh
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Sign Out
              </button>
            </div>
          )}
        </div>

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading your wallet...
          </div>
        ) : !overview ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 text-indigo-600">
              <ShieldCheck className="h-5 w-5" />
              <h1 className="text-lg font-black text-slate-900">
                Sign in to your Poinku Wallet
              </h1>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              View all your stamps and Poin across every store.
            </p>

            <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setChannel("WHATSAPP");
                  setOtpSent(false);
                  setSimulatedCode(null);
                  setError(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                  channel === "WHATSAPP"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                WhatsApp
              </button>
              <button
                type="button"
                onClick={() => {
                  setChannel("EMAIL");
                  setOtpSent(false);
                  setSimulatedCode(null);
                  setError(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold ${
                  channel === "EMAIL"
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-600"
                }`}
              >
                <Mail className="h-3.5 w-3.5" />
                Email
              </button>
            </div>

            {!otpSent ? (
              <form onSubmit={handleRequestOtp} className="mt-4 space-y-4">
                <input
                  type={channel === "WHATSAPP" ? "tel" : "email"}
                  required
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  placeholder={
                    channel === "WHATSAPP" ? "081234567890" : "you@example.com"
                  }
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitting ? "Sending OTP..." : "Send OTP Code"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyOtp} className="mt-4 space-y-4">
                {simulatedCode && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
                    Dev test OTP code:{" "}
                    <span className="font-mono font-bold">{simulatedCode}</span>
                  </div>
                )}
                <input
                  type="text"
                  required
                  inputMode="numeric"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="Enter 6-digit code"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tracking-widest outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {submitting ? "Verifying..." : "Verify & Open Wallet"}
                </button>
              </form>
            )}

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-xs font-medium text-slate-400">or</span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <GoogleSignInButton
              mode="login"
              onCredential={handleGoogleCredential}
              onError={(msg) => setError(msg)}
            />
          </div>
        ) : (
          <div className="space-y-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                Total Active Balance
              </p>
              <p className="mt-1 text-3xl font-black text-[#1E1B4B]">
                {overview.summary.totalActivePoints}{" "}
                <span className="text-base font-semibold text-slate-500">
                  pts
                </span>
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {overview.summary.merchantsCount} store(s) • Signed in as{" "}
                <span className="font-semibold">{identityLabel}</span>
              </p>
            </div>

            <CustomerVouchersSection
              transactions={overview.transactions ?? []}
              showMerchant
              title="My Vouchers"
            />

            {overview.wallets.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
                <Store className="mx-auto h-10 w-10 text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No rewards yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Scan a store&apos;s Poinku QR code to start earning stamps or
                  Poin.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {overview.wallets.map((w) => (
                  <Link
                    key={w.id}
                    href={`/store/${w.merchant.slug}`}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-300"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-xs font-black text-white"
                        style={{
                          backgroundColor: w.merchant.primaryColor || "#4F46E5",
                        }}
                      >
                        {w.merchant.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-900">
                          {w.merchant.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          Lifetime: {w.lifetimePoints} pts
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <span className="text-sm font-black text-indigo-600">
                        {w.totalPoints} pts
                      </span>
                      <ArrowRight className="h-4 w-4 text-slate-400" />
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
