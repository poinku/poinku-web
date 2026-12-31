import type { Metadata } from "next";
import WalletClient from "./WalletClient";

export const metadata: Metadata = {
  title: "Check My Points | Poinku",
  description:
    "Sign in with your WhatsApp number or email OTP to view your loyalty points and rewards.",
};

export default async function MerchantWalletPage({
  params,
}: {
  params: Promise<{ merchantSlug: string }>;
}) {
  const { merchantSlug } = await params;
  return <WalletClient merchantSlug={merchantSlug} />;
}
