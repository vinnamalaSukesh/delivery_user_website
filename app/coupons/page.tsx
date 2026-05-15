"use client";

import api from "@/components/request";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Gift, TicketPercent, Wallet, Loader2, CheckCircle2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

type Coupon = {
	_id?: string;
	code: string;
	type?: string;
	discount_type?: string;
	discount_value?: number;
	min_order_value?: number;
	max_discount_amount?: number | null;
	end_date?: string;
};

type GiftCardItem = {
	_id: string;
	code: string;
	amount: number;
	is_redeemed: boolean;
	created_at?: string;
	expiry_date?: string;
};

type WalletData = {
	balance: number;
};

export default function CouponsPage() {
	const [giftAmount, setGiftAmount] = useState<string>("500");
	const [redeemGiftId, setRedeemGiftId] = useState<string>("");

	const {
		data: coupons = [],
		isLoading: isCouponsLoading,
		refetch: refetchCoupons,
	} = useQuery<Coupon[]>({
		queryKey: ["coupons-available"],
		queryFn: async () => {
			const res = await api.post("/coupons/available", {});
			return Array.isArray(res.data) ? res.data : [];
		},
		staleTime: 1000 * 60 * 2,
		gcTime: 1000 * 60 * 5,
	});

	const {
		data: giftCards = [],
		isLoading: isGiftCardsLoading,
		refetch: refetchGiftCards,
	} = useQuery<GiftCardItem[]>({
		queryKey: ["gift-cards"],
		queryFn: async () => {
			const res = await api.get("/coupons/gift-cards");
			return Array.isArray(res.data) ? res.data : [];
		},
		staleTime: 1000 * 60,
		gcTime: 1000 * 60 * 5,
	});

	const {
		data: wallet,
		isLoading: isWalletLoading,
		refetch: refetchWallet,
	} = useQuery<WalletData>({
		queryKey: ["wallet-balance"],
		queryFn: async () => {
			const res = await api.get("/coupons/wallet");
			return res.data;
		},
		staleTime: 1000 * 60,
		gcTime: 1000 * 60 * 5,
	});

	const buyGiftCard = useMutation({
		mutationFn: async (amount: number) => {
			const res = await api.post("/coupons/buy-gift-card", { amount });
			return res.data;
		},
		onSuccess: () => {
			toast.success("Gift card purchased successfully");
			refetchGiftCards();
		},
		onError: (err: any) => {
			toast.error(err?.error || err?.message || "Failed to buy gift card");
		},
	});

	const redeemGiftCard = useMutation({
		mutationFn: async (giftCardId: string) => {
			const res = await api.post("/coupons/redeem-gift-card", { gift_card_id: giftCardId });
			return res.data;
		},
		onSuccess: () => {
			toast.success("Gift card redeemed successfully");
			setRedeemGiftId("");
			refetchGiftCards();
			refetchWallet();
			refetchCoupons();
		},
		onError: (err: any) => {
			toast.error(err?.error || err?.message || "Failed to redeem gift card");
		},
	});

	const availableGiftCards = useMemo(
		() => giftCards.filter((card) => !card.is_redeemed),
		[giftCards]
	);

	const handleBuyGiftCard = () => {
		const amount = Number(giftAmount);
		if (!Number.isFinite(amount) || amount <= 0) {
			toast.error("Please enter a valid amount");
			return;
		}
		buyGiftCard.mutate(amount);
	};

	const handleRedeemGiftCard = () => {
		if (!redeemGiftId.trim()) {
			toast.error("Please enter a gift card id");
			return;
		}
		redeemGiftCard.mutate(redeemGiftId.trim());
	};

	return (
		<main className="min-h-screen mx-auto bg-gray-50 dark:bg-slate-950 pt-24 pb-10 px-4 sm:px-6 lg:px-10 xl:px-16">
			<div className="mx-auto w-full space-y-6">
				<section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6 lg:p-8">
					<div className="flex items-center gap-2 mb-4">
						<Wallet className="w-5 h-5 text-brand-600" />
						<h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Coupons & Gift Cards</h1>
					</div>

					<div className="rounded-xl bg-brand-50 dark:bg-brand-900/20 border border-brand-100 dark:border-brand-900/50 p-4 sm:p-5">
						<p className="text-xs text-brand-700 dark:text-brand-300">Wallet Balance</p>
						<p className="text-2xl sm:text-3xl font-bold text-brand-900 dark:text-brand-100 mt-1">
							{isWalletLoading ? "Loading..." : `Rs. ${Number(wallet?.balance || 0).toFixed(2)}`}
						</p>
					</div>
				</section>

				<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
					<section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6 lg:p-8 h-fit">
					<div className="flex items-center gap-2 mb-4">
						<Gift className="w-5 h-5 text-brand-600" />
						<h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Buy Gift Card</h2>
					</div>

					<div className="flex flex-col gap-3">
						<input
							value={giftAmount}
							onChange={(e) => setGiftAmount(e.target.value)}
							type="number"
							min="1"
							className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-brand-500 dark:focus:ring-brand-600 outline-none transition"
							placeholder="Enter amount"
						/>
						<button
							type="button"
							onClick={handleBuyGiftCard}
							disabled={buyGiftCard.isPending}
							className="rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white px-4 py-3 text-sm font-semibold transition-colors"
						>
							{buyGiftCard.isPending ? "Buying..." : "Buy Gift Card"}
						</button>
					</div>

					<div className="mt-6">
						<h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 mb-3">Redeem Gift Card</h3>
						<div className="flex flex-col gap-3">
							<input
								value={redeemGiftId}
								onChange={(e) => setRedeemGiftId(e.target.value)}
								className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 px-4 py-3 text-sm text-gray-900 dark:text-gray-100 focus:ring-2 focus:ring-brand-500 dark:focus:ring-brand-600 outline-none transition"
								placeholder="Enter gift card id"
							/>
							<button
								type="button"
								onClick={handleRedeemGiftCard}
								disabled={redeemGiftCard.isPending}
								className="rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white disabled:opacity-50 text-white px-4 py-3 text-sm font-semibold transition-colors"
							>
								{redeemGiftCard.isPending ? "Redeeming..." : "Redeem"}
							</button>
						</div>
					</div>
					</section>

					<section className="lg:col-span-1 xl:col-span-2 bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6 lg:p-8">
						<div className="flex items-center gap-2 mb-4">
							<CheckCircle2 className="w-5 h-5 text-brand-600" />
							<h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">My Gift Cards</h2>
						</div>

						{isGiftCardsLoading ? (
							<div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
								<Loader2 className="w-4 h-4 animate-spin" /> Loading gift cards...
							</div>
						) : giftCards.length === 0 ? (
							<p className="text-sm text-gray-500 dark:text-gray-400">You have not purchased any gift cards yet.</p>
						) : (
							<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
								{giftCards.map((card) => (
									<div key={card._id} className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 flex flex-col gap-2 hover:border-brand-300 dark:hover:border-brand-700 transition-colors">
										<div>
											<p className="text-xs text-gray-500 dark:text-gray-400">Gift Card Code</p>
											<p className="font-bold text-gray-900 dark:text-white break-all text-sm sm:text-base">{card.code}</p>
											<p className="text-sm text-gray-600 dark:text-gray-300 mt-1">Amount: Rs. {card.amount}</p>
										</div>
										<span
											className={`inline-flex w-fit px-2.5 py-1 rounded-full text-xs font-semibold ${
												card.is_redeemed
													? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300"
													: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300"
											}`}
										>
											{card.is_redeemed ? "Redeemed" : "Available"}
										</span>
									</div>
								))}
							</div>
						)}

						{availableGiftCards.length > 0 && (
							<div className="mt-4 text-xs text-gray-500 dark:text-gray-400">
								Tip: Copy one available gift card id and redeem it above.
							</div>
						)}
					</section>
				</div>

				<section className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6 lg:p-8">
					<div className="flex items-center gap-2 mb-4">
						<TicketPercent className="w-5 h-5 text-brand-600" />
						<h2 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white">Available Coupons</h2>
					</div>

					{isCouponsLoading ? (
						<div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
							<Loader2 className="w-4 h-4 animate-spin" /> Loading coupons...
						</div>
					) : coupons.length === 0 ? (
						<p className="text-sm text-gray-500 dark:text-gray-400">No coupons available right now.</p>
					) : (
						<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4">
							{coupons.map((coupon, idx) => (
								<div key={coupon._id || `${coupon.code}-${idx}`} className="rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:border-brand-300 dark:hover:border-brand-700 transition-colors">
									<p className="text-xs text-gray-500 dark:text-gray-400">Code</p>
									<p className="text-lg font-extrabold text-brand-700 dark:text-brand-300 tracking-wide break-all">{coupon.code}</p>
									<p className="text-sm mt-2 text-gray-700 dark:text-gray-300">
										{coupon.discount_type || "DISCOUNT"}: {coupon.discount_value ?? 0}
									</p>
									<p className="text-xs mt-1 text-gray-500 dark:text-gray-400">
										Min order: Rs. {coupon.min_order_value ?? 0}
										{coupon.max_discount_amount ? ` | Max: Rs. ${coupon.max_discount_amount}` : ""}
									</p>
								</div>
							))}
						</div>
					)}
				</section>
			</div>
		</main>
	);
}

