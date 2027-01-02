"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  MessageSquare,
  Minus,
  Package,
  Sparkles,
} from "lucide-react";

type BillingCycle = "monthly" | "annual";

interface PlanCard {
  id: "STARTER" | "GROWTH" | "BUSINESS";
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualTotal: number;
  annualMonthlyEq: number;
  badge?: string;
  highlighted?: boolean;
  ctaLabel: string;
  highlights: string[];
}

const PLANS: PlanCard[] = [
  {
    id: "STARTER",
    name: "Starter",
    tagline: "Perfect for solo shops testing digital stamps at checkout.",
    monthlyPrice: 0,
    annualTotal: 0,
    annualMonthlyEq: 0,
    ctaLabel: "Start Free",
    highlights: [
      "1 outlet",
      "1 active stamp promotion",
      "Up to 2 active vouchers",
      "Up to 150 QR claims / month",
      "1 owner seat",
      "Web & email claims (or BYO Fonnte WA)",
    ],
  },
  {
    id: "GROWTH",
    name: "Growth",
    tagline: "Built for cafes, eateries, and busy SMEs driving repeat visits.",
    monthlyPrice: 129_000,
    annualTotal: 1_290_000,
    annualMonthlyEq: 107_500,
    badge: "Most Popular",
    highlighted: true,
    ctaLabel: "Get Growth",
    highlights: [
      "Up to 2 outlets",
      "Up to 5 active promotions",
      "Up to 10 active vouchers",
      "Up to 1,500 QR claims / month",
      "Stamps + spend-based Poinku Poin",
      "Up to 5 staff seats + Owner PIN",
      "300 managed WhatsApp msgs / month",
    ],
  },
  {
    id: "BUSINESS",
    name: "Business",
    tagline: "For multi-branch brands and merchants integrating their POS.",
    monthlyPrice: 349_000,
    annualTotal: 3_490_000,
    annualMonthlyEq: 290_800,
    ctaLabel: "Go Business",
    highlights: [
      "Unlimited outlets (billed per outlet)",
      "Unlimited promotions & vouchers",
      "Up to 10,000 QR claims / month",
      "Unlimited staff seats + Owner PIN",
      "External POS REST API access",
      "Hide \"Powered by Poinku\" badge",
      "1,500 managed WhatsApp msgs / month",
    ],
  },
];

type MatrixCell = boolean | string;

interface MatrixGroup {
  category: string;
  rows: Array<{
    feature: string;
    starter: MatrixCell;
    growth: MatrixCell;
    business: MatrixCell;
  }>;
}

const FEATURE_MATRIX: MatrixGroup[] = [
  {
    category: "Core Loyalty",
    rows: [
      {
        feature: "Outlets per account",
        starter: "1",
        growth: "Up to 2",
        business: "Unlimited",
      },
      {
        feature: "Active promotions",
        starter: "1",
        growth: "Up to 5",
        business: "Unlimited",
      },
      {
        feature: "Active vouchers / rewards",
        starter: "Up to 2",
        growth: "Up to 10",
        business: "Unlimited",
      },
      {
        feature: "Monthly claimed QR tokens",
        starter: "150 / mo",
        growth: "1,500 / mo",
        business: "10,000 / mo",
      },
      {
        feature: "Stamp cards (FIXED rules)",
        starter: true,
        growth: true,
        business: true,
      },
      {
        feature: "Spend-based Poinku Poin (AMOUNT_RATIO)",
        starter: false,
        growth: true,
        business: true,
      },
    ],
  },
  {
    category: "Storefront & Team",
    rows: [
      {
        feature: "Zero-app customer web wallet & My Vouchers",
        starter: true,
        growth: true,
        business: true,
      },
      {
        feature: "Staff seats (Owner / Manager / Staff)",
        starter: "1 (Owner)",
        growth: "Up to 5",
        business: "Unlimited",
      },
      {
        feature: "Shared-device Owner PIN lock",
        starter: true,
        growth: true,
        business: true,
      },
      {
        feature: "Custom branding (logo, banner & color)",
        starter: false,
        growth: true,
        business: true,
      },
      {
        feature: "Hide \"Powered by Poinku\" badge",
        starter: false,
        growth: false,
        business: true,
      },
      {
        feature: "Custom QR expiry window",
        starter: "Fixed 15 min",
        growth: "Custom",
        business: "Custom",
      },
    ],
  },
  {
    category: "Messaging & Integrations",
    rows: [
      {
        feature: "Managed WhatsApp notifications / month",
        starter: false,
        growth: "300 / mo",
        business: "1,500 / mo",
      },
      {
        feature: "Bring your own Fonnte WhatsApp token",
        starter: true,
        growth: true,
        business: true,
      },
      {
        feature: "Prepaid WhatsApp credit top-ups",
        starter: true,
        growth: true,
        business: true,
      },
      {
        feature: "External POS API (/api/v1/pos/*)",
        starter: false,
        growth: false,
        business: true,
      },
    ],
  },
];

