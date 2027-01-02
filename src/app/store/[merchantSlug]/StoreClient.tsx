"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Gift,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/api";
import PoinkuLogo from "@/components/PoinkuLogo";
import GoogleSignInButton from "@/components/GoogleSignInButton";
import CustomerVouchersSection, {
  formatVoucherExpiry,
  type RedeemedVoucherTransaction,
} from "@/components/CustomerVouchersSection";

const CUSTOMER_TOKEN_KEY = "poinku_customer_token";

interface RewardItem {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  pointsCost: number;
}

interface PromotionItem {
  id: string;
  title: string;
  description: string | null;
  bannerUrl: string | null;
}

interface MerchantInfo {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  bannerUrl?: string | null;
  primaryColor: string;
  promotions?: PromotionItem[];
  rewards: RewardItem[];
}

interface WalletBatch {
  id: string;
  pointsRemaining: number;
  expiresAt: string | null;
  createdAt: string;
}

interface CustomerWalletRow {
  id: string;
  customerPhone: string;
  customerEmail: string | null;
  totalPoints: number;
  lifetimePoints: number;
  merchant: {
    id: string;
    name: string;
    slug: string;
    primaryColor: string;
  };
  activeBatches: WalletBatch[];
}

interface CustomerOverview {
  account: {
    id: string;
    email: string | null;
    name: string | null;
  };
  phoneLinks: Array<{ id: string; phone: string }>;
  wallets: CustomerWalletRow[];
  transactions?: RedeemedVoucherTransaction[];
}

