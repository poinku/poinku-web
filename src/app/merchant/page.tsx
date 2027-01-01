import type { Metadata } from "next";
import MerchantPortalClient from "./MerchantPortalClient";

export const metadata: Metadata = {
  title: "Merchant Portal | Poinku",
  description: "Sign in to choose your store and generate loyalty QR vouchers.",
};

export default function MerchantPortalPage() {
  return <MerchantPortalClient />;
}