const ADD_ONS = [
  {
    name: "WA Pack — Small",
    detail: "500 messages (Rp 70/msg)",
    price: "Rp 35.000",
    type: "wa",
  },
  {
    name: "WA Pack — Medium",
    detail: "2,000 messages (Rp 55/msg)",
    price: "Rp 110.000",
    type: "wa",
  },
  {
    name: "WA Pack — Large",
    detail: "10,000 messages (Rp 40/msg)",
    price: "Rp 400.000",
    type: "wa",
  },
  {
    name: "Onboarding Standee Kit",
    detail: "Acrylic QR standee, cashier guide & setup",
    price: "Rp 199.000",
    type: "kit",
  },
];

function formatIdr(amount: number): string {
  if (amount === 0) return "Rp 0";
  return `Rp ${new Intl.NumberFormat("id-ID").format(amount)}`;
}

function renderCell(value: MatrixCell, highlighted = false) {
  if (value === true) {
    return (
      <span
        className={`inline-flex h-6 w-6 items-center justify-center rounded-full ${
          highlighted
            ? "bg-indigo-100 text-indigo-700"
            : "bg-emerald-50 text-emerald-600"
        }`}
      >
        <Check className="h-3.5 w-3.5" />
      </span>
    );
  }
  if (value === false) {
    return <Minus className="mx-auto h-4 w-4 text-slate-300" />;
  }
  return (
    <span
      className={`text-xs font-semibold ${
        highlighted ? "text-indigo-700" : "text-slate-700"
      }`}
    >
      {value}
    </span>
  );
}

