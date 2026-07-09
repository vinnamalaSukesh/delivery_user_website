"use client";

import api from "@/components/request";
import { useQuery } from "@tanstack/react-query";
import { Loader2, Wallet, Plus, ArrowRightLeft, Clock, AlertCircle, UserRound, ShoppingBag, ShoppingCart, Gift, Tag } from "lucide-react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth";
import { useTranslations } from "next-intl";

export default function WalletPage() {
	const { user } = useAuthStore();
	const t = useTranslations("wallet");

	const {
		data: wallet,
		isLoading,
		isError,
		refetch,
	} = useQuery({
		queryKey: ["wallet-balance"],
		queryFn: async () => {
			const res = await api.get("/coupons/wallet");
			return res.data;
		},
		staleTime: 1000 * 60 * 2, // 2 minutes
		retry: 1,
	});

	if (isLoading) {
		return (
			<div className="min-h-screen bg-gray-50 dark:bg-slate-950 pt-24 px-4 flex items-center justify-center">
				<div className="flex items-center gap-3 text-gray-700 dark:text-gray-200">
					<Loader2 className="w-5 h-5 animate-spin" />
					<span>{t("loadingWallet")}</span>
				</div>
			</div>
		);
	}

	if (isError) {
		return (
			<div className="min-h-screen bg-gray-50 dark:bg-slate-950 pt-24 px-4 flex items-center justify-center">
				<div className="w-full max-w-lg rounded-2xl border border-red-200 dark:border-red-900/40 bg-white dark:bg-slate-900 p-6">
					<div className="flex items-start gap-3 text-red-600 dark:text-red-400">
						<AlertCircle className="w-5 h-5 mt-0.5" />
						<div>
							<p className="font-semibold">{t("unableToLoad")}</p>
							<p className="text-sm mt-1 text-red-500 dark:text-red-300">
								{t("tryAgainLater")}
							</p>
						</div>
					</div>
					<div className="mt-5 flex gap-3">
						<button
							onClick={() => refetch()}
							className="rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-semibold text-white dark:text-slate-900"
						>
							{t("retry")}
						</button>
					</div>
				</div>
			</div>
		);
	}

	return (
		<main className="min-h-screen bg-gray-50 dark:bg-slate-950 pt-24 pb-10 px-4 transition-colors duration-300">
			<div className="container mx-auto max-w-5xl">
				<div className="mb-6">
					<h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
						<Wallet className="w-6 h-6 text-brand-600" />
						{t("title")}
					</h1>
					<p className="mt-1 text-sm text-gray-600 dark:text-gray-300">
						{t("subtitle")}
					</p>
				</div>

				<div className="flex flex-col md:flex-row gap-6">
					{/* Sidebar */}
					<div className="w-full md:w-64 shrink-0">
						<div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-hidden">
							<div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-slate-800/30">
								<p className="font-semibold text-gray-900 dark:text-white truncate">{user?.name || t("defaultUserName")}</p>
								<p className="text-xs text-gray-500 dark:text-gray-400 truncate">+91 {user?.phone}</p>
							</div>
							<nav className="flex flex-col p-2 gap-1">
								{[
									{ href: "/profile", label: t("nav.profile"), icon: UserRound },
									{ href: "/food/orders", label: t("nav.orders"), icon: ShoppingBag },
									{ href: "/food/checkout", label: t("nav.cart"), icon: ShoppingCart },
									{ href: "/wallet", label: t("nav.wallet"), icon: Wallet, active: true },
									{ href: "/coupons", label: t("nav.couponsGiftCards"), icon: Gift },
									{ href: "/offers", label: t("nav.offers"), icon: Tag },
								].map(link => (
									<Link key={link.href} href={link.href} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${link.active ? 'bg-brand-50 text-brand-600 dark:bg-brand-900/20 dark:text-brand-400 font-medium' : 'text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'}`}>
										<link.icon className="w-4 h-4" />
										<span className="text-sm">{link.label}</span>
									</Link>
								))}
							</nav>
						</div>
					</div>

					{/* Main Content */}
					<div className="flex-1 space-y-6">
						{/* Balance Card */}
						<div className="bg-gradient-to-br from-brand-600 to-brand-800 rounded-2xl p-6 sm:p-8 text-white shadow-xl shadow-brand-900/20 relative overflow-hidden">
							{/* Background Decoration */}
							<div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
								<Wallet className="w-32 h-32 transform rotate-12" />
							</div>
							
							<div className="relative z-10">
								<p className="text-brand-100 font-medium mb-1">{t("availableBalance")}</p>
								<h2 className="text-4xl sm:text-5xl font-bold tracking-tight">
									₹{(wallet?.balance || 0).toFixed(2)}
								</h2>

								<div className="mt-8 flex flex-wrap gap-3">
									<button className="flex items-center gap-2 bg-white text-brand-700 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-brand-50 transition-colors">
										<Plus className="w-4 h-4" /> {t("addMoney")}
									</button>
									<button className="flex items-center gap-2 bg-brand-700/50 hover:bg-brand-700/70 text-white px-5 py-2.5 rounded-xl font-semibold text-sm transition-colors border border-brand-500/50">
										<ArrowRightLeft className="w-4 h-4" /> {t("transfer")}
									</button>
								</div>
							</div>
						</div>

						{/* Transactions Placeholder */}
						<div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6">
							<h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">{t("recentTransactions")}</h3>
							<div className="flex flex-col items-center justify-center py-12 text-center border-2 border-dashed border-gray-100 dark:border-gray-800 rounded-xl">
								<Clock className="w-12 h-12 text-gray-300 dark:text-gray-600 mb-3" />
								<p className="text-gray-500 dark:text-gray-400 font-medium">{t("noRecentTransactions")}</p>
								<p className="text-sm text-gray-400 dark:text-gray-500 mt-1">{t("walletActivityHint")}</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</main>
	);
}
