import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { B as MapPin, Rt as ArrowRight, Tt as BriefcaseBusiness, Vt as ArrowDown, _ as ShieldCheck, a as Users, et as HeartHandshake, m as Sparkles, q as Lightbulb, v as Send, w as Rocket, yt as ChevronDown } from "../_libs/lucide-react.mjs";
import { n as title, t as description } from "./careers-GWckaPNu.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/careers-Ch28gVH_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var careerLd = {
	"@context": "https://schema.org",
	"@type": "WebPage",
	name: title,
	description,
	url: "https://rylestate.com/careers",
	about: {
		"@type": "Organization",
		name: "Rylestate",
		url: "https://rylestate.com"
	}
};
var values = [
	{
		icon: Lightbulb,
		title: "Innovation",
		text: "Work on modern real estate technology that can make renting simpler."
	},
	{
		icon: Rocket,
		title: "Growth",
		text: "Build your skills and career as we shape new products and experiences."
	},
	{
		icon: ShieldCheck,
		title: "Ownership",
		text: "Take responsibility, bring ideas forward, and make a visible impact."
	},
	{
		icon: Users,
		title: "Collaboration",
		text: "Work with passionate people who bring different perspectives to the table."
	},
	{
		icon: HeartHandshake,
		title: "Flexibility",
		text: "Find a supportive, productive way of working that makes room for life."
	}
];
var positions = [
	{
		title: "Frontend Developer",
		department: "Engineering",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Create clear, responsive experiences for people searching, renting and managing homes.",
		skills: [
			"React",
			"TypeScript",
			"Accessibility"
		]
	},
	{
		title: "Backend Developer",
		department: "Engineering",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Build secure, dependable services and data workflows for a growing real estate platform.",
		skills: [
			"Node.js",
			"APIs",
			"PostgreSQL"
		]
	},
	{
		title: "Full Stack Developer",
		department: "Engineering",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Work across the product stack to turn practical ideas into polished features.",
		skills: [
			"React",
			"TypeScript",
			"SQL"
		]
	},
	{
		title: "UI/UX Designer",
		department: "Design",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Shape intuitive journeys and a consistent design system for tenants and property seekers.",
		skills: [
			"Figma",
			"Prototyping",
			"Research"
		]
	},
	{
		title: "Digital Marketing Executive",
		department: "Marketing",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Plan campaigns that help more people discover useful property and rental tools.",
		skills: [
			"Campaigns",
			"Analytics",
			"Content"
		]
	},
	{
		title: "SEO Specialist",
		department: "Marketing",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Improve how renters and buyers find Rylestate through helpful, discoverable content.",
		skills: [
			"Technical SEO",
			"Search Console",
			"Content"
		]
	},
	{
		title: "Business Development Executive",
		department: "Growth",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Build relationships and identify thoughtful opportunities to grow the platform.",
		skills: [
			"Research",
			"Communication",
			"Partnerships"
		]
	},
	{
		title: "Sales & Partnerships Associate",
		department: "Growth",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Support partner relationships and help bring relevant services to our community.",
		skills: [
			"Relationship building",
			"Sales",
			"Organization"
		]
	},
	{
		title: "Real Estate Operations Executive",
		department: "Operations",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Help maintain reliable property information and smooth day-to-day processes.",
		skills: [
			"Operations",
			"Research",
			"Attention to detail"
		]
	},
	{
		title: "Customer Success Executive",
		department: "Customer Success",
		type: "Full-time",
		location: "Remote / Flexible",
		description: "Listen to customers, solve problems and help people get more value from Rylestate.",
		skills: [
			"Customer care",
			"Communication",
			"Problem solving"
		]
	}
];
var inputClass = "mt-2 h-12 w-full rounded-xl border border-border bg-background px-4 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary";
var departments = ["All departments", ...Array.from(new Set(positions.map((position) => position.department)))];
function CareersPage() {
	const [department, setDepartment] = (0, import_react.useState)("All departments");
	const [selectedPosition, setSelectedPosition] = (0, import_react.useState)("General Application");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)(null);
	const filteredPositions = (0, import_react.useMemo)(() => department === "All departments" ? positions : positions.filter((position) => position.department === department), [department]);
	(0, import_react.useEffect)(() => {
		if (typeof IntersectionObserver === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const elements = document.querySelectorAll(".career-reveal");
		const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
			if (entry.isIntersecting) {
				entry.target.classList.add("is-visible");
				observer.unobserve(entry.target);
			}
		}), { threshold: .12 });
		elements.forEach((element) => observer.observe(element));
		return () => observer.disconnect();
	}, []);
	function openApplication(position) {
		setSelectedPosition(position);
		setMessage(null);
		document.getElementById("application-form")?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	}
	async function submitApplication(event) {
		event.preventDefault();
		if (submitting) return;
		const formElement = event.currentTarget;
		const resumeInput = formElement.elements.namedItem("resume");
		const resumeFile = resumeInput instanceof HTMLInputElement ? resumeInput.files?.[0] : void 0;
		if (!resumeFile) {
			setMessage({
				type: "error",
				text: "Choose a PDF resume to continue."
			});
			return;
		}
		if (resumeFile.size > 5242880) {
			setMessage({
				type: "error",
				text: "Your PDF must be no larger than 5 MB."
			});
			return;
		}
		setSubmitting(true);
		setMessage(null);
		const formData = new FormData(formElement);
		formData.set("position", selectedPosition);
		try {
			const response = await fetch("/api/careers/applications", {
				method: "POST",
				body: formData
			});
			const result = await response.json();
			if (!response.ok || !result.ok) throw new Error(result.message || "We could not send your application.");
			formElement.reset();
			setSelectedPosition("General Application");
			setMessage({
				type: "success",
				text: "Thank you for your interest. Your application was securely received and we’ll be in touch if a suitable opportunity becomes available."
			});
		} catch (error) {
			setMessage({
				type: "error",
				text: error instanceof Error ? error.message : "We could not send your application. Please try again."
			});
		} finally {
			setSubmitting(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("script", {
			type: "application/ld+json",
			dangerouslySetInnerHTML: { __html: JSON.stringify(careerLd) }
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "relative isolate flex min-h-[590px] items-center overflow-hidden bg-slate-950 sm:min-h-[660px]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2200&q=88",
					alt: "A team collaborating around a table in a bright modern workplace",
					fetchPriority: "high",
					className: "absolute inset-0 -z-20 h-full w-full object-cover object-center"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/25" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 -z-10 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/20" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "container-page py-24 sm:py-32",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "max-w-3xl text-white motion-safe:animate-[fade-up_.8s_ease-out_both]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] text-cyan-100 backdrop-blur",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "h-4 w-4 text-amber-300" }), " Careers at Rylestate"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "mt-7 text-4xl font-extrabold leading-[1.04] tracking-tight sm:text-6xl",
								children: ["Build the Future of Renting ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-cyan-200",
									children: "with Rylestate."
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-6 max-w-2xl text-lg leading-8 text-slate-100 sm:text-xl",
								children: "We're transforming how people rent, pay, and experience real estate. Join us and help build smarter experiences for tenants, landlords, and communities."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
								href: "#open-positions",
								className: "mt-8 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:-translate-y-0.5 hover:bg-cyan-50",
								children: ["Explore Open Positions ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-4 w-4" })]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-xs text-white/75",
								children: "Roles shown below are upcoming opportunities, not confirmed vacancies."
							})
						]
					})
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "bg-surface py-16 md:py-24",
			"aria-labelledby": "values-title",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container-page",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[.18em] text-primary-light",
							children: "The Rylestate experience"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "values-title",
							className: "mt-3 text-3xl font-extrabold text-foreground sm:text-5xl",
							children: "Why Work With Us?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 text-base leading-7 text-muted-foreground",
							children: "Bring your ideas, grow your craft, and help make renting work better for everyone."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
					children: values.map(({ icon: Icon, title: valueTitle, text }, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "career-reveal rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl",
						style: { transitionDelay: `${index * 60}ms` },
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary-light",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-6 w-6" })
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-5 font-bold text-card-foreground",
								children: valueTitle
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm leading-6 text-muted-foreground",
								children: text
							})
						]
					}, valueTitle))
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			id: "open-positions",
			className: "scroll-mt-24 bg-background py-16 md:py-24",
			"aria-labelledby": "positions-title",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container-page",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-6 md:flex-row md:items-end md:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[.18em] text-primary-light",
							children: "Find your next challenge"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "positions-title",
							className: "mt-3 text-3xl font-extrabold text-foreground sm:text-5xl",
							children: "Open Positions"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 max-w-2xl leading-7 text-muted-foreground",
							children: "We’re planning for these roles as Rylestate grows. They are upcoming opportunities rather than approved, active vacancies. Share your interest and we’ll reach out when a suitable role opens."
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "relative block w-full shrink-0 md:w-64",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mb-2 block text-sm font-semibold text-foreground",
								children: "Filter by department"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								value: department,
								onChange: (event) => setDepartment(event.target.value),
								className: "h-12 w-full appearance-none rounded-xl border border-border bg-card px-4 pr-10 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary",
								children: departments.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: item }, item))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "pointer-events-none absolute bottom-3.5 right-3 h-4 w-4 text-muted-foreground" })
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-9 grid gap-4 lg:grid-cols-2",
					children: filteredPositions.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "career-reveal group rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl sm:p-6",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-start justify-between gap-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1.5 rounded-full bg-amber-400/10 px-2.5 py-1 text-[11px] font-bold text-amber-500",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BriefcaseBusiness, { className: "h-3.5 w-3.5" }), " Upcoming opportunity"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "mt-3 text-xl font-bold text-card-foreground",
										children: job.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm font-medium text-primary-light",
										children: job.department
									})
								] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "rounded-full border border-border px-3 py-1 text-xs font-semibold text-muted-foreground",
									children: job.type
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-sm leading-6 text-muted-foreground",
								children: job.description
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "h-3.5 w-3.5" }), job.location]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold uppercase tracking-wider text-subtle",
									children: "Useful skills"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
									className: "mt-2 flex flex-wrap gap-2",
									children: job.skills.map((skill) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
										className: "rounded-full bg-muted px-2.5 py-1 text-xs text-foreground",
										children: skill
									}, skill))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs text-muted-foreground",
									children: "Interest form for future consideration"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									onClick: () => openApplication(job.title),
									children: ["Apply Now ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 transition-transform group-hover:translate-x-1" })]
								})]
							})
						]
					}, job.title))
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "bg-surface py-16 md:py-24",
			"aria-labelledby": "process-title",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container-page",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[.18em] text-primary-light",
							children: "A thoughtful process"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "process-title",
							className: "mt-3 text-3xl font-extrabold text-foreground sm:text-4xl",
							children: "What happens next?"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-4 leading-7 text-muted-foreground",
							children: "Share a little about yourself. We’ll keep your details private and contact you if a relevant opportunity becomes available."
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "mx-auto mt-9 grid max-w-4xl gap-4 sm:grid-cols-3",
					children: [
						{
							title: "Send your profile",
							text: "Tell us about your experience and what interests you."
						},
						{
							title: "We’ll review it",
							text: "Our team will keep your application for future opportunities."
						},
						{
							title: "Stay in touch",
							text: "If a suitable role opens, we’ll contact you about next steps."
						}
					].map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "rounded-2xl border border-border bg-card p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "text-xs font-bold tracking-widest text-primary-light",
								children: ["STEP 0", index + 1]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "mt-3 font-bold text-card-foreground",
								children: step.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm leading-6 text-muted-foreground",
								children: step.text
							})
						]
					}, step.title))
				})]
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "bg-background px-0 py-16 md:py-24",
			"aria-labelledby": "general-title",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "container-page",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative isolate overflow-hidden rounded-[2rem] border border-border bg-gradient-to-br from-blue-950 via-slate-950 to-teal-950 px-6 py-10 text-white shadow-2xl sm:px-10 sm:py-14",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute -right-10 -top-20 -z-10 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[.18em] text-cyan-200",
							children: "Your next chapter could start here"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "max-w-3xl",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									id: "general-title",
									className: "text-3xl font-extrabold sm:text-4xl",
									children: "Don't See Your Perfect Role?"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 text-base leading-7 text-blue-100",
									children: "Great people don't always fit into predefined positions. Share your profile with us, and we'll reach out when a suitable opportunity arises."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "lg",
								className: "shrink-0 bg-white text-blue-950 hover:bg-cyan-50",
								onClick: () => openApplication("General Application"),
								children: ["Send Your Resume ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, { className: "h-4 w-4" })]
							})]
						})
					]
				})
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			id: "application-form",
			className: "scroll-mt-24 bg-surface py-16 md:py-24",
			"aria-labelledby": "application-title",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "container-page",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-3xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[.18em] text-primary-light",
							children: "Tell us about yourself"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							id: "application-title",
							className: "mt-3 text-3xl font-extrabold text-foreground",
							children: "Share Your Profile"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 leading-7 text-muted-foreground",
							children: "These roles are upcoming opportunities, not confirmed vacancies. Your application lets us know what you’re interested in."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: submitApplication,
							className: "mt-7 space-y-5 rounded-3xl border border-border bg-card p-5 shadow-xl sm:p-8",
							encType: "multipart/form-data",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "absolute left-[-10000px] top-auto h-px w-px overflow-hidden",
									"aria-hidden": "true",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "website",
										children: "Leave this field blank"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										id: "website",
										name: "website",
										type: "text",
										tabIndex: -1,
										autoComplete: "off"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid gap-5 sm:grid-cols-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm font-semibold text-foreground",
											children: ["Full name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: inputClass,
												name: "fullName",
												autoComplete: "name",
												required: true,
												minLength: 2,
												maxLength: 120,
												placeholder: "Your full name"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm font-semibold text-foreground",
											children: ["Email address", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: inputClass,
												name: "email",
												type: "email",
												autoComplete: "email",
												required: true,
												maxLength: 254,
												placeholder: "you@example.com"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm font-semibold text-foreground",
											children: ["Phone number", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: inputClass,
												name: "phone",
												type: "tel",
												autoComplete: "tel",
												required: true,
												minLength: 7,
												maxLength: 40,
												pattern: "[+0-9(). -]{7,40}",
												placeholder: "+1 (555) 123-4567"
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm font-semibold text-foreground",
											children: ["Position applying for", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
												className: inputClass,
												value: selectedPosition,
												onChange: (event) => setSelectedPosition(event.target.value),
												children: [positions.map((job) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: job.title }, job.title)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", { children: "General Application" })]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm font-semibold text-foreground sm:col-span-2",
											children: [
												"LinkedIn profile ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-normal text-muted-foreground",
													children: "(optional)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													className: inputClass,
													name: "linkedin",
													type: "url",
													placeholder: "https://www.linkedin.com/in/your-profile"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "text-sm font-semibold text-foreground sm:col-span-2",
											children: [
												"Resume ",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "font-normal text-muted-foreground",
													children: "(PDF, up to 5 MB)"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
													className: `${inputClass} h-auto py-3 file:mr-4 file:rounded-lg file:border-0 file:bg-primary/10 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-primary-light`,
													name: "resume",
													type: "file",
													accept: "application/pdf,.pdf",
													required: true
												})
											]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm font-semibold text-foreground",
									children: [
										"Short introduction",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
											name: "introduction",
											required: true,
											minLength: 20,
											maxLength: 2e3,
											rows: 5,
											placeholder: "Tell us a little about yourself and the work you’re excited to do.",
											className: "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mt-1 block text-xs font-normal text-muted-foreground",
											children: "20–2,000 characters"
										})
									]
								}),
								message && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: message.type === "error" ? "alert" : "status",
									className: `rounded-xl p-4 text-sm ${message.type === "success" ? "bg-emerald-500/10 text-emerald-600" : "bg-destructive/10 text-destructive"}`,
									children: message.text
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col justify-between gap-4 border-t border-border pt-5 sm:flex-row sm:items-center",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "max-w-xl text-xs leading-5 text-muted-foreground",
										children: "Your application and resume are stored privately and can only be reviewed by authorized Rylestate administrators."
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "submit",
										size: "lg",
										disabled: submitting,
										children: [
											submitting ? "Sending…" : "Send Application",
											" ",
											submitting ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4" })
										]
									})]
								})
							]
						})
					]
				})
			})
		})
	] });
}
//#endregion
export { CareersPage as component };
