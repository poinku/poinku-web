import type { Metadata } from "next";
import StoreClient from "./StoreClient";

export const metadata: Metadata = {
  title: "Store Rewards | Poinku",
  description:
    "View store promotions, rewards, and check your Poinku balance with OTP or Google.",
};

export default async function MerchantStorePage({
  params,
}: {
  params: Promise<{ merchantSlug: string }>;
}) {
  const { merchantSlug } = await params;
  return <StoreClient merchantSlug={merchantSlug} />;
}
