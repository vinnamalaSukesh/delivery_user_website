"use client";

import api from "@/components/request";
import { useAuthStore } from "@/store/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { AlertCircle, Loader2, Save, UserRound, Edit, X, ShoppingBag, ShoppingCart, Wallet, Gift, Tag } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";

type CustomerProfile = {
	_id: string;
	name?: string | null;
	email?: string | null;
	phone: string;
	profile_pic?: string | null;
};

type ProfileForm = {
	name: string;
	email: string;
};

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ProfilePage() {
	const t = useTranslations("profile");
	const { setUser } = useAuthStore();
	const [form, setForm] = useState<ProfileForm>({ name: "", email: "" });
	const [isEditing, setIsEditing] = useState(false);

	const {
		data: profile,
		isLoading,
		isError,
		refetch,
		error,
	} = useQuery<CustomerProfile>({
		queryKey: ["customer-profile"],
		queryFn: async () => {
			const res = await api.get("/auth/customer/profile");
			return res.data;
		},
		staleTime: 1000 * 60 * 5,
		gcTime: 1000 * 60 * 10,
		retry: 1,
	});

	useEffect(() => {
		if (!profile) return;
		setForm({
			name: profile.name || "",
			email: profile.email || "",
		});
		setUser({
			_id: profile._id,
			name: profile.name || "",
			email: profile.email || "",
			phone: profile.phone,
			is_active: true,
			roles: ["customer"],
			restaurant_id: null,
		});
	}, [profile, setUser]);

	const updateProfile = useMutation({
		mutationFn: async () => {
			if (!profile?._id) throw new Error(t("missingProfileId"));

			const payload = {
				user_id: profile._id,
				name: form.name.trim() || null,
				email: form.email.trim() || null,
			};

			const res = await api.put("/auth/update", payload);
			return res.data;
		},
		onSuccess: () => {
			setUser({
				_id: profile?._id || "",
				name: form.name.trim(),
				email: form.email.trim(),
				phone: profile?.phone || "",
				is_active: true,
				roles: ["customer"],
				restaurant_id: null,
			});
			toast.success(t("updateSuccess"));
			refetch();
			setIsEditing(false);
		},
		onError: (err: any) => {
			const msg =
				typeof err === "string"
					? err
					: err?.error || err?.message || t("updateFailed");
			toast.error(msg);
		},
	});

	const hasChanges = useMemo(() => {
		if (!profile) return false;
		return (profile.name || "") !== form.name || (profile.email || "") !== form.email;
	}, [profile, form]);

	const isEmailValid = useMemo(() => {
		const value = form.email.trim();
		if (!value) return true;
		return emailRegex.test(value);
	}, [form.email]);

	const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!isEmailValid) {
			toast.error(t("invalidEmailToast"));
			return;
		}
		if (!hasChanges) {
			toast.message(t("noChangesToSave"));
			return;
		}
		updateProfile.mutate();
	};

	if (isLoading) {
		return (
			<div className="min-h-screen bg-gray-50 dark:bg-slate-950 pt-24 px-4 flex items-center justify-center">
				<div className="flex items-center gap-3 text-gray-700 dark:text-gray-200">
					<Loader2 className="w-5 h-5 animate-spin" />
					<span>{t("loadingProfile")}</span>
				</div>
			</div>
		);
	}

	if (isError || !profile) {
		return (
			<div className="min-h-screen bg-gray-50 dark:bg-slate-950 pt-24 px-4 flex items-center justify-center">
				<div className="w-full max-w-lg rounded-2xl border border-red-200 dark:border-red-900/40 bg-white dark:bg-slate-900 p-6">
					<div className="flex items-start gap-3 text-red-600 dark:text-red-400">
						<AlertCircle className="w-5 h-5 mt-0.5" />
						<div>
							<p className="font-semibold">{t("unableToLoad")}</p>
							<p className="text-sm mt-1 text-red-500 dark:text-red-300">
								{(error as any)?.error || t("loginAndTryAgain")}
							</p>
						</div>
					</div>
					<div className="mt-5 flex gap-3">
						<button
							type="button"
							onClick={() => refetch()}
							className="rounded-lg bg-slate-900 dark:bg-slate-100 px-4 py-2 text-sm font-semibold text-white dark:text-slate-900"
						>
							{t("retry")}
						</button>
						<Link
							href="/"
							className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200"
						>
							{t("backToHome")}
						</Link>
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
						<UserRound className="w-6 h-6 text-brand-600" />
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
								<p className="font-semibold text-gray-900 dark:text-white truncate">{profile.name || t("defaultUserName")}</p>
								<p className="text-xs text-gray-500 dark:text-gray-400 truncate">+91 {profile.phone}</p>
							</div>
							<nav className="flex flex-col p-2 gap-1">
								{[
									{ href: "/profile", label: t("nav.profile"), icon: UserRound, active: true },
									{ href: "/food/orders", label: t("nav.orders"), icon: ShoppingBag },
									{ href: "/food/checkout", label: t("nav.cart"), icon: ShoppingCart },
									{ href: "/wallet", label: t("nav.wallet"), icon: Wallet },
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
					<div className="flex-1">
						<div className="bg-white dark:bg-slate-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 sm:p-6">
							<div className="flex justify-between items-center mb-6">
								<h2 className="text-lg font-bold text-gray-900 dark:text-white">{t("profileDetails")}</h2>
								{!isEditing ? (
									<button onClick={() => setIsEditing(true)} className="flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700 bg-brand-50 hover:bg-brand-100 dark:bg-brand-900/20 dark:text-brand-400 dark:hover:bg-brand-900/40 px-3 py-1.5 rounded-lg transition-colors">
										<Edit className="w-4 h-4" /> {t("edit")}
									</button>
								) : (
									<button onClick={() => {
										setIsEditing(false);
										setForm({ name: profile.name || "", email: profile.email || "" });
									}} className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 px-3 py-1.5 rounded-lg transition-colors">
										<X className="w-4 h-4" /> {t("cancel")}
									</button>
								)}
							</div>

							{!isEditing ? (
								<div className="space-y-6">
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
										<div>
											<p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{t("phoneNumber")}</p>
											<p className="text-base text-gray-900 dark:text-gray-100 font-medium">+91 {profile.phone}</p>
										</div>
										<div>
											<p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{t("name")}</p>
											<p className="text-base text-gray-900 dark:text-gray-100 font-medium">{profile.name || t("notProvided")}</p>
										</div>
										<div className="sm:col-span-2">
											<p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{t("email")}</p>
											<p className="text-base text-gray-900 dark:text-gray-100 font-medium">{profile.email || t("notProvided")}</p>
										</div>
									</div>
								</div>
							) : (
								<form onSubmit={handleSubmit} className="space-y-5">
									<div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
										<div>
											<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t("phoneNumber")}</label>
											<div className="relative">
												<span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400 text-sm font-medium">+91</span>
												<input
													value={profile.phone}
													disabled
													className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-slate-800 pl-10 pr-3.5 py-2.5 text-sm text-gray-500 dark:text-gray-400 cursor-not-allowed"
												/>
											</div>
										</div>

										<div>
											<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t("name")}</label>
											<input
												value={form.name}
												onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
												placeholder={t("namePlaceholder")}
												className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500"
											/>
										</div>
									</div>

									<div>
										<label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">{t("email")}</label>
										<input
											type="email"
											value={form.email}
											onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
											placeholder={t("emailPlaceholder")}
											className="w-full rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm text-gray-900 dark:text-gray-100 outline-none focus:ring-2 focus:ring-brand-500/40 focus:border-brand-500"
										/>
										{!isEmailValid && (
											<p className="mt-1.5 text-xs text-red-600 dark:text-red-400">{t("invalidEmailInline")}</p>
										)}
									</div>

									<div className="pt-2 flex justify-end">
										<button
											type="submit"
											disabled={updateProfile.isPending || !hasChanges || !isEmailValid}
											className="inline-flex items-center gap-2 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-5 py-2.5 text-sm font-semibold transition-colors"
										>
											{updateProfile.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
											{t("saveChanges")}
										</button>
									</div>
								</form>
							)}
						</div>
					</div>
				</div>
			</div>
		</main>
	);
}
