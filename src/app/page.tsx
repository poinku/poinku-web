import Link from "next/link";
import { ArrowRight, QrCode, Smartphone, Store, Zap } from "lucide-react";
import PoinkuLogo from "@/components/PoinkuLogo";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center">
            <PoinkuLogo size="md" />
          </Link>
          <nav className="flex items-center gap-4">
            <a
              href="#how-it-works"
              className="hidden text-sm font-medium text-slate-600 hover:text-slate-900 sm:inline"
            >
              How it works
            </a>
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
        <section className="mx-auto max-w-6xl px-6 py-20 text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-semibold text-indigo-700">
            <Zap className="h-3.5 w-3.5" />
            Simple Loyalty &amp; Coupon QR Platform
          </div>
          <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
            Give points with one QR scan. Customers claim in seconds.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600">
            Poinku helps businesses reward returning customers with no app
            download required. Show a temporary QR code at checkout — customers
            scan, enter their WhatsApp or email, and check their balance anytime
            on your store&apos;s Poinku page with OTP.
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
              See How It Works
            </a>
          </div>
        </section>

        <section
          id="how-it-works"
          className="border-t border-slate-200 bg-white py-20"
        >
          <div className="mx-auto max-w-6xl px-6">
            <h2 className="text-center text-2xl font-black tracking-tight sm:text-3xl">
              Built for fast checkout flows
            </h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <Store className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold">1. Choose Your Store</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Sign in to the Poinku Merchant app or web portal and select
                  the business or branch you are operating.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                  <QrCode className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold">2. Generate Coupon QR</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Enter the number of points or stamps to award and display a
                  single-use, expiring QR code for the customer to scan.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                  <Smartphone className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold">3. Scan &amp; Claim</h3>
                <p className="mt-2 text-sm text-slate-600">
                  Scanning opens a temporary web page where customers enter
                  their WhatsApp number or email to collect points—no app
                  install needed. They can check points anytime on your
                  store&apos;s Poinku page with OTP.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50 py-8 text-center text-sm text-slate-500">
        Poinku © {new Date().getFullYear()} • Loyalty &amp; Coupon Platform
      </footer>
    </div>
  );
}
