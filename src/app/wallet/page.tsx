import type { Metadata } from "next";
import WalletClient from "./WalletClient";

export const metadata: Metadata = {
  title: "My Wallet | Poinku",
  description:
    "View all your Poinku points and stamps across every store in one place.",
};

export default function WalletPage() {
  return <WalletClient />;
}
