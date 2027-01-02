import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Coins,
  Gift,
  Infinity as InfinityIcon,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Stamp,
  Store,
  Ticket,
  Timer,
  Wallet,
  Zap,
} from "lucide-react";
import PoinkuLogo from "@/components/PoinkuLogo";
import PricingSection from "@/components/PricingSection";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center">
            <PoinkuLogo size="md" />
          </Link>
          <nav className="flex items-center gap-5">
            <a
              href="#how-it-works"
              className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline"
            >
              How it works
            </a>
            <a
              href="#stamps-vs-poin"
              className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline"
            >
              Stamps &amp; Poin
            </a>
            <a
              href="#voucher-rules"
              className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 md:inline"
            >
              Vouchers
            </a>
            <a
              href="#pricing"
              className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline"
            >
              Pricing
            </a>
            <Link
              href="/wallet"
              className="text-sm font-semibold text-[#1E1B4B] hover:text-indigo-700"
            >
              My Wallet
            </Link>
            <Link
              href="/merchant"
              className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
            >
              Merchant Portal
              <ArrowRight className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero */}
        <section className="mx-auto max-w-6xl px-6 py-20 text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700">
            <Zap className="h-3.5 w-3.5 text-[#F97316]" />
            No app download needed for customers
          </div>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-black tracking-tight text-[#1E1B4B] sm:text-5xl">
            Give Stamps or Poin with one QR scan. Customers claim in seconds.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Poinku makes loyalty effortless at checkout. Merchants show a
            single-use QR code; customers scan, enter their WhatsApp or email,
            store their rewards online, and redeem vouchers anytime.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/merchant"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 sm:w-auto"
            >
              Open Merchant Portal
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#how-it-works"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 sm:w-auto"
            >
              See Visual Guide
            </a>
          </div>
        </section>

        {/* Visual Flow Illustration: Merchant & Customer */}
        <section
          id="how-it-works"
          className="border-t border-slate-200 bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">
                How It Works
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1E1B4B]">
                Effortless for merchants. Instant for customers.
              </h2>
            </div>

            {/* Merchant Flow */}
            <div className="mt-14">
              <div className="mb-5 flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#1E1B4B] text-white">
                  <Store className="h-4 w-4" />
                </span>
                <h3 className="text-lg font-black text-[#1E1B4B]">
                  For Merchants — Give rewards in 3 quick taps
                </h3>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {/* Step 1 */}
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex min-h-40 flex-col justify-center rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="text-[11px] font-bold uppercase tracking-wide text-slate-400">
                      1. Select Reward Type
                    </div>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5 rounded-lg border-2 border-indigo-600 bg-indigo-50 px-2.5 py-1.5 text-xs font-bold text-indigo-700">
                        <Stamp className="h-3.5 w-3.5 shrink-0" />
                        Stamp
                      </div>
                      <div className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600">
                        <Coins className="h-3.5 w-3.5 shrink-0 text-[#F97316]" />
                        Poin
                      </div>
                    </div>
                    <div className="mt-2.5 text-[10px] font-bold uppercase tracking-wide text-slate-400">
                      2. Stamp for Voucher
                    </div>
                    <div className="mt-1 flex items-center justify-between rounded-lg border border-indigo-200 bg-indigo-50/60 px-2.5 py-1.5 text-[11px] font-semibold text-[#1E1B4B]">
                      <span className="inline-flex items-center gap-1.5 truncate">
                        <Ticket className="h-3 w-3 shrink-0 text-indigo-600" />
                        Free Americano
                      </span>
                      <span className="text-[10px] text-indigo-600">▾</span>
                    </div>
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                        3. Amount
                      </span>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 5].map((n) => (
                          <span
                            key={n}
                            className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                              n === 1
                                ? "bg-[#1E1B4B] text-white"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            +{n}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-indigo-600">STEP 1</div>
                  <h4 className="mt-1 text-base font-bold text-slate-900">
                    Pick Reward, Voucher &amp; Amount
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Choose <strong>Stamps</strong> or <strong>Poin</strong>. For
                    stamps, select which voucher it counts toward first—then set
                    the amount.
                  </p>
                </div>

                {/* Step 2 */}
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex min-h-40 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="rounded-xl border-2 border-dashed border-indigo-200 bg-indigo-50/60 p-3">
                      <QrCode className="h-14 w-14 text-[#1E1B4B]" />
                    </div>
                    <span className="mt-2 text-[11px] font-semibold text-indigo-600">
                      Single-use QR • expires automatically
                    </span>
                  </div>
                  <div className="text-xs font-bold text-indigo-600">STEP 2</div>
                  <h4 className="mt-1 text-base font-bold text-slate-900">
                    Show the QR Code
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Poinku generates a temporary QR right on your phone, tablet,
                    or cashier screen.
                  </p>
                </div>

                {/* Step 3 */}
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex min-h-40 flex-col items-center justify-center rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 shadow-sm">
                    <CheckCircle2 className="h-12 w-12 text-emerald-500" />
                    <span className="mt-2 text-sm font-black text-emerald-800">
                      Reward Claimed!
                    </span>
                    <span className="text-[11px] text-emerald-700">
                      Sent to customer&apos;s Poinku account
                    </span>
                  </div>
                  <div className="text-xs font-bold text-emerald-600">STEP 3</div>
                  <h4 className="mt-1 text-base font-bold text-slate-900">
                    Live Confirmation
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Your screen updates automatically the moment the customer
                    scans and claims—ready for the next order.
                  </p>
                </div>
              </div>
            </div>

            {/* Customer Flow */}
            <div className="mt-16">
              <div className="mb-5 flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#F97316] text-white">
                  <Smartphone className="h-4 w-4" />
                </span>
                <h3 className="text-lg font-black text-[#1E1B4B]">
                  For Customers — Claim, Store &amp; Use (no app required)
                </h3>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {/* Claim */}
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex h-36 flex-col justify-center rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center gap-2 text-xs font-bold text-[#1E1B4B]">
                      <QrCode className="h-4 w-4 text-indigo-600" />
                      Claim +1 Coffee Stamp
                    </div>
                    <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-400">
                      0812-3456-7890 or email
                    </div>
                    <div className="mt-2 rounded-lg bg-indigo-600 py-1.5 text-center text-xs font-bold text-white">
                      Add to My Account
                    </div>
                  </div>
                  <div className="text-xs font-bold text-[#F97316]">CLAIM</div>
                  <h4 className="mt-1 text-base font-bold text-slate-900">
                    Scan &amp; Enter WA or Email
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Open the camera, scan the QR, and type your WhatsApp number
                    or email. That&apos;s it.
                  </p>
                </div>

                {/* Store */}
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex h-36 flex-col justify-center rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1B4B]">
                        <Wallet className="h-3.5 w-3.5 text-indigo-600" />
                        My Store Card
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-700">
                        <ShieldCheck className="h-3 w-3" />
                        OTP / Google
                      </span>
                    </div>
                    <div className="mt-3 flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <span
                          key={s}
                          className={`flex h-7 w-7 items-center justify-center rounded-full text-[11px] font-bold ${
                            s <= 3
                              ? "bg-indigo-600 text-white"
                              : "border border-dashed border-slate-300 text-slate-300"
                          }`}
                        >
                          {s <= 3 ? "✓" : s}
                        </span>
                      ))}
                    </div>
                    <div className="mt-2.5 flex items-center justify-between text-[11px]">
                      <span className="text-slate-500">3 / 5 stamps</span>
                      <span className="inline-flex items-center gap-1 font-bold text-[#F97316]">
                        <Coins className="h-3 w-3" />
                        120 Poin
                      </span>
                    </div>
                  </div>
                  <div className="text-xs font-bold text-[#F97316]">STORE</div>
                  <h4 className="mt-1 text-base font-bold text-slate-900">
                    Check Anytime with OTP
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Visit the merchant&apos;s Poinku page anytime and verify
                    with WhatsApp OTP, Email OTP, or Google.
                  </p>
                </div>

                {/* Use */}
                <div className="flex flex-col rounded-2xl border border-slate-200 bg-slate-50 p-5">
                  <div className="mb-4 flex h-36 flex-col justify-center rounded-xl border border-dashed border-[#F97316] bg-orange-50/70 p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1E1B4B]">
                        <Ticket className="h-4 w-4 text-[#F97316]" />
                        Free Coffee Voucher
                      </span>
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        READY
                      </span>
                    </div>
                    <div className="mt-2.5 rounded-lg bg-white px-3 py-2 text-center font-mono text-sm font-black tracking-wider text-[#1E1B4B]">
                      VCH-7K2M-9P
                    </div>
                    <div className="mt-1.5 text-center text-[10px] font-medium text-slate-500">
                      Show code to cashier to redeem
                    </div>
                  </div>
                  <div className="text-xs font-bold text-[#F97316]">USE</div>
                  <h4 className="mt-1 text-base font-bold text-slate-900">
                    Redeem Vouchers Instantly
                  </h4>
                  <p className="mt-1 text-sm text-slate-600">
                    Trade collected stamps or Poin for a voucher and show the
                    code at checkout.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Stamps vs Poin */}
        <section
          id="stamps-vs-poin"
          className="border-t border-slate-200 bg-slate-50 py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Two Ways to Reward
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1E1B4B]">
                Give out Stamps or Poin
              </h2>
              <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600">
                Mix and match based on your campaign—classic punch-card stamps
                for a specific perk, or flexible Poin customers can save up.
              </p>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600">
                  <Stamp className="h-6 w-6" />
                </div>
                <h3 className="mt-5 text-xl font-black text-[#1E1B4B]">
                  Stamps
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Tied directly to a specific voucher (for example,
                  &ldquo;Collect 5 coffee stamps → 1 Free Americano&rdquo;).
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>Best for simple buy-X-get-1 rewards</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>
                      Can be set <strong>with or without an expiry</strong>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                    <span>Unlocks its tied voucher automatically</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-2xl border border-orange-200 bg-white p-7 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-100 text-[#F97316]">
                  <Coins className="h-6 w-6" />
                </div>
                <div className="mt-5 flex items-center gap-2.5">
                  <h3 className="text-xl font-black text-[#1E1B4B]">Poin</h3>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                    <InfinityIcon className="h-3.5 w-3.5" />
                    Never expires
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-600">
                  Flexible loyalty currency customers collect over time and
                  trade for any available Poin-redeemable voucher.
                </p>
                <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                    <span>
                      <strong>Poin balance does not expire</strong>
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                    <span>Trade for any available reward in your catalog</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
                    <span>
                      Vouchers redeemed with Poin can still carry their own
                      expiry date
                    </span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 2 Voucher Types & Expiry Rules */}
        <section
          id="voucher-rules"
          className="border-t border-slate-200 bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <div className="text-center">
              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                Flexible Vouchers
              </p>
              <h2 className="mt-2 text-3xl font-black tracking-tight text-[#1E1B4B]">
                Two voucher types, flexible expiry rules
              </h2>
            </div>

            <div className="mt-12 grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-dashed border-indigo-300 bg-indigo-50/40 p-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-indigo-700 shadow-sm">
                  <Stamp className="h-3.5 w-3.5" />
                  Voucher Type 1
                </div>
                <h3 className="mt-4 text-lg font-black text-[#1E1B4B]">
                  Stamp-Only Vouchers
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Redeemable strictly with the specific stamps tied to that
                  offer. Ideal for classic punch cards, seasonal stamp drives,
                  and product-specific promos.
                </p>
              </div>

              <div className="rounded-2xl border border-dashed border-orange-300 bg-orange-50/40 p-6">
                <div className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#F97316] shadow-sm">
                  <Gift className="h-3.5 w-3.5" />
                  Voucher Type 2
                </div>
                <h3 className="mt-4 text-lg font-black text-[#1E1B4B]">
                  Poin-Redeemable Vouchers
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Redeemable using flexible <strong>Poin</strong>—which never
                  expire—letting customers choose the exact discount, free item,
                  or perk they want most.
                </p>
              </div>
            </div>

            {/* Expiry Options Strip */}
            <div className="mt-8 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#F97316]" />
                <h3 className="text-base font-black text-[#1E1B4B]">
                  How voucher expiry works
                </h3>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                While <strong>Poin never expire</strong>, each voucher
                can optionally expire in either of two ways:
              </p>

              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <CalendarClock className="h-5 w-5" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Specific Promotion Date Period
                    </h4>
                    <p className="mt-1 text-xs text-slate-600">
                      Valid only during a fixed window—for example,{" "}
                      <em>1 Jan – 31 Jan</em> or a weekend flash sale.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-white p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F97316]">
                    <Timer className="h-5 w-5" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900">
                      Time Period After Issue
                    </h4>
                    <p className="mt-1 text-xs text-slate-600">
                      Starts counting only after the voucher is issued to the
                      customer—for example, <em>valid for 30 days</em> from
                      redemption.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Pricing & Feature Matrix */}
        <PricingSection />
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center text-sm text-slate-500">
        Poinku © {new Date().getFullYear()} • Loyalty &amp; Voucher Platform
      </footer>
    </div>
  );
}
