import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Poinku — Loyalty & QR Stamp Platform",
  description:
    "Simple QR-based loyalty points and vouchers for local businesses and customers.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