export default function StoreClient({
  merchantSlug,
}: {
  merchantSlug: string;
}) {
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null);
  const [loadingMerchant, setLoadingMerchant] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Customer OTP auth state
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [overview, setOverview] = useState<CustomerOverview | null>(null);
  const [channel, setChannel] = useState<"WHATSAPP" | "EMAIL">("WHATSAPP");
  const [target, setTarget] = useState("");
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Redemption feedback
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [redeemSuccess, setRedeemSuccess] = useState<string | null>(null);

  useEffect(() => {
    async function loadMerchant() {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/wallet/${encodeURIComponent(merchantSlug)}`
        );
        const data = await res.json();
        if (!res.ok || !data.merchant) {
          setError(data.error || "Store not found.");
          return;
        }
        setMerchant(data.merchant);
      } catch {
        setError("Could not reach Poinku API.");
      } finally {
        setLoadingMerchant(false);
      }
    }
    void loadMerchant();

    const saved = window.localStorage.getItem(CUSTOMER_TOKEN_KEY);
    if (saved) {
      void loadCustomerOverview(saved);
    }
  }, [merchantSlug]);

  async function loadCustomerOverview(token: string) {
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
      // Ignore transient load error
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
      if (data.simulatedCode) {
        setSimulatedCode(String(data.simulatedCode));
      }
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
        body: JSON.stringify({
          channel,
          target: target.trim(),
          code: code.trim(),
        }),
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
      setOtpSent(false);
      setCode("");
      setSimulatedCode(null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRedeem(reward: RewardItem, merchantWallet?: CustomerWalletRow) {
    if (!merchant || !merchantWallet) return;
    setRedeemingId(reward.id);
    setError(null);
    setRedeemSuccess(null);
    try {
      const payload = merchantWallet.customerPhone
        ? {
            merchantId: merchant.id,
            rewardId: reward.id,
            phone: merchantWallet.customerPhone,
          }
        : {
            merchantId: merchant.id,
            rewardId: reward.id,
            email: merchantWallet.customerEmail,
          };

      const res = await fetch(`${API_BASE_URL}/api/wallet/redeem`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not redeem reward.");
        return;
      }
      const expiryText = formatVoucherExpiry(data.redemption?.expiresAt ?? null);
      setRedeemSuccess(
        `Redeemed "${reward.title}"! Voucher code: ${data.redemption?.voucherCode ?? ""} (${expiryText})`
      );
      if (sessionToken) {
        await loadCustomerOverview(sessionToken);
      }
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setRedeemingId(null);
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(CUSTOMER_TOKEN_KEY);
    setSessionToken(null);
    setOverview(null);
    setOtpSent(false);
    setCode("");
    setSimulatedCode(null);
    setRedeemSuccess(null);
    setError(null);
  }

  const merchantWallets =
    overview?.wallets.filter((w) => w.merchant.slug === merchantSlug) ?? [];
  const totalPointsAtStore = merchantWallets.reduce(
    (sum, w) => sum + w.totalPoints,
    0
  );
  const lifetimePointsAtStore = merchantWallets.reduce(
    (sum, w) => sum + w.lifetimePoints,
    0
  );
  const primaryWallet = merchantWallets.sort(
    (a, b) => b.totalPoints - a.totalPoints
  )[0];
  const allBatches = merchantWallets.flatMap((w) => w.activeBatches ?? []);
  const storeTransactions =
    overview?.transactions?.filter((t) => t.merchant.slug === merchantSlug) ?? [];
  const identityLabel =
    overview?.account.email || overview?.phoneLinks[0]?.phone || "Member";

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 text-slate-900">
      <div className="mx-auto max-w-lg">
        <div className="mb-6 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center">
            <PoinkuLogo size="sm" />
          </Link>
          {overview && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => sessionToken && loadCustomerOverview(sessionToken)}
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

        {loadingMerchant ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            Loading store page...
          </div>
        ) : !merchant ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-red-600">
              {error || "Store not found."}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Store Header */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              {merchant.bannerUrl ? (
                <div className="relative h-44 w-full">
                  <img
                    src={merchant.bannerUrl}
                    alt={`${merchant.name} banner`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 flex items-center gap-3.5 p-5 text-white">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border-2 border-white/80 text-sm font-black text-white shadow-sm"
                      style={{
                        backgroundColor: merchant.primaryColor || "#4F46E5",
                      }}
                    >
                      {merchant.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h1 className="text-xl font-black drop-shadow-sm">
                        {merchant.name}
                      </h1>
                      {merchant.description && (
                        <p className="line-clamp-2 text-xs text-white/90">
                          {merchant.description}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                merchant.promotions?.[0]?.bannerUrl && (
                  <img
                    src={merchant.promotions[0].bannerUrl}
                    alt={merchant.promotions[0].title}
                    className="h-40 w-full object-cover"
                  />
                )
              )}
              {(!merchant.bannerUrl || overview) && (
              <div className="p-6">
              {!merchant.bannerUrl && (
              <div className="flex items-center gap-4">
                <div
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-sm font-black text-white"
                  style={{
                    backgroundColor: merchant.primaryColor || "#4F46E5",
                  }}
                >
                  {merchant.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <h1 className="text-xl font-black text-slate-900">
                    {merchant.name}
                  </h1>
                  {merchant.description && (
                    <p className="text-xs text-slate-500">
                      {merchant.description}
                    </p>
                  )}
                </div>
              </div>
              )}

              {overview && (
                <div className="mt-5 rounded-xl bg-indigo-50 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                    Your Points Balance
                  </p>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-3xl font-black text-[#1E1B4B]">
                      {totalPointsAtStore}{" "}
                      <span className="text-base font-semibold text-slate-600">
                        pts
                      </span>
                    </span>
                    <span className="text-xs text-slate-500">
                      Lifetime: {lifetimePointsAtStore} pts
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500">
                    Signed in as <span className="font-semibold">{identityLabel}</span>
                  </p>
                </div>
              )}
              </div>
              )}
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            {redeemSuccess && (
              <div className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
                {redeemSuccess}
              </div>
            )}

            {/* OTP Login Card */}
            {!overview ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2 text-indigo-600">
                  <ShieldCheck className="h-5 w-5" />
                  <h2 className="text-base font-bold text-slate-900">
                    Check your points with OTP
                  </h2>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the WhatsApp number or email you used when scanning the QR
                  code.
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
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        {channel === "WHATSAPP"
                          ? "WhatsApp / Mobile Number"
                          : "Email Address"}
                      </label>
                      <input
                        type={channel === "WHATSAPP" ? "tel" : "email"}
                        required
                        value={target}
                        onChange={(e) => setTarget(e.target.value)}
                        placeholder={
                          channel === "WHATSAPP"
                            ? "081234567890"
                            : "you@example.com"
                        }
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                      />
                    </div>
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
                    <p className="text-xs text-slate-600">
                      We sent a verification code to{" "}
                      <span className="font-semibold">{target}</span>.
                    </p>
                    {simulatedCode && (
                      <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs text-amber-800">
                        Dev test OTP code:{" "}
                        <span className="font-mono font-bold">
                          {simulatedCode}
                        </span>
                      </div>
                    )}
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        OTP Verification Code
                      </label>
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        value={code}
                        onChange={(e) => setCode(e.target.value)}
                        placeholder="Enter 6-digit code"
                        className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm tracking-widest outline-none focus:border-indigo-500"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {submitting ? "Verifying..." : "Verify & View My Points"}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOtpSent(false);
                        setCode("");
                        setSimulatedCode(null);
                      }}
                      className="w-full text-center text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                    >
                      Use a different {channel === "WHATSAPP" ? "number" : "email"}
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
              allBatches.length > 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#F97316]" />
                    <h2 className="text-sm font-bold text-slate-900">
                      Active Point Batches
                    </h2>
                  </div>
                  <div className="mt-3 space-y-2">
                    {allBatches.map((b) => (
                      <div
                        key={b.id}
                        className="flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-2.5 text-xs"
                      >
                        <span className="font-semibold text-slate-800">
                          {b.pointsRemaining} pts remaining
                        </span>
                        <span className="text-slate-500">
                          {b.expiresAt
                            ? `Expires ${new Date(b.expiresAt).toLocaleDateString()}`
                            : "No expiry"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )
            )}

            {/* My Vouchers */}
            {overview && (
              <CustomerVouchersSection
                transactions={storeTransactions}
                title="My Vouchers"
              />
            )}

            {/* Available Rewards */}
            {merchant.rewards.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <Gift className="h-4 w-4 text-indigo-600" />
                  <h2 className="text-sm font-bold text-slate-900">
                    Available Rewards
                  </h2>
                </div>
                <div className="mt-4 space-y-3">
                  {merchant.rewards.map((reward) => {
                    const canRedeem =
                      Boolean(primaryWallet) &&
                      (primaryWallet?.totalPoints ?? 0) >= reward.pointsCost;
                    return (
                      <div
                        key={reward.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          {reward.imageUrl && (
                            <img
                              src={reward.imageUrl}
                              alt={reward.title}
                              className="h-16 w-16 shrink-0 rounded-xl object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900">
                              {reward.title}
                            </p>
                            {reward.description && (
                              <p className="mt-0.5 text-xs text-slate-500">
                                {reward.description}
                              </p>
                            )}
                            <p className="mt-1 text-xs font-semibold text-indigo-600">
                              {reward.pointsCost} pts
                            </p>
                          </div>
                        </div>
                        {overview && (
                          <button
                            type="button"
                            disabled={!canRedeem || redeemingId === reward.id}
                            onClick={() => handleRedeem(reward, primaryWallet)}
                            className="shrink-0 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-500"
                          >
                            {redeemingId === reward.id
                              ? "..."
                              : canRedeem
                                ? "Redeem"
                                : `Need ${Math.max(0, reward.pointsCost - totalPointsAtStore)} more`}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
