import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { A as Plane, Pt as BadgePercent, Q as Hotel, Rt as ArrowRight, U as LockKeyhole, Vt as ArrowDown, _t as ChevronRight, bt as Check, l as Ticket, m as Sparkles, mt as CircleDollarSign, pt as Clock3, r as WalletCards, rt as Gift } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rent-rewards-DeNyywPQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var rewards = [
	{
		icon: BadgePercent,
		title: "Rent Discounts",
		text: "Use your points toward savings on a future rent payment.",
		style: "from-blue-500/20 to-cyan-400/5",
		accent: "text-sky-300",
		image: "photo-1600585154340-be6161a56a0c"
	},
	{
		icon: CircleDollarSign,
		title: "Cashback",
		text: "Redeem points for cashback benefits.",
		style: "from-emerald-500/20 to-teal-400/5",
		accent: "text-emerald-300",
		image: "photo-1579621970563-ebec7560ff3e"
	},
	{
		icon: Gift,
		title: "Gift Cards",
		text: "Choose gift cards and other useful rewards.",
		style: "from-fuchsia-500/20 to-pink-400/5",
		accent: "text-fuchsia-300",
		image: "photo-1549465220-1a8b9238cd48"
	},
	{
		icon: Sparkles,
		title: "Exclusive Offers",
		text: "Get access to special deals and tenant-only offers.",
		style: "from-amber-500/20 to-orange-400/5",
		accent: "text-amber-300",
		image: "photo-1515886657613-9f3515b0c78f"
	},
	{
		icon: Plane,
		title: "Flight Miles",
		text: "Earn travel miles when monthly rent payments succeed.",
		style: "from-cyan-500/25 to-blue-500/10",
		accent: "text-cyan-200",
		image: "photo-1436491865332-7a61a109cc05",
		featured: true
	},
	{
		icon: Ticket,
		title: "Flight Rewards",
		text: "Accumulate miles toward flight tickets under future program terms.",
		style: "from-indigo-500/25 to-violet-500/10",
		accent: "text-indigo-200",
		image: "photo-1501785888041-af3ef285b470",
		featured: true
	},
	{
		icon: Gift,
		title: "Travel Vouchers",
		text: "Explore travel vouchers and exclusive lifestyle offers.",
		style: "from-orange-500/20 to-rose-400/5",
		accent: "text-orange-200",
		image: "photo-1507525428034-b723cf961d3e"
	},
	{
		icon: Hotel,
		title: "Hotel Discounts",
		text: "Discover hotel booking benefits and travel deals.",
		style: "from-teal-500/20 to-cyan-400/5",
		accent: "text-teal-200",
		image: "photo-1510414842594-a61c69b5ae57"
	}
];
var steps = [
	{
		icon: WalletCards,
		title: "Pay Your Rent",
		text: "Complete your monthly payment through Rylestate."
	},
	{
		icon: Sparkles,
		title: "Earn Rewards",
		text: "Points are awarded after successful payment confirmation."
	},
	{
		icon: CircleDollarSign,
		title: "Build Your Balance",
		text: "Accumulate rewards every month you pay."
	},
	{
		icon: Plane,
		title: "Enjoy the Benefits",
		text: "Redeem eligible rewards for savings and travel benefits."
	}
];
function RentRewardsPage() {
	const [monthlyRent, setMonthlyRent] = (0, import_react.useState)(1500);
	const [months, setMonths] = (0, import_react.useState)(12);
	const totalRent = (0, import_react.useMemo)(() => monthlyRent * months, [monthlyRent, months]);
	const illustrativePoints = (0, import_react.useMemo)(() => Math.floor(totalRent), [totalRent]);
	(0, import_react.useEffect)(() => {
		if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		document.documentElement.classList.add("has-scroll-reveal");
		const elements = document.querySelectorAll(".scroll-reveal");
		const observer = new IntersectionObserver((entries) => {
			entries.forEach((entry) => {
				if (entry.isIntersecting) {
					entry.target.classList.add("is-visible");
					observer.unobserve(entry.target);
				}
			});
		}, { threshold: .12 });
		elements.forEach((element) => observer.observe(element));
		return () => {
			observer.disconnect();
			document.documentElement.classList.remove("has-scroll-reveal");
		};
	}, []);
	const money = (amount) => new Intl.NumberFormat(void 0, {
		style: "currency",
		currency: "USD",
		maximumFractionDigits: 0
	}).format(amount);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "-mt-8 sm:-mt-12 md:-mt-20",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative isolate flex min-h-[680px] items-center overflow-hidden bg-slate-950 sm:min-h-[760px]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=2400&q=88",
					alt: "Airplane in flight above the clouds",
					className: "rewards-hero-image absolute inset-0 -z-20 h-full w-full object-cover object-center",
					fetchPriority: "high"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/95 via-slate-950/75 to-slate-950/20" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/20" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute right-[12%] top-[24%] hidden animate-[float_7s_ease-in-out_infinite] rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-2xl backdrop-blur-md md:block",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-10 w-10 place-items-center rounded-xl bg-amber-300/20 text-amber-200",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-blue-100",
							children: "REWARD POINTS"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold",
							children: "Every rent payment"
						})] })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute right-[6%] top-[55%] hidden animate-[float_8s_ease-in-out_infinite] rounded-2xl border border-white/20 bg-white/10 px-4 py-3 text-white shadow-2xl backdrop-blur-md md:block",
					style: { animationDelay: "-2.5s" },
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/20 text-cyan-100",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs text-blue-100",
							children: "TRAVEL REWARDS"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-bold",
							children: "Your next adventure"
						})] })]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "container-page w-full py-24 sm:py-32",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-3xl text-white motion-safe:animate-[fade-up_.8s_ease-out_both]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] text-cyan-100 backdrop-blur",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-amber-300" }), " Rylestate Rent Rewards"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "mt-7 max-w-3xl text-4xl font-extrabold uppercase leading-[1.03] tracking-[-.04em] sm:text-6xl lg:text-7xl",
								children: ["Your Rent. Your Rewards. ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-cyan-200",
									children: "Your Next Adventure."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-6 max-w-2xl text-lg leading-8 text-slate-100 sm:text-xl",
								children: "Every month you pay rent. Now, every payment can bring you closer to your next vacation."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-5 text-xl font-extrabold tracking-wide text-amber-200 sm:text-2xl",
								children: "Pay Rent. Earn Miles. Fly More."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-8 flex flex-col gap-3 sm:flex-row",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: "#all-rewards",
									className: "inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-cyan-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200",
									children: ["Explore Rewards ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-4 w-4" })]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "lg",
									className: "border border-white/25 bg-white/10 text-white backdrop-blur hover:bg-white/20",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/login",
										children: ["Start Earning ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-6 text-xs text-slate-200/75",
								children: "Travel earning rates and partners are not yet configured. See an illustrative points example below."
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent" })
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "container-page",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto -mt-10 max-w-7xl space-y-24 pb-20 sm:-mt-6 sm:space-y-32",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: "all-rewards",
						className: "scroll-reveal scroll-mt-24",
						"aria-labelledby": "rewards-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mx-auto max-w-3xl text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold uppercase tracking-[.2em] text-primary-light",
									children: "One rent payment, more possibilities"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									id: "rewards-title",
									className: "mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-5xl",
									children: "More Than Rent. A World of Rewards."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 text-base leading-7 text-muted-foreground",
									children: "Keep the everyday savings you love and explore travel benefits as an additional way to make rent count."
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
							children: rewards.map(({ icon: Icon, title, text, style, accent, image, featured }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: `group relative isolate min-h-[275px] overflow-hidden rounded-3xl border bg-card shadow-lg transition duration-500 hover:-translate-y-2 hover:shadow-2xl ${featured ? "border-cyan-300/40 shadow-cyan-950/25" : "border-border"}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: `https://images.unsplash.com/${image}?auto=format&fit=crop&w=900&q=78`,
										alt: "",
										loading: "lazy",
										className: "absolute inset-0 -z-20 h-full w-full object-cover transition duration-700 group-hover:scale-110"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 -z-10 bg-gradient-to-t from-slate-950 via-slate-950/75 to-slate-950/15" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: `absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${style.replace("/20", "/80").replace("/25", "/80").replace("/5", "/20").replace("/10", "/30")} opacity-90` }),
									featured && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "absolute right-4 top-4 rounded-full border border-cyan-100/25 bg-slate-950/50 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-cyan-100 backdrop-blur",
										children: "Travel"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex h-full min-h-[275px] flex-col justify-end p-5 sm:p-6",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `mb-4 grid h-12 w-12 place-items-center rounded-2xl border border-white/15 bg-gradient-to-br ${style} ${accent} shadow-lg backdrop-blur`,
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-6 w-6" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "text-xl font-bold text-white",
												children: title
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "mt-2 max-w-xs text-sm leading-6 text-white/80",
												children: text
											})
										]
									})
								]
							}, title))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "scroll-reveal grid items-center gap-8 overflow-hidden rounded-[2rem] border border-border bg-card shadow-elevated lg:grid-cols-[1.05fr_.95fr]",
						"aria-labelledby": "travel-title",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative min-h-[360px] overflow-hidden sm:min-h-[480px]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1400&q=85",
									alt: "Tropical destination with turquoise water and a sandy beach",
									loading: "lazy",
									className: "absolute inset-0 h-full w-full object-cover transition duration-700 hover:scale-105"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute left-5 top-5 rounded-2xl border border-white/20 bg-slate-950/35 p-4 text-white backdrop-blur-md sm:left-8 sm:top-8",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold uppercase tracking-wider text-cyan-100",
										children: "Your journey starts here"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-2 flex items-center gap-2",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-emerald-300" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-bold",
												children: "Home"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mx-1 h-px w-14 border-t border-dashed border-white/60" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, { className: "h-4 w-4 text-amber-200" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "mx-1 h-px w-14 border-t border-dashed border-white/60" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-2 w-2 rounded-full bg-cyan-200" }),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-sm font-bold",
												children: "Next trip"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute bottom-5 left-5 right-5 rounded-2xl border border-white/20 bg-slate-950/40 p-4 text-white backdrop-blur-md sm:bottom-8 sm:left-8 sm:right-8",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs uppercase tracking-widest text-cyan-100",
											children: "Build your travel balance"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-3 flex items-center gap-2",
											children: Array.from({ length: 12 }, (_, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `h-2 flex-1 rounded-full ${index < 7 ? "bg-cyan-200" : "bg-white/25"}` }, index))
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-right text-xs text-white/75",
											children: "Monthly progress illustration"
										})
									]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-6 sm:p-10 lg:p-12",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold uppercase tracking-[.18em] text-primary-light",
									children: "A new way to look at rent"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									id: "travel-title",
									className: "mt-3 text-3xl font-extrabold leading-tight text-foreground sm:text-4xl",
									children: "Your Next Boarding Pass Could Start With Your Rent."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-5 text-base leading-7 text-muted-foreground",
									children: "Successful rent payments can build rewards points, with flight miles and travel benefits designed to add even more possibility. Keep paying consistently and on time to grow your balance and explore eligible rewards."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-6 space-y-3 text-sm text-foreground",
									children: [
										"Miles after successful monthly payments",
										"Bonus reward opportunities for on-time consistency",
										"Future flight, hotel and travel redemptions"
									].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-start gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-emerald-400/15 text-emerald-500",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" })
										}), item]
									}, item))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-6 rounded-xl border border-border bg-muted/40 p-4 text-xs leading-5 text-muted-foreground",
									children: "No airline or hotel partners, miles earning rates, point-to-mile conversions, or flight awards are represented as active. Those details will appear when configured."
								})
							]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "scroll-reveal",
						"aria-labelledby": "calculator-title",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-end",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold uppercase tracking-[.2em] text-primary-light",
										children: "Plan the possibilities"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										id: "calculator-title",
										className: "mt-3 text-3xl font-extrabold text-foreground sm:text-4xl",
										children: "See Where Your Rent Could Take You."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-4 leading-7 text-muted-foreground",
										children: "Try an illustrative points estimate using the current example rate. You can adjust your rent and timeline."
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-7",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-5 sm:grid-cols-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "block",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-semibold text-foreground",
													children: "Monthly rent"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "mt-2 flex h-12 items-center rounded-xl border border-input bg-background px-3 text-muted-foreground",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "$" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "number",
														min: "0",
														max: "1000000",
														value: monthlyRent,
														onChange: (event) => setMonthlyRent(Math.max(0, Number(event.target.value) || 0)),
														className: "w-full bg-transparent px-2 font-semibold text-foreground outline-none",
														"aria-label": "Monthly rent amount in US dollars"
													})]
												})]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "block",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-sm font-semibold text-foreground",
													children: "Number of months"
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "mt-2 flex h-12 items-center rounded-xl border border-input bg-background px-3",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "number",
														min: "1",
														max: "120",
														value: months,
														onChange: (event) => setMonths(Math.min(120, Math.max(1, Number(event.target.value) || 1))),
														className: "w-full bg-transparent font-semibold text-foreground outline-none",
														"aria-label": "Number of months"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "text-sm text-muted-foreground",
														children: "months"
													})]
												})]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-6 grid gap-3 sm:grid-cols-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-2xl bg-muted/60 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-medium text-muted-foreground",
														children: "Total rent paid"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "mt-2 text-2xl font-extrabold text-foreground motion-safe:animate-[counter-in_.45s_ease-out]",
														children: money(totalRent)
													}, `rent-${totalRent}`)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-2xl bg-blue-500/10 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-medium text-muted-foreground",
														children: "Illustrative reward points"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "mt-2 text-2xl font-extrabold text-primary-light motion-safe:animate-[counter-in_.45s_ease-out]",
														children: illustrativePoints.toLocaleString()
													}, `points-${illustrativePoints}`)]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
													className: "rounded-2xl bg-muted/60 p-4",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "text-xs font-medium text-muted-foreground",
														children: "Potential travel miles"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
														className: "mt-2 text-base font-bold text-muted-foreground",
														children: "Rate not configured"
													})]
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
											className: "mt-4 flex gap-2 text-xs leading-5 text-muted-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { className: "mt-0.5 h-3.5 w-3.5 shrink-0" }), "Illustration only: 1 point per rent currency unit. Points are not converted to miles. Actual point and travel reward terms depend on configured program rates and partners."]
										})
									]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 grid gap-3 sm:grid-cols-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
										className: "rounded-2xl border border-border bg-card/70 p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-foreground",
											children: "One point per rent currency unit"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm leading-5 text-muted-foreground",
											children: "For example, a successful $1,500 rent payment earns 1,500 points. Points are added after payment confirmation."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
										className: "rounded-2xl border border-border bg-card/70 p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-foreground",
											children: "One reward per payment"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm leading-5 text-muted-foreground",
											children: "Payment references are unique, so duplicate confirmations never add points twice."
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
										className: "rounded-2xl border border-border bg-card/70 p-4",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "font-semibold text-foreground",
											children: "Redeem from your balance"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-1 text-sm leading-5 text-muted-foreground",
											children: "For example, redeem 1,000 points for an available reward such as cashback, rent savings, a gift card, or a special offer."
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-center text-sm text-muted-foreground",
								children: "Keep paying consistently and on time to unlock extra reward opportunities."
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "scroll-reveal",
						"aria-labelledby": "steps-title",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mx-auto max-w-3xl text-center",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold uppercase tracking-[.2em] text-primary-light",
									children: "Easy as one, two, go"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									id: "steps-title",
									className: "mt-3 text-3xl font-extrabold text-foreground sm:text-4xl",
									children: "A little more joy in every month."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
								className: "relative mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4",
								children: steps.map(({ icon: Icon, title, text }, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
									className: "relative rounded-2xl border border-border bg-card p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "absolute -top-4 left-5 grid h-8 w-8 place-items-center rounded-full border-4 border-background bg-primary text-xs font-bold text-primary-foreground",
											children: ["0", index + 1]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-2 grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-primary/20 to-cyan-400/10 text-primary-light",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-7 w-7" })
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "mt-5 font-bold text-card-foreground",
											children: title
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "mt-2 text-sm leading-6 text-muted-foreground",
											children: text
										}),
										index < steps.length - 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "absolute -right-4 top-1/2 z-10 hidden h-7 w-7 -translate-y-1/2 rounded-full border border-border bg-background p-1 text-primary-light lg:block" })
									]
								}, title))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-6 text-center text-sm text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, { className: "mr-1 inline h-4 w-4 align-[-3px]" }), "Reward points are credited after successful payment confirmation."]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "scroll-reveal relative isolate overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-14 text-center text-white shadow-2xl sm:px-12 sm:py-20",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: "https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1800&q=85",
								alt: "",
								loading: "lazy",
								className: "absolute inset-0 -z-20 h-full w-full object-cover"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-blue-950/65" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mx-auto max-w-3xl",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-cyan-100",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plane, { className: "h-4 w-4" }), " Make every payment count"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "mt-6 text-3xl font-extrabold uppercase leading-tight sm:text-5xl",
										children: "You Pay Rent Anyway. Why Not Get Rewarded for It?"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-100",
										children: "Make every monthly payment count. Start your rewards journey with Rylestate."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										size: "lg",
										className: "mt-8 bg-white text-slate-950 hover:bg-cyan-50",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/login",
											children: ["Join Rylestate Today ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })]
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-4 text-xs text-white/65",
										children: "Log in to view your personal balance, make rent payments and redeem rewards."
									})
								]
							})
						]
					})
				]
			})
		})]
	});
}
//#endregion
export { RentRewardsPage as component };