export default function PricingSection() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");

  return (
    <section
      id="pricing"
      className="border-t border-slate-200 bg-slate-50 py-20"
    >
      <div className="mx-auto max-w-6xl px-6">
        {/* Heading */}
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
            Simple Pricing
          </p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1E1B4B]">
            Flat per-outlet plans. No commission on your sales.
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
            Start free with digital stamps, then upgrade as repeat visits grow.
            Every plan includes zero-app QR claims and the customer web wallet.
          </p>

          {/* Billing Cycle Toggle */}
          <div className="mt-7 inline-flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-sm">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                billing === "monthly"
                  ? "bg-[#1E1B4B] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("annual")}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition ${
                billing === "annual"
                  ? "bg-[#1E1B4B] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Annual
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                  billing === "annual"
                    ? "bg-[#F97316] text-white"
                    : "bg-orange-100 text-[#F97316]"
                }`}
              >
                2 mo free
              </span>
            </button>
          </div>
        </div>

        {/* Plan Cards */}
        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {PLANS.map((plan) => {
            const displayPrice =
              billing === "monthly" ? plan.monthlyPrice : plan.annualMonthlyEq;
            return (
              <div
                key={plan.id}
                className={`relative flex flex-col rounded-3xl border bg-white p-7 shadow-sm ${
                  plan.highlighted
                    ? "border-indigo-600 ring-2 ring-indigo-100"
                    : "border-slate-200"
                }`}
              >
                {plan.badge && (
                  <span className="absolute -top-3 left-7 rounded-full bg-indigo-600 px-3 py-1 text-[11px] font-bold text-white shadow-sm">
                    {plan.badge}
                  </span>
                )}

                <div>
                  <h3 className="text-lg font-black text-[#1E1B4B]">
                    {plan.name}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">{plan.tagline}</p>

                  <div className="mt-6 flex items-baseline gap-1.5">
                    <span className="text-3xl font-black tracking-tight text-[#1E1B4B]">
                      {formatIdr(displayPrice)}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {plan.monthlyPrice === 0 ? "forever" : "/ outlet / mo"}
                    </span>
                  </div>
                  <p className="mt-1 min-h-4 text-[11px] text-slate-400">
                    {billing === "annual" && plan.annualTotal > 0
                      ? `Billed ${formatIdr(plan.annualTotal)} / year per outlet`
                      : plan.monthlyPrice === 0
                        ? "No credit card required"
                        : "Cancel anytime"}
                  </p>
                </div>

                <ul className="mt-6 flex-1 space-y-2.5 border-t border-slate-100 pt-5 text-xs text-slate-700">
                  {plan.highlights.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                          plan.highlighted
                            ? "text-indigo-600"
                            : "text-emerald-600"
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  href="/merchant"
                  className={`mt-7 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold transition ${
                    plan.highlighted
                      ? "bg-indigo-600 text-white hover:bg-indigo-700"
                      : "border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  {plan.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
        </div>

        {/* Founding Partner Pilot Callout */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <Sparkles className="h-5 w-5" />
            </span>
            <div>
              <h3 className="text-sm font-black text-[#1E1B4B]">
                Founding Partner Pilot — 60 days free on Growth
              </h3>
              <p className="mt-0.5 text-xs text-slate-600">
                Early F&amp;B and retail merchants get 60 days on Growth free,{" "}
                <strong>500 bonus WhatsApp credits</strong>, done-for-you setup,
                and 50% off after the pilot.
              </p>
            </div>
          </div>
          <Link
            href="/merchant"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#1E1B4B] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-indigo-950"
          >
            Open Merchant Portal
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Feature Comparison Matrix */}
        <div className="mt-16">
          <div className="mb-6 text-center">
            <h3 className="text-2xl font-black tracking-tight text-[#1E1B4B]">
              Compare features across plans
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              Every quota and entitlement enforced per outlet.
            </p>
          </div>

          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80">
                    <th className="w-2/5 px-6 py-4 text-[11px] font-bold uppercase tracking-wide text-slate-500">
                      Feature
                    </th>
                    <th className="w-1/5 px-4 py-4 text-center text-sm font-black text-[#1E1B4B]">
                      Starter
                      <div className="text-[11px] font-semibold text-slate-400">
                        Rp 0
                      </div>
                    </th>
                    <th className="w-1/5 bg-indigo-50/60 px-4 py-4 text-center text-sm font-black text-indigo-700">
                      Growth
                      <div className="text-[11px] font-semibold text-indigo-500">
                        {formatIdr(
                          billing === "monthly" ? 129_000 : 107_500
                        )}
                        /mo
                      </div>
                    </th>
                    <th className="w-1/5 px-4 py-4 text-center text-sm font-black text-[#1E1B4B]">
                      Business
                      <div className="text-[11px] font-semibold text-slate-400">
                        {formatIdr(
                          billing === "monthly" ? 349_000 : 290_800
                        )}
                        /mo
                      </div>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {FEATURE_MATRIX.map((group) => (
                    <Fragment key={group.category}>
                      <tr className="bg-slate-50/60">
                        <td
                          colSpan={4}
                          className="px-6 py-2.5 text-[10px] font-bold uppercase tracking-wider text-slate-500"
                        >
                          {group.category}
                        </td>
                      </tr>
                      {group.rows.map((row) => (
                        <tr
                          key={row.feature}
                          className="transition hover:bg-slate-50/60"
                        >
                          <td className="px-6 py-3.5 font-medium text-slate-700">
                            {row.feature}
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            {renderCell(row.starter)}
                          </td>
                          <td className="bg-indigo-50/30 px-4 py-3.5 text-center">
                            {renderCell(row.growth, true)}
                          </td>
                          <td className="px-4 py-3.5 text-center">
                            {renderCell(row.business)}
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Optional Add-Ons */}
        <div className="mt-12">
          <h3 className="text-center text-base font-black text-[#1E1B4B]">
            Optional Add-Ons
          </h3>
          <p className="mt-1 text-center text-xs text-slate-500">
            Prepaid WhatsApp credits never expire while your account is active.
          </p>

          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ADD_ONS.map((addon) => (
              <div
                key={addon.name}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                      addon.type === "wa"
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-orange-50 text-[#F97316]"
                    }`}
                  >
                    {addon.type === "wa" ? (
                      <MessageSquare className="h-4 w-4" />
                    ) : (
                      <Package className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <p className="text-xs font-bold text-slate-900">
                      {addon.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {addon.detail}
                    </p>
                  </div>
                </div>
                <p className="mt-4 text-base font-black text-[#1E1B4B]">
                  {addon.price}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
