import type { Metadata } from "next";
import ClaimClient from "./ClaimClient";

export const metadata: Metadata = {
  title: "Claim Your Points | Poinku",
  description: "Enter your mobile number or email to add Poinku loyalty points.",
};

export default async function ClaimPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return <ClaimClient token={token} />;
}
