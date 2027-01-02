"use client";

import { useState } from "react";
import Link from "next/link";
import { CalendarClock, Check, Copy, Ticket } from "lucide-react";

export interface RedeemedVoucherTransaction {
  id: string;
  type: "EARN" | "REDEEM";
  points: number;
  title: string;
  voucherCode: string | null;
  status: string;
  expiresAt: string | null;
  createdAt: string;
  merchant: {
    id: string;
    name: string;
    slug: string;
    primaryColor: string;
  };
}

export function formatVoucherExpiry(expiresAt: string | null): string {
  if (!expiresAt) return "No expiry";
  const date = new Date(expiresAt);
  if (Number.isNaN(date.getTime()) || date.getUTCFullYear() >= 2099) {
    return "No expiry";
  }
  return `Valid until ${date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })}`;
}

function getEffectiveVoucherStatus(
  status: string,
  expiresAt: string | null
): "ACTIVE" | "USED" | "EXPIRED" {
  if (status === "USED") return "USED";
  if (status === "EXPIRED") return "EXPIRED";
  if (expiresAt) {
    const exp = new Date(expiresAt);
    if (!Number.isNaN(exp.getTime()) && exp.getUTCFullYear() < 2099 && exp.getTime() < Date.now()) {
      return "EXPIRED";
    }
  }
  return "ACTIVE";
}

export default function CustomerVouchersSection({
  transactions,
  showMerchant = false,
  title = "My Vouchers",
}: {
  transactions: RedeemedVoucherTransaction[];
  showMerchant?: boolean;
  title?: string;
}) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const vouchers = transactions
    .filter((t) => t.type === "REDEEM" && t.voucherCode)
    .map((t) => ({
      ...t,
      effectiveStatus: getEffectiveVoucherStatus(t.status, t.expiresAt),
    }))
    .sort((a, b) => {
      const rank = { ACTIVE: 0, USED: 1, EXPIRED: 2 };
      if (rank[a.effectiveStatus] !== rank[b.effectiveStatus]) {
        return rank[a.effectiveStatus] - rank[b.effectiveStatus];
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  if (vouchers.length === 0) {
    return null;
  }

  const activeCount = vouchers.filter((v) => v.effectiveStatus === "ACTIVE").length;

  async function handleCopy(id: string, code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1500);
    } catch {
      // Clipboard API may be unavailable in insecure contexts
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Ticket className="h-4 w-4 text-emerald-600" />
          <h2 className="text-sm font-bold text-slate-900">{title}</h2>
        </div>
        {activeCount > 0 && (
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 border border-emerald-200">
            {activeCount} active
          </span>
        )}
      </div>

      <div className="mt-4 space-y-3">
        {vouchers.map((v) => {
          const isActive = v.effectiveStatus === "ACTIVE";
          const isUsed = v.effectiveStatus === "USED";
          const badgeClass = isActive
            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
            : isUsed
              ? "bg-slate-100 text-slate-600 border-slate-200"
              : "bg-rose-50 text-rose-700 border-rose-200";

          return (
            <div
              key={v.id}
              className={`rounded-xl border p-4 transition ${
                isActive
                  ? "border-emerald-200 bg-emerald-50/40"
                  : "border-slate-200 bg-slate-50/70 opacity-80"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900">{v.title}</p>
                  {showMerchant && (
                    <Link
                      href={`/store/${v.merchant.slug}`}
                      className="mt-0.5 inline-block text-xs font-medium text-indigo-600 hover:underline"
                    >
                      {v.merchant.name}
                    </Link>
                  )}
                </div>
                <span
                  className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-bold ${badgeClass}`}
                >
                  {v.effectiveStatus}
                </span>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5">
                  <span className="font-mono text-xs font-bold tracking-wide text-slate-900">
                    {v.voucherCode}
                  </span>
                  {isActive && v.voucherCode && (
                    <button
                      type="button"
                      onClick={() => handleCopy(v.id, v.voucherCode!)}
                      className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold text-indigo-600 hover:bg-indigo-50"
                      title="Copy voucher code"
                    >
                      {copiedId === v.id ? (
                        <>
                          <Check className="h-3 w-3" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          Copy
                        </>
                      )}
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-1 text-xs text-slate-600">
                  <CalendarClock className="h-3.5 w-3.5 text-slate-400" />
                  <span>{formatVoucherExpiry(v.expiresAt)}</span>
                </div>
              </div>

              {isActive && (
                <p className="mt-2 text-[11px] text-slate-500">
                  Show this code to the cashier to claim your reward.
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
