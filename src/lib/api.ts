export const API_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001"
).replace(/\/+$/, "");

export interface PointSystemSummary {
  id: string;
  promotionId: string | null;
  name: string;
  description: string | null;
  icon: string;
  ruleType: string;
  pointsPerUnit: number;
  amountPerPoint: number;
  minSpendAmount: number;
  maxPointsPerTx: number;
  pointValidityDays: number;
}

export type VoucherValidityType =
  | "PROMOTION_PERIOD"
  | "DAYS_AFTER_AWARD"
  | "FIXED_DATE";

export interface PromotionSummary {
  id: string;
  title: string;
  description: string | null;
  bannerUrl: string | null;
  currency?: "STAMP" | "POIN";
  startAt: string;
  endAt: string;
  voucherValidityType?: VoucherValidityType;
  voucherValidityDays?: number;
  voucherExpiresAt?: string | null;
  isActive?: boolean;
  rewards?: RewardSummary[];
}

export interface RewardSummary {
  id: string;
  promotionId?: string | null;
  title: string;
  description: string | null;
  imageUrl: string | null;
  pointsCost: number;
  pointSystemId: string | null;
  voucherValidityDays: number;
  endAt: string;
  isActive?: boolean;
}

export interface MerchantStore {
  role: string;
  id: string;
  name: string;
  slug: string;
  description: string | null;
  logoUrl: string | null;
  bannerUrl: string | null;
  primaryColor: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  qrExpiryMinutes: number;
  pointSystems: PointSystemSummary[];
  promotions?: PromotionSummary[];
  rewards?: RewardSummary[];
  counts: {
    rewards: number;
    wallets: number;
    claimTokens: number;
  };
}

export interface MerchantAccount {
  id: string;
  email: string;
  name: string;
  phone: string | null;
  avatarUrl?: string | null;
  hasOwnerPin?: boolean;
  createdAt: string;
}

export interface GeneratedToken {
  token: string;
  claimUrl: string;
  qrDataUrl: string;
  billReference: string;
  points: number;
  claimToken: {
    expiresAt: string;
    status: string;
  };
}
