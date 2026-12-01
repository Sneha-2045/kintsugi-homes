import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime, r as useQueryClient, t as useQuery } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { t as supabase } from "./client-ThZTvqCV.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { Lt as ArrowUpRight, Ut as ArrowDownLeft, m as Sparkles, pt as Clock3, rt as Gift } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rewards-CrcsYpjl.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var rewards = [
	{
		name: "Rent discount",
		points: 500,
		detail: "$5 off your next rent payment"
	},
	{
		name: "Cashback",
		points: 1e3,
		detail: "$10 cashback to your account"
	},
	{
		name: "Gift card",
		points: 2e3,
		detail: "A $20 gift card of your choice"
	},
	{
		name: "Exclusive offer",
		points: 500,
		detail: "Unlock a curated tenant offer"
	}
];
function RewardsPage() {
	const [message, setMessage] = (0, import_react.useState)("");
	const queryClient = useQueryClient();
	const { data: transactions = [], isPending, error } = useQuery({
		queryKey: ["rent-reward-transactions"],
		queryFn: async () => {
			const { data, error } = await supabase.from("rent_reward_transactions").select("id,kind,points,description,created_at").order("created_at", { ascending: false });
			if (error) throw error;
			return data;
		}
	});
	const balance = transactions.reduce((total, row) => total + (row.kind === "earned" ? row.points : -row.points), 0);
	async function redeem(name, points) {
		setMessage("");
		const { error } = await supabase.rpc("redeem_rent_reward", {
			p_reward: name,
			p_points: points
		});
		if (error) {
			setMessage(error.message.includes("Not enough") ? "You need more points for this reward." : "We couldn’t redeem this reward. Please try again.");
			return;
		}
		setMessage(`${name} redeemed. Your reward is on its way!`);
		await queryClient.invalidateQueries({ queryKey: ["rent-reward-transactions"] });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: "Rent Rewards",
		description: "Your on-time payments deserve rewards.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-6xl space-y-8 pb-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-blue-950 to-teal-900 p-7 text-white shadow-xl sm:p-10",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -right-12 -top-16 h-64 w-64 rounded-full bg-teal-300/15 blur-2xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative grid gap-8 md:grid-cols-[1fr_auto] md:items-center",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-amber-300" }), " TENANT REWARDS"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "max-w-xl text-3xl font-bold tracking-tight sm:text-4xl",
								children: "Pay Rent, Earn Rewards!"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 max-w-lg text-sm leading-6 text-blue-100",
								children: "Your On-Time Payments Deserve Rewards. Earn points every time your rent payment is confirmed."
							})
						] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-52 rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-blue-100",
									children: "Available balance"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-4xl font-bold",
									children: [
										isPending ? "—" : balance.toLocaleString(),
										" ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-base font-medium text-teal-200",
											children: "pts"
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-blue-100",
									children: "Ready to use on a reward"
								})
							]
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-8 lg:grid-cols-[1.05fr_.95fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-5 sm:p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-5 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-bold text-foreground",
									children: "Ways to redeem"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: "Choose a reward that works for you."
								})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Gift, { className: "h-6 w-6 text-teal-600" })]
							}),
							message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "status",
								className: "mb-4 rounded-xl bg-teal-50 p-3 text-sm text-teal-900",
								children: message
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: rewards.map((reward) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
									className: "flex flex-col rounded-xl border border-border p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-foreground",
											children: reward.name
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 min-h-10 text-sm text-muted-foreground",
											children: reward.detail
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-4 flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-800",
												children: [reward.points.toLocaleString(), " pts"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
												size: "sm",
												variant: "outline",
												disabled: balance < reward.points,
												onClick: () => redeem(reward.name, reward.points),
												children: "Redeem"
											})]
										})
									]
								}, reward.name))
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-border bg-card p-5 sm:p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xl font-bold text-foreground",
									children: "Your points history"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm text-muted-foreground",
									children: "Every reward earned and redeemed, all in one place."
								})]
							}),
							error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "rounded-lg bg-destructive/10 p-3 text-sm text-destructive",
								children: "Rewards history is temporarily unavailable."
							}),
							isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "py-8 text-center text-sm text-muted-foreground",
								children: "Loading your rewards…"
							}),
							!isPending && !error && transactions.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-xl bg-muted/50 px-4 py-8 text-center",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, { className: "mx-auto h-7 w-7 text-muted-foreground" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 font-medium text-foreground",
										children: "Your rewards journey starts here"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm text-muted-foreground",
										children: "Points will appear after your first confirmed rent payment."
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
								className: "divide-y divide-border",
								children: transactions.map((row) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "flex items-center gap-3 py-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: `grid h-10 w-10 shrink-0 place-items-center rounded-full ${row.kind === "earned" ? "bg-emerald-50 text-emerald-700" : "bg-blue-50 text-blue-700"}`,
											children: row.kind === "earned" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDownLeft, { className: "h-5 w-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-5 w-5" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "min-w-0 flex-1",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "truncate text-sm font-semibold text-foreground",
												children: row.description
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "text-xs text-muted-foreground",
												children: new Date(row.created_at).toLocaleDateString(void 0, {
													month: "short",
													day: "numeric",
													year: "numeric"
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: `shrink-0 text-sm font-bold ${row.kind === "earned" ? "text-emerald-700" : "text-foreground"}`,
											children: [
												row.kind === "earned" ? "+" : "−",
												row.points.toLocaleString(),
												" pts"
											]
										})
									]
								}, row.id))
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "rounded-2xl border border-border bg-muted/30 p-5 sm:p-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold text-foreground",
						children: "How Rent Rewards work"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-3 grid gap-3 text-sm leading-6 text-muted-foreground sm:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "1 point per rent currency unit."
							}), " Points are added automatically when a rent payment is confirmed as successful."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "One reward per payment."
							}), " Payment references are unique, so payment confirmation retries never add duplicate points."] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", {
								className: "text-foreground",
								children: "Redeem from your balance."
							}), " Choose any available reward above. Points are deducted as soon as redemption succeeds."] })
						]
					})]
				})
			]
		})
	});
}
//#endregion
export { RewardsPage as component };
