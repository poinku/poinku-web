"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  ImagePlus,
  Lock,
  LogOut,
  Pencil,
  Plus,
  QrCode,
  RefreshCw,
  ShieldCheck,
  Store,
  Ticket,
  Trash2,
  Unlock,
} from "lucide-react";
import {
  API_BASE_URL,
  type GeneratedToken,
  type MerchantAccount,
  type MerchantStore,
  type VoucherValidityType,
} from "@/lib/api";
import PoinkuLogo from "@/components/PoinkuLogo";
import GoogleSignInButton from "@/components/GoogleSignInButton";

const TOKEN_STORAGE_KEY = "poinku_merchant_token";

export default function MerchantPortalClient() {
  const [token, setToken] = useState<string | null>(null);
  const [account, setAccount] = useState<MerchantAccount | null>(null);
  const [stores, setStores] = useState<MerchantStore[]>([]);
  const [selectedStoreId, setSelectedStoreId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Auth form state
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [storeName, setStoreName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // New store modal/inline state
  const [showNewStore, setShowNewStore] = useState(false);
  const [newStoreName, setNewStoreName] = useState("");

  // Voucher / QR generation state
  const [rewardType, setRewardType] = useState<"STAMP" | "POIN">("STAMP");
  const [pointSystemId, setPointSystemId] = useState("");
  const [points, setPoints] = useState(1);
  const [billReference, setBillReference] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<GeneratedToken | null>(null);
  const [claimStatus, setClaimStatus] = useState<string>("PENDING");
  const [claimedBy, setClaimedBy] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // Owner Mode security state (PIN kept in memory only, never localStorage)
  const [unlockedOwnerPin, setUnlockedOwnerPin] = useState<string | null>(null);
  const [showOwnerModal, setShowOwnerModal] = useState(false);
  const [pinInput, setPinInput] = useState("");
  const [pinBusy, setPinBusy] = useState(false);
  const [pinError, setPinError] = useState<string | null>(null);

  // Create Promotion form state
  const [showNewPromo, setShowNewPromo] = useState(false);
  const [promoType, setPromoType] = useState<"STAMP" | "POIN">("STAMP");
  const [promoTitle, setPromoTitle] = useState("");
  const [promoDesc, setPromoDesc] = useState("");
  const [promoStart, setPromoStart] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [promoEnd, setPromoEnd] = useState(() =>
    new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [promoVoucherTitle, setPromoVoucherTitle] = useState("");
  const [promoVoucherCost, setPromoVoucherCost] = useState(5);
  const [promoValidityType, setPromoValidityType] =
    useState<VoucherValidityType>("DAYS_AFTER_AWARD");
  const [promoVoucherValidity, setPromoVoucherValidity] = useState(30);
  const [promoVoucherExpiresAt, setPromoVoucherExpiresAt] = useState(() =>
    new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  );
  const [creatingPromo, setCreatingPromo] = useState(false);

  // Edit Promotion state
  const [editingPromoId, setEditingPromoId] = useState<string | null>(null);
  const [editPromoTitle, setEditPromoTitle] = useState("");
  const [editPromoDesc, setEditPromoDesc] = useState("");
  const [editPromoStart, setEditPromoStart] = useState("");
  const [editPromoEnd, setEditPromoEnd] = useState("");
  const [editPromoValidityType, setEditPromoValidityType] =
    useState<VoucherValidityType>("DAYS_AFTER_AWARD");
  const [editPromoValidity, setEditPromoValidity] = useState(30);
  const [editPromoExpiresAt, setEditPromoExpiresAt] = useState("");
  const [savingPromoId, setSavingPromoId] = useState<string | null>(null);

  // Per-promotion Voucher add/edit state (validity days inherited from promotion)
  const [addingVoucherPromoId, setAddingVoucherPromoId] = useState<string | null>(null);
  const [newVoucherTitle, setNewVoucherTitle] = useState("");
  const [newVoucherCost, setNewVoucherCost] = useState(5);
  const [editingVoucherId, setEditingVoucherId] = useState<string | null>(null);
  const [editVoucherTitle, setEditVoucherTitle] = useState("");
  const [editVoucherCost, setEditVoucherCost] = useState(5);
  const [savingVoucherId, setSavingVoucherId] = useState<string | null>(null);

  const selectedStore = stores.find((s) => s.id === selectedStoreId) ?? null;
  const ownerUnlocked =
    Boolean(account) &&
    (!account?.hasOwnerPin || Boolean(unlockedOwnerPin));
  const isStoreOwner = !selectedStore || selectedStore.role === "OWNER";
  const canManageStore = isStoreOwner && ownerUnlocked;
  const stampPrograms =
    selectedStore?.pointSystems.filter((ps) => ps.ruleType === "FIXED") ?? [];
  const poinPrograms =
    selectedStore?.pointSystems.filter((ps) => ps.ruleType !== "FIXED") ?? [];
  const activePointSystem =
    selectedStore?.pointSystems.find((ps) => ps.id === pointSystemId) ?? null;

  useEffect(() => {
    const saved = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!saved) {
      setLoading(false);
      return;
    }
    void loadProfile(saved);
  }, []);

  useEffect(() => {
    // Never pre-select a generic stamp promotion; merchant must choose explicitly for stamps.
    if (rewardType === "POIN") {
      setPointSystemId(poinPrograms[0]?.id ?? "");
    } else {
      setPointSystemId("");
    }
    setGenerated(null);
    setClaimStatus("PENDING");
    setClaimedBy(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedStoreId, rewardType]);

  // Poll QR claim status while pending
  useEffect(() => {
    if (!generated || claimStatus !== "PENDING") return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch(
          `${API_BASE_URL}/api/pos/token-status/${generated.token}`
        );
        if (!res.ok) return;
        const data = await res.json();
        if (data.status && data.status !== "PENDING") {
          setClaimStatus(data.status);
          setClaimedBy(data.claimedByPhone || data.claimedByEmail || null);
        }
      } catch {
        // Ignore transient polling errors
      }
    }, 2500);
    return () => clearInterval(interval);
  }, [generated, claimStatus]);

  async function loadProfile(sessionToken: string) {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/merchant/me`, {
        headers: { Authorization: `Bearer ${sessionToken}` },
      });
      if (!res.ok) {
        window.localStorage.removeItem(TOKEN_STORAGE_KEY);
        setToken(null);
        setAccount(null);
        setStores([]);
        return;
      }
      const data = await res.json();
      setToken(sessionToken);
      setAccount(data.account);
      setStores(data.stores ?? []);
    } catch {
      setError("Could not connect to Poinku API.");
    } finally {
      setLoading(false);
    }
  }

  async function handleAuth(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const endpoint =
        authMode === "login"
          ? "/api/merchant/auth/login"
          : "/api/merchant/auth/register";
      const payload =
        authMode === "login"
          ? { email, password }
          : { email, password, name, storeName };

      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Authentication failed.");
        return;
      }
      window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setAccount(data.account);
      setStores(data.stores ?? []);
      if ((data.stores ?? []).length === 1) {
        setSelectedStoreId(data.stores[0].id);
      }
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleGoogleCredential(idToken: string) {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/merchant/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Google sign-in failed.");
        return;
      }
      window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setAccount(data.account);
      setStores(data.stores ?? []);
      if ((data.stores ?? []).length === 1) {
        setSelectedStoreId(data.stores[0].id);
      }
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLogout() {
    if (token) {
      await fetch(`${API_BASE_URL}/api/merchant/auth/logout`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
    }
    window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setAccount(null);
    setStores([]);
    setSelectedStoreId(null);
    setGenerated(null);
    setUnlockedOwnerPin(null);
  }

  async function handleOwnerPinSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !account) return;
    setPinBusy(true);
    setPinError(null);
    try {
      const endpoint = account.hasOwnerPin
        ? "/api/merchant/owner-pin/verify"
        : "/api/merchant/owner-pin";
      const res = await fetch(`${API_BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ pin: pinInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPinError(data.error || "Invalid Owner PIN.");
        return;
      }
      setUnlockedOwnerPin(pinInput.trim());
      if (!account.hasOwnerPin) {
        setAccount({ ...account, hasOwnerPin: true });
      }
      setPinInput("");
      setShowOwnerModal(false);
    } catch {
      setPinError("Could not reach Poinku API.");
    } finally {
      setPinBusy(false);
    }
  }

  async function handleCreatePromotion(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !selectedStore || !promoTitle.trim()) return;
    setCreatingPromo(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/merchant/promotions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(unlockedOwnerPin ? { "x-owner-pin": unlockedOwnerPin } : {}),
        },
        body: JSON.stringify({
          merchantId: selectedStore.id,
          promotionType: promoType,
          title: promoTitle.trim(),
          description: promoDesc.trim() || undefined,
          startAt: `${promoStart}T00:00:00.000Z`,
          endAt: `${promoEnd}T23:59:59.000Z`,
          voucherTitle: promoVoucherTitle.trim() || undefined,
          voucherCost: promoVoucherCost,
          voucherValidityType: promoValidityType,
          voucherValidityDays: promoVoucherValidity,
          voucherExpiresAt:
            promoValidityType === "FIXED_DATE" && promoVoucherExpiresAt
              ? `${promoVoucherExpiresAt}T23:59:59.000Z`
              : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create promotion.");
        return;
      }
      if (data.stores) setStores(data.stores);
      setPromoTitle("");
      setPromoDesc("");
      setPromoVoucherTitle("");
      setShowNewPromo(false);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setCreatingPromo(false);
    }
  }

  function startEditPromotion(promo: {
    id: string;
    title: string;
    description: string | null;
    startAt: string;
    endAt: string;
    voucherValidityType?: VoucherValidityType;
    voucherValidityDays?: number;
    voucherExpiresAt?: string | null;
  }) {
    setEditingPromoId(promo.id);
    setEditPromoTitle(promo.title);
    setEditPromoDesc(promo.description ?? "");
    setEditPromoStart(promo.startAt.slice(0, 10));
    setEditPromoEnd(promo.endAt.slice(0, 10));
    setEditPromoValidityType(promo.voucherValidityType ?? "DAYS_AFTER_AWARD");
    setEditPromoValidity(promo.voucherValidityDays ?? 30);
    setEditPromoExpiresAt(
      promo.voucherExpiresAt
        ? promo.voucherExpiresAt.slice(0, 10)
        : promo.endAt.slice(0, 10)
    );
    setError(null);
  }

  async function handleSavePromotion(e: React.FormEvent, promoId: string) {
    e.preventDefault();
    if (!token || !editPromoTitle.trim()) return;
    setSavingPromoId(promoId);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/merchant/promotions/${promoId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(unlockedOwnerPin ? { "x-owner-pin": unlockedOwnerPin } : {}),
        },
        body: JSON.stringify({
          title: editPromoTitle.trim(),
          description: editPromoDesc.trim() || null,
          startAt: `${editPromoStart}T00:00:00.000Z`,
          endAt: `${editPromoEnd}T23:59:59.000Z`,
          voucherValidityType: editPromoValidityType,
          voucherValidityDays: editPromoValidity,
          voucherExpiresAt:
            editPromoValidityType === "FIXED_DATE" && editPromoExpiresAt
              ? `${editPromoExpiresAt}T23:59:59.000Z`
              : null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update promotion.");
        return;
      }
      if (data.stores) setStores(data.stores);
      setEditingPromoId(null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSavingPromoId(null);
    }
  }

  async function handleTogglePromotion(promoId: string, nextActive: boolean) {
    if (!token) return;
    setSavingPromoId(promoId);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/merchant/promotions/${promoId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(unlockedOwnerPin ? { "x-owner-pin": unlockedOwnerPin } : {}),
        },
        body: JSON.stringify({ isActive: nextActive }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update promotion status.");
        return;
      }
      if (data.stores) setStores(data.stores);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSavingPromoId(null);
    }
  }

  async function handleDeletePromotion(promoId: string, title: string) {
    if (!token) return;
    if (!window.confirm(`Delete promotion "${title}"? This cannot be undone.`)) {
      return;
    }
    setSavingPromoId(promoId);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/merchant/promotions/${promoId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          ...(unlockedOwnerPin ? { "x-owner-pin": unlockedOwnerPin } : {}),
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to delete promotion.");
        return;
      }
      if (data.stores) setStores(data.stores);
      if (editingPromoId === promoId) setEditingPromoId(null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSavingPromoId(null);
    }
  }

  async function handleAddVoucher(
    e: React.FormEvent,
    promotionId: string
  ) {
    e.preventDefault();
    if (!token || !newVoucherTitle.trim()) return;
    setSavingVoucherId(promotionId);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/merchant/rewards`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(unlockedOwnerPin ? { "x-owner-pin": unlockedOwnerPin } : {}),
        },
        body: JSON.stringify({
          promotionId,
          title: newVoucherTitle.trim(),
          pointsCost: newVoucherCost,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create voucher.");
        return;
      }
      if (data.stores) setStores(data.stores);
      setNewVoucherTitle("");
      setAddingVoucherPromoId(null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSavingVoucherId(null);
    }
  }

  async function handleSaveVoucher(e: React.FormEvent, voucherId: string) {
    e.preventDefault();
    if (!token || !editVoucherTitle.trim()) return;
    setSavingVoucherId(voucherId);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/merchant/rewards/${voucherId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(unlockedOwnerPin ? { "x-owner-pin": unlockedOwnerPin } : {}),
        },
        body: JSON.stringify({
          title: editVoucherTitle.trim(),
          pointsCost: editVoucherCost,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to update voucher.");
        return;
      }
      if (data.stores) setStores(data.stores);
      setEditingVoucherId(null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSavingVoucherId(null);
    }
  }

  async function handleDeleteVoucher(voucherId: string, title: string) {
    if (!token) return;
    if (!window.confirm(`Delete voucher "${title}"?`)) return;
    setSavingVoucherId(voucherId);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/merchant/rewards/${voucherId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          ...(unlockedOwnerPin ? { "x-owner-pin": unlockedOwnerPin } : {}),
        },
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to delete voucher.");
        return;
      }
      if (data.stores) setStores(data.stores);
      if (editingVoucherId === voucherId) setEditingVoucherId(null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setSavingVoucherId(null);
    }
  }

  async function handleCreateStore(e: React.FormEvent) {
    e.preventDefault();
    if (!token || !newStoreName.trim()) return;
    setError(null);
    const res = await fetch(`${API_BASE_URL}/api/merchant/stores`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(unlockedOwnerPin ? { "x-owner-pin": unlockedOwnerPin } : {}),
      },
      body: JSON.stringify({ name: newStoreName.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Failed to create store.");
      return;
    }
    setStores(data.stores ?? []);
    setSelectedStoreId(data.store.id);
    setNewStoreName("");
    setShowNewStore(false);
  }

  async function handleImageUpload(
    kind: "reward" | "promotion" | "store-banner",
    targetId: string,
    file: File
  ) {
    if (!token) return;
    const key = `${kind}:${targetId}`;
    setUploadingKey(key);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await fetch(`${API_BASE_URL}/api/merchant/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const uploadData = await uploadRes.json();
      if (!uploadRes.ok || !uploadData.url) {
        setError(uploadData.error || "Image upload failed.");
        return;
      }

      const patchUrl =
        kind === "reward"
          ? `${API_BASE_URL}/api/merchant/rewards/${targetId}`
          : kind === "promotion"
            ? `${API_BASE_URL}/api/merchant/promotions/${targetId}`
            : `${API_BASE_URL}/api/merchant/stores/${targetId}`;
      const patchBody =
        kind === "reward"
          ? { imageUrl: uploadData.url }
          : { bannerUrl: uploadData.url };

      const patchRes = await fetch(patchUrl, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...(unlockedOwnerPin ? { "x-owner-pin": unlockedOwnerPin } : {}),
        },
        body: JSON.stringify(patchBody),
      });
      const patchData = await patchRes.json();
      if (!patchRes.ok) {
        setError(patchData.error || "Failed to save image URL.");
        return;
      }

      await loadProfile(token);
    } catch {
      setError("Could not upload image.");
    } finally {
      setUploadingKey(null);
    }
  }

  async function handleGenerateQr(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedStore) return;
    if (rewardType === "STAMP" && !pointSystemId) {
      setError("Please select which stamp promotion this stamp is for.");
      return;
    }
    setGenerating(true);
    setError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/pos/generate-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantId: selectedStore.id,
          pointSystemId: pointSystemId || undefined,
          rewardType,
          points,
          billReference: billReference.trim() || undefined,
          expiryMinutes: selectedStore.qrExpiryMinutes || 15,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to generate QR code.");
        return;
      }
      setGenerated(data);
      setClaimStatus("PENDING");
      setClaimedBy(null);
    } catch {
      setError("Could not reach Poinku API.");
    } finally {
      setGenerating(false);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Loading Poinku Merchant Portal...
      </div>
    );
  }

  // Step 1: Login / Register
  if (!account || !token) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12">
        <Link href="/" className="mb-6 flex items-center">
          <PoinkuLogo size="lg" />
        </Link>

        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-2xl font-black text-slate-900">
            {authMode === "login" ? "Merchant Sign In" : "Create Merchant Account"}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage your stores and generate loyalty QR vouchers.
          </p>

          {error && (
            <div className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleAuth} className="mt-6 space-y-4">
            {authMode === "register" && (
              <>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Budi Santoso"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    First Business / Store Name
                  </label>
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="Kopi Nusantara"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                  />
                </div>
              </>
            )}

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="owner@store.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Password
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting
                ? "Please wait..."
                : authMode === "login"
                  ? "Sign In"
                  : "Create Account"}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium text-slate-400">or</span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <GoogleSignInButton
            mode={authMode}
            onCredential={handleGoogleCredential}
            onError={(msg) => setError(msg)}
          />

          <button
            type="button"
            onClick={() => {
              setAuthMode(authMode === "login" ? "register" : "login");
              setError(null);
            }}
            className="mt-5 w-full text-center text-sm font-medium text-indigo-600 hover:text-indigo-700"
          >
            {authMode === "login"
              ? "Need an account? Register here"
              : "Already have an account? Sign in"}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <Link href="/" className="flex items-center">
            <PoinkuLogo size="sm" suffix="merchant" />
          </Link>
          <div className="flex items-center gap-2.5">
            {account.hasOwnerPin ? (
              unlockedOwnerPin ? (
                <button
                  onClick={() => setUnlockedOwnerPin(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                  title="Click to lock back into Staff Mode"
                >
                  <Unlock className="h-3.5 w-3.5" />
                  Owner Mode
                </button>
              ) : (
                <button
                  onClick={() => {
                    setPinInput("");
                    setPinError(null);
                    setShowOwnerModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Staff Mode • Unlock
                </button>
              )
            ) : (
              <button
                onClick={() => {
                  setPinInput("");
                  setPinError(null);
                  setShowOwnerModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                Set Owner PIN
              </button>
            )}
            <span className="hidden text-sm text-slate-600 sm:inline">
              {account.name}
            </span>
            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8">
        {showOwnerModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
              <div className="flex items-center gap-2 text-[#1E1B4B]">
                <Lock className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-black">
                  {account.hasOwnerPin ? "Unlock Owner Mode" : "Set Owner PIN"}
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500">
                {account.hasOwnerPin
                  ? "Enter your Owner PIN to edit stores, banners, promotions, or vouchers on this device."
                  : "Protect privileged settings from staff using this logged-in device with a 4–8 digit PIN."}
              </p>
              {pinError && (
                <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
                  {pinError}
                </div>
              )}
              <form onSubmit={handleOwnerPinSubmit} className="mt-4 space-y-3">
                <input
                  type="password"
                  inputMode="numeric"
                  pattern="\d{4,8}"
                  required
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value)}
                  placeholder="4–8 digit PIN"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-center text-lg tracking-widest outline-none focus:border-indigo-500"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowOwnerModal(false)}
                    className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pinBusy}
                    className="flex-1 rounded-xl bg-indigo-600 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                  >
                    {pinBusy
                      ? "..."
                      : account.hasOwnerPin
                        ? "Unlock"
                        : "Save PIN"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* Step 2: Choose Business / Store */}
        {!selectedStore ? (
          <div>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-black">Choose a Business / Store</h1>
                <p className="mt-1 text-sm text-slate-500">
                  Select which store you want to issue vouchers and points for.
                </p>
              </div>
              {ownerUnlocked ? (
                <button
                  onClick={() => setShowNewStore((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  <Plus className="h-4 w-4" />
                  Add Store
                </button>
              ) : (
                <button
                  onClick={() => {
                    setPinInput("");
                    setPinError(null);
                    setShowOwnerModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-100"
                >
                  <Lock className="h-4 w-4" />
                  Unlock to Add Store
                </button>
              )}
            </div>

            {showNewStore && (
              <form
                onSubmit={handleCreateStore}
                className="mt-6 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:flex-row"
              >
                <input
                  type="text"
                  required
                  value={newStoreName}
                  onChange={(e) => setNewStoreName(e.target.value)}
                  placeholder="Enter new store name"
                  className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  Create Store
                </button>
              </form>
            )}

            {stores.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
                <Store className="mx-auto h-10 w-10 text-slate-400" />
                <p className="mt-3 text-sm font-semibold text-slate-700">
                  No stores yet
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Click &ldquo;Add Store&rdquo; above to create your first business.
                </p>
              </div>
            ) : (
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {stores.map((store) => (
                  <button
                    key={store.id}
                    onClick={() => setSelectedStoreId(store.id)}
                    className="flex flex-col items-start rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-sm transition hover:border-indigo-400 hover:shadow-md"
                  >
                    <div
                      className="flex h-11 w-11 items-center justify-center rounded-xl text-sm font-black text-white"
                      style={{ backgroundColor: store.primaryColor || "#4F46E5" }}
                    >
                      {store.name.slice(0, 2).toUpperCase()}
                    </div>
                    <h2 className="mt-4 text-lg font-bold text-slate-900">
                      {store.name}
                    </h2>
                    <p className="mt-1 text-xs text-slate-500">
                      {store.pointSystems.length} point program(s) •{" "}
                      {store.counts.wallets} customer(s)
                    </p>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Step 3: Give Vouchers -> Generate & Show QR */
          <div>
            <button
              onClick={() => setSelectedStoreId(null)}
              className="mb-4 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
            >
              ← Switch Store
            </button>

            {/* Store Background Banner */}
            <div className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="relative h-36 w-full bg-slate-100 sm:h-44">
                {selectedStore.bannerUrl ? (
                  <img
                    src={selectedStore.bannerUrl}
                    alt={`${selectedStore.name} banner`}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-xs text-slate-400">
                    No store background banner uploaded yet
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-4">
                  <div className="text-white">
                    <p className="text-sm font-black sm:text-base">
                      {selectedStore.name}
                    </p>
                    <p className="text-[11px] text-white/80">
                      Store page background banner
                    </p>
                  </div>
                  {canManageStore ? (
                  <label className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-lg bg-white/95 px-3 py-1.5 text-xs font-semibold text-slate-800 shadow-sm hover:bg-white">
                    <ImagePlus className="h-3.5 w-3.5" />
                    {uploadingKey === `store-banner:${selectedStore.id}`
                      ? "Uploading..."
                      : "Upload Store Banner"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      disabled={uploadingKey === `store-banner:${selectedStore.id}`}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          void handleImageUpload(
                            "store-banner",
                            selectedStore.id,
                            file
                          );
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                  ) : (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-black/55 px-2.5 py-1.5 text-[11px] font-semibold text-white/90">
                      <Lock className="h-3 w-3" />
                      Owner only
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <h1 className="text-xl font-black">{selectedStore.name}</h1>
                <p className="mt-1 text-sm text-slate-500">
                  Give vouchers or points and show the generated QR code.
                </p>
                <a
                  href={`/store/${selectedStore.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-2 inline-block text-xs font-semibold text-indigo-600 underline"
                >
                  Store page: /store/{selectedStore.slug}
                </a>

                <form onSubmit={handleGenerateQr} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                      1. Reward Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setRewardType("STAMP");
                          setError(null);
                        }}
                        className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                          rewardType === "STAMP"
                            ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        Stamp (Promo-specific)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRewardType("POIN");
                          setError(null);
                        }}
                        className={`rounded-xl border px-3 py-2.5 text-sm font-semibold transition ${
                          rewardType === "POIN"
                            ? "border-orange-500 bg-orange-50 text-orange-700"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        Poin (Never expires)
                      </button>
                    </div>
                  </div>

                  {rewardType === "STAMP" ? (
                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700">
                        2. Select Stamp Promotion{" "}
                        <span className="text-red-500">*</span>
                      </label>
                      {stampPrograms.length === 0 ? (
                        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-800">
                          No active stamp promotions found for this store.
                        </p>
                      ) : (
                        <select
                          required
                          value={pointSystemId}
                          onChange={(e) => setPointSystemId(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                        >
                          <option value="">Select a stamp promotion...</option>
                          {stampPrograms.map((ps) => {
                            const linkedPromo = selectedStore.promotions?.find(
                              (p) => p.id === ps.promotionId
                            );
                            return (
                              <option key={ps.id} value={ps.id}>
                                {ps.name}
                                {linkedPromo ? ` — ${linkedPromo.title}` : ""}
                              </option>
                            );
                          })}
                        </select>
                      )}
                      <p className="mt-1 text-[11px] text-slate-500">
                        Stamps are tied to the chosen promotion and cannot be used
                        on other stamp promotions.
                      </p>
                    </div>
                  ) : (
                    poinPrograms.length > 0 && (
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          2. Poin Program
                        </label>
                        <select
                          value={pointSystemId}
                          onChange={(e) => setPointSystemId(e.target.value)}
                          className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                        >
                          {poinPrograms.map((ps) => (
                            <option key={ps.id} value={ps.id}>
                              {ps.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    )
                  )}

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      3. {rewardType === "STAMP" ? "Stamps to Give" : "Poin to Give"}
                    </label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 5].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setPoints(preset)}
                          className={`rounded-lg border px-3 py-1.5 text-sm font-semibold ${
                            points === preset
                              ? "border-indigo-600 bg-indigo-50 text-indigo-700"
                              : "border-slate-200 text-slate-600 hover:bg-slate-50"
                          }`}
                        >
                          +{preset}
                        </button>
                      ))}
                      <input
                        type="number"
                        min={1}
                        max={100}
                        value={points}
                        onChange={(e) =>
                          setPoints(Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-20 rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700">
                      Receipt / Bill Reference (Optional)
                    </label>
                    <input
                      type="text"
                      value={billReference}
                      onChange={(e) => setBillReference(e.target.value)}
                      placeholder="e.g. INV-1024"
                      className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={
                      generating || (rewardType === "STAMP" && !pointSystemId)
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                  >
                    <QrCode className="h-4 w-4" />
                    {generating
                      ? "Generating QR..."
                      : rewardType === "STAMP"
                        ? `Generate QR (+${points} ${points === 1 ? "stamp" : "stamps"})`
                        : `Generate QR (+${points} Poin)`}
                  </button>
                </form>
              </div>

              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                {!generated ? (
                  <>
                    <QrCode className="h-14 w-14 text-slate-300" />
                    <p className="mt-4 text-sm font-semibold text-slate-700">
                      No active QR code
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Choose points and generate a QR code for your customer to scan.
                    </p>
                  </>
                ) : claimStatus === "CLAIMED" ? (
                  <>
                    <CheckCircle2 className="h-16 w-16 text-emerald-500" />
                    <h2 className="mt-4 text-xl font-black text-emerald-700">
                      Points Claimed!
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      +{generated.points} points added
                      {claimedBy ? ` to ${claimedBy}` : ""}.
                    </p>
                    <button
                      onClick={() => setGenerated(null)}
                      className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                      <RefreshCw className="h-4 w-4" />
                      Issue Another Voucher
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                      Scan to claim +{generated.points}{" "}
                      {rewardType === "STAMP"
                        ? `${generated.points === 1 ? "stamp" : "stamps"}${
                            activePointSystem ? ` for ${activePointSystem.name}` : ""
                          }`
                        : "Poin"}
                    </p>
                    <img
                      src={generated.qrDataUrl}
                      alt="Poinku Voucher QR Code"
                      className="mt-4 h-64 w-64 rounded-2xl border border-slate-200 p-2"
                    />
                    <p className="mt-3 text-xs text-slate-500">
                      Bill Ref: <span className="font-mono font-semibold">{generated.billReference}</span>
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Waiting for customer to scan...
                    </p>
                    <a
                      href={`/claim/${generated.token}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-4 text-xs font-semibold text-indigo-600 underline"
                    >
                      Open temporary claim URL
                    </a>
                  </>
                )}
              </div>
            </div>

            {/* Promotions & Vouchers with Image Upload */}
            <div className="mt-8 space-y-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">
                      Promotions
                    </h2>
                    <p className="text-xs text-slate-500">
                      Create Poinku Stamp or Poinku Poin promotions for this store.
                    </p>
                  </div>
                  {canManageStore ? (
                    <button
                      type="button"
                      onClick={() => setShowNewPromo((v) => !v)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {showNewPromo ? "Cancel" : "New Promotion"}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setPinInput("");
                        setPinError(null);
                        setShowOwnerModal(true);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-100"
                    >
                      <Lock className="h-3.5 w-3.5" />
                      Unlock to Create Promotion
                    </button>
                  )}
                </div>

                {showNewPromo && canManageStore && (
                  <form
                    onSubmit={handleCreatePromotion}
                    className="mt-5 space-y-4 rounded-xl border border-indigo-100 bg-indigo-50/40 p-5"
                  >
                    <div>
                      <p className="mb-1.5 text-xs font-semibold text-slate-700">
                        Currency{" "}
                        <span className="font-normal text-slate-500">
                          (cannot be changed after creation)
                        </span>
                      </p>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setPromoType("STAMP");
                            setPromoVoucherCost(5);
                          }}
                          className={`rounded-lg border px-3 py-2 text-xs font-bold ${
                            promoType === "STAMP"
                              ? "border-indigo-600 bg-white text-indigo-700 shadow-sm"
                              : "border-slate-200 bg-transparent text-slate-600"
                          }`}
                        >
                          Poinku Stamp Promotion
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPromoType("POIN");
                            setPromoVoucherCost(25);
                          }}
                          className={`rounded-lg border px-3 py-2 text-xs font-bold ${
                            promoType === "POIN"
                              ? "border-orange-500 bg-white text-orange-700 shadow-sm"
                              : "border-slate-200 bg-transparent text-slate-600"
                          }`}
                        >
                          Poinku Poin Promotion
                        </button>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Promotion Title *
                        </label>
                        <input
                          type="text"
                          required
                          value={promoTitle}
                          onChange={(e) => setPromoTitle(e.target.value)}
                          placeholder="e.g. Weekend Coffee Stamp"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Description (optional)
                        </label>
                        <input
                          type="text"
                          value={promoDesc}
                          onChange={(e) => setPromoDesc(e.target.value)}
                          placeholder="Short promo summary"
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Start Date
                        </label>
                        <input
                          type="date"
                          required
                          value={promoStart}
                          onChange={(e) => setPromoStart(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          End Date
                        </label>
                        <input
                          type="date"
                          required
                          value={promoEnd}
                          onChange={(e) => setPromoEnd(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        />
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                          Voucher Validity
                        </label>
                        <select
                          value={promoValidityType}
                          onChange={(e) =>
                            setPromoValidityType(e.target.value as VoucherValidityType)
                          }
                          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        >
                          <option value="PROMOTION_PERIOD">
                            During promotion period
                          </option>
                          <option value="DAYS_AFTER_AWARD">
                            Days after voucher is awarded
                          </option>
                          <option value="FIXED_DATE">Until a specific date</option>
                        </select>
                      </div>
                      {promoValidityType === "DAYS_AFTER_AWARD" && (
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Days After Award
                          </label>
                          <input
                            type="number"
                            min={0}
                            value={promoVoucherValidity}
                            onChange={(e) =>
                              setPromoVoucherValidity(
                                Math.max(0, Number(e.target.value) || 0)
                              )
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                          />
                          <span className="mt-0.5 block text-[10px] text-slate-500">
                            0 = no expiry
                          </span>
                        </div>
                      )}
                      {promoValidityType === "FIXED_DATE" && (
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700">
                            Voucher Expiry Date
                          </label>
                          <input
                            type="date"
                            required
                            value={promoVoucherExpiresAt}
                            onChange={(e) => setPromoVoucherExpiresAt(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                          />
                        </div>
                      )}
                    </div>

                    <div className="border-t border-indigo-100 pt-3">
                      <p className="text-xs font-bold text-slate-700">
                        Initial Voucher (optional)
                      </p>
                      <div className="mt-2 grid gap-3 sm:grid-cols-2">
                        <input
                          type="text"
                          value={promoVoucherTitle}
                          onChange={(e) => setPromoVoucherTitle(e.target.value)}
                          placeholder="e.g. Free Americano"
                          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                        />
                        <div>
                          <input
                            type="number"
                            min={1}
                            value={promoVoucherCost}
                            onChange={(e) =>
                              setPromoVoucherCost(Math.max(1, Number(e.target.value) || 1))
                            }
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500"
                          />
                          <span className="mt-0.5 block text-[10px] text-slate-500">
                            {promoType === "STAMP" ? "Stamps needed" : "Poin needed"}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={creatingPromo}
                      className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                    >
                      {creatingPromo ? "Creating..." : "Create Promotion"}
                    </button>
                  </form>
                )}

                {(selectedStore.promotions?.length ?? 0) === 0 ? (
                  <p className="mt-4 text-xs text-slate-400">
                    No promotions yet. Click &ldquo;New Promotion&rdquo; to create your first one.
                  </p>
                ) : (
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    {selectedStore.promotions?.map((promo) => {
                      const isUploading = uploadingKey === `promotion:${promo.id}`;
                      const isEditing = editingPromoId === promo.id;
                      const isSaving = savingPromoId === promo.id;
                      const isActive = promo.isActive !== false;
                      const currency = promo.currency ?? "STAMP";
                      const currencyLabel =
                        currency === "POIN" ? "Poinku Poin" : "Poinku Stamp";
                      const promoVouchers = promo.rewards ?? [];
                      return (
                        <div
                          key={promo.id}
                          className="overflow-hidden rounded-xl border border-slate-200"
                        >
                          {promo.bannerUrl ? (
                            <img
                              src={promo.bannerUrl}
                              alt={promo.title}
                              className="h-36 w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-36 items-center justify-center bg-slate-100 text-xs text-slate-400">
                              No banner image
                            </div>
                          )}

                          <div className="space-y-3 p-4">
                            {isEditing && canManageStore ? (
                              <form
                                onSubmit={(e) => handleSavePromotion(e, promo.id)}
                                className="space-y-2.5"
                              >
                                <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-600">
                                  <Lock className="h-3 w-3 shrink-0 text-slate-400" />
                                  <span>
                                    Currency:{" "}
                                    <strong className="text-slate-900">
                                      {currencyLabel}
                                    </strong>{" "}
                                    (locked)
                                  </span>
                                </div>
                                <input
                                  type="text"
                                  required
                                  value={editPromoTitle}
                                  onChange={(e) => setEditPromoTitle(e.target.value)}
                                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-sm outline-none focus:border-indigo-500"
                                  placeholder="Promotion title"
                                />
                                <input
                                  type="text"
                                  value={editPromoDesc}
                                  onChange={(e) => setEditPromoDesc(e.target.value)}
                                  className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500"
                                  placeholder="Description (optional)"
                                />
                                <div className="grid grid-cols-2 gap-2">
                                  <input
                                    type="date"
                                    required
                                    value={editPromoStart}
                                    onChange={(e) => setEditPromoStart(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none focus:border-indigo-500"
                                  />
                                  <input
                                    type="date"
                                    required
                                    value={editPromoEnd}
                                    onChange={(e) => setEditPromoEnd(e.target.value)}
                                    className="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none focus:border-indigo-500"
                                  />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <select
                                    value={editPromoValidityType}
                                    onChange={(e) =>
                                      setEditPromoValidityType(
                                        e.target.value as VoucherValidityType
                                      )
                                    }
                                    className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs outline-none focus:border-indigo-500"
                                  >
                                    <option value="PROMOTION_PERIOD">
                                      Promotion period
                                    </option>
                                    <option value="DAYS_AFTER_AWARD">
                                      Days after award
                                    </option>
                                    <option value="FIXED_DATE">Fixed date</option>
                                  </select>
                                  {editPromoValidityType === "DAYS_AFTER_AWARD" && (
                                    <input
                                      type="number"
                                      min={0}
                                      value={editPromoValidity}
                                      onChange={(e) =>
                                        setEditPromoValidity(
                                          Math.max(0, Number(e.target.value) || 0)
                                        )
                                      }
                                      placeholder="Days (0=none)"
                                      className="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none focus:border-indigo-500"
                                    />
                                  )}
                                  {editPromoValidityType === "FIXED_DATE" && (
                                    <input
                                      type="date"
                                      required
                                      value={editPromoExpiresAt}
                                      onChange={(e) =>
                                        setEditPromoExpiresAt(e.target.value)
                                      }
                                      className="w-full rounded-lg border border-slate-300 px-2 py-1 text-xs outline-none focus:border-indigo-500"
                                    />
                                  )}
                                </div>
                                <div className="flex gap-2 pt-1">
                                  <button
                                    type="submit"
                                    disabled={isSaving}
                                    className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                                  >
                                    {isSaving ? "Saving..." : "Save Changes"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingPromoId(null)}
                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </form>
                            ) : (
                              <>
                                <div className="flex items-start justify-between gap-2">
                                  <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <p className="truncate text-sm font-bold text-slate-900">
                                        {promo.title}
                                      </p>
                                      <span
                                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                          currency === "POIN"
                                            ? "bg-orange-50 text-orange-700"
                                            : "bg-indigo-50 text-indigo-700"
                                        }`}
                                      >
                                        {currencyLabel}
                                      </span>
                                      <span
                                        className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                          isActive
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-slate-100 text-slate-500"
                                        }`}
                                      >
                                        {isActive ? "Active" : "Paused"}
                                      </span>
                                    </div>
                                    {promo.description && (
                                      <p className="mt-0.5 line-clamp-2 text-xs text-slate-500">
                                        {promo.description}
                                      </p>
                                    )}
                                    <p className="mt-1 text-[11px] text-slate-400">
                                      {promo.startAt.slice(0, 10)} → {promo.endAt.slice(0, 10)}
                                      {" • "}
                                      {promo.voucherValidityType === "PROMOTION_PERIOD"
                                        ? "Vouchers valid during promotion period"
                                        : promo.voucherValidityType === "FIXED_DATE" &&
                                            promo.voucherExpiresAt
                                          ? `Vouchers expire ${promo.voucherExpiresAt.slice(0, 10)}`
                                          : (promo.voucherValidityDays ?? 30) > 0
                                            ? `Vouchers valid ${promo.voucherValidityDays ?? 30}d after award`
                                            : "Vouchers never expire"}
                                    </p>
                                  </div>
                                </div>

                                {canManageStore ? (
                                  <div className="flex flex-wrap items-center gap-2 pt-1">
                                    <button
                                      type="button"
                                      disabled={isSaving}
                                      onClick={() => startEditPromotion(promo)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                      <Pencil className="h-3 w-3" />
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      disabled={isSaving}
                                      onClick={() =>
                                        handleTogglePromotion(promo.id, !isActive)
                                      }
                                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                                    >
                                      {isActive ? "Pause" : "Activate"}
                                    </button>
                                    <label className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                                      <ImagePlus className="h-3 w-3" />
                                      {isUploading ? "Uploading..." : "Banner"}
                                      <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        className="hidden"
                                        disabled={isUploading}
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file)
                                            void handleImageUpload(
                                              "promotion",
                                              promo.id,
                                              file
                                            );
                                          e.target.value = "";
                                        }}
                                      />
                                    </label>
                                    <button
                                      type="button"
                                      disabled={isSaving}
                                      onClick={() =>
                                        handleDeletePromotion(promo.id, promo.title)
                                      }
                                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
                                    >
                                      <Trash2 className="h-3 w-3" />
                                      Delete
                                    </button>
                                  </div>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                                    <Lock className="h-3 w-3" />
                                    Owner only to edit
                                  </span>
                                )}
                              </>
                            )}

                            {/* Nested Vouchers strictly belonging to this Promotion */}
                            <div className="border-t border-slate-200 pt-3">
                              <div className="mb-2 flex items-center justify-between">
                                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-700">
                                  <Ticket className="h-3.5 w-3.5 text-indigo-600" />
                                  Vouchers ({promoVouchers.length})
                                </span>
                                {canManageStore && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (addingVoucherPromoId === promo.id) {
                                        setAddingVoucherPromoId(null);
                                      } else {
                                        setAddingVoucherPromoId(promo.id);
                                        setNewVoucherTitle("");
                                        setNewVoucherCost(currency === "POIN" ? 25 : 5);
                                      }
                                    }}
                                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-700"
                                  >
                                    <Plus className="h-3 w-3" />
                                    {addingVoucherPromoId === promo.id
                                      ? "Cancel"
                                      : "Add Voucher"}
                                  </button>
                                )}
                              </div>

                              {addingVoucherPromoId === promo.id && canManageStore && (
                                <form
                                  onSubmit={(e) => handleAddVoucher(e, promo.id)}
                                  className="mb-3 space-y-2 rounded-lg border border-indigo-100 bg-indigo-50/40 p-2.5"
                                >
                                  <input
                                    type="text"
                                    required
                                    value={newVoucherTitle}
                                    onChange={(e) => setNewVoucherTitle(e.target.value)}
                                    placeholder="Voucher title"
                                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs outline-none focus:border-indigo-500"
                                  />
                                  <div>
                                    <input
                                      type="number"
                                      min={1}
                                      value={newVoucherCost}
                                      onChange={(e) =>
                                        setNewVoucherCost(
                                          Math.max(1, Number(e.target.value) || 1)
                                        )
                                      }
                                      className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs"
                                    />
                                    <span className="text-[10px] text-slate-500">
                                      {currency === "POIN"
                                        ? "Poin needed"
                                        : "Stamps needed"}
                                      {" "}• validity follows promotion
                                    </span>
                                  </div>
                                  <button
                                    type="submit"
                                    disabled={savingVoucherId === promo.id}
                                    className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
                                  >
                                    {savingVoucherId === promo.id
                                      ? "Adding..."
                                      : "Save Voucher"}
                                  </button>
                                </form>
                              )}

                              {promoVouchers.length === 0 ? (
                                <p className="text-[11px] text-slate-400">
                                  No vouchers yet in this promotion.
                                </p>
                              ) : (
                                <div className="space-y-2">
                                  {promoVouchers.map((voucher) => {
                                    const vUploading =
                                      uploadingKey === `reward:${voucher.id}`;
                                    const vEditing = editingVoucherId === voucher.id;
                                    return (
                                      <div
                                        key={voucher.id}
                                        className="rounded-lg border border-slate-200 bg-slate-50 p-2.5"
                                      >
                                        {vEditing && canManageStore ? (
                                          <form
                                            onSubmit={(e) =>
                                              handleSaveVoucher(e, voucher.id)
                                            }
                                            className="space-y-2"
                                          >
                                            <input
                                              type="text"
                                              required
                                              value={editVoucherTitle}
                                              onChange={(e) =>
                                                setEditVoucherTitle(e.target.value)
                                              }
                                              className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                                            />
                                            <div>
                                              <input
                                                type="number"
                                                min={1}
                                                value={editVoucherCost}
                                                onChange={(e) =>
                                                  setEditVoucherCost(
                                                    Math.max(
                                                      1,
                                                      Number(e.target.value) || 1
                                                    )
                                                  )
                                                }
                                                className="w-full rounded-md border border-slate-300 bg-white px-2 py-1 text-xs"
                                              />
                                              <span className="text-[10px] text-slate-500">
                                                {currency === "POIN"
                                                  ? "Poin needed"
                                                  : "Stamps needed"}
                                              </span>
                                            </div>
                                            <div className="flex gap-2">
                                              <button
                                                type="submit"
                                                disabled={
                                                  savingVoucherId === voucher.id
                                                }
                                                className="rounded-md bg-indigo-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                                              >
                                                Save
                                              </button>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  setEditingVoucherId(null)
                                                }
                                                className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600"
                                              >
                                                Cancel
                                              </button>
                                            </div>
                                          </form>
                                        ) : (
                                          <div className="flex items-center gap-3">
                                            {voucher.imageUrl ? (
                                              <img
                                                src={voucher.imageUrl}
                                                alt={voucher.title}
                                                className="h-12 w-12 shrink-0 rounded-lg object-cover"
                                              />
                                            ) : (
                                              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-[9px] text-slate-400">
                                                No img
                                              </div>
                                            )}
                                            <div className="min-w-0 flex-1">
                                              <p className="truncate text-xs font-bold text-slate-900">
                                                {voucher.title}
                                              </p>
                                              <p className="text-[11px] font-semibold text-indigo-600">
                                                {voucher.pointsCost}{" "}
                                                {currency === "POIN"
                                                  ? "Poin"
                                                  : "Stamp"}
                                              </p>
                                              {canManageStore && (
                                                <div className="mt-1 flex flex-wrap items-center gap-2">
                                                  <button
                                                    type="button"
                                                    onClick={() => {
                                                      setEditingVoucherId(
                                                        voucher.id
                                                      );
                                                      setEditVoucherTitle(
                                                        voucher.title
                                                      );
                                                      setEditVoucherCost(
                                                        voucher.pointsCost
                                                      );
                                                    }}
                                                    className="text-[10px] font-semibold text-slate-600 hover:text-indigo-600"
                                                  >
                                                    Edit
                                                  </button>
                                                  <label className="cursor-pointer text-[10px] font-semibold text-slate-600 hover:text-indigo-600">
                                                    {vUploading
                                                      ? "Uploading..."
                                                      : "Image"}
                                                    <input
                                                      type="file"
                                                      accept="image/jpeg,image/png,image/webp"
                                                      className="hidden"
                                                      disabled={vUploading}
                                                      onChange={(e) => {
                                                        const file =
                                                          e.target.files?.[0];
                                                        if (file)
                                                          void handleImageUpload(
                                                            "reward",
                                                            voucher.id,
                                                            file
                                                          );
                                                        e.target.value = "";
                                                      }}
                                                    />
                                                  </label>
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      handleDeleteVoucher(
                                                        voucher.id,
                                                        voucher.title
                                                      )
                                                    }
                                                    className="text-[10px] font-semibold text-red-600 hover:text-red-700"
                                                  >
                                                    Delete
                                                  </button>
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
