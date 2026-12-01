import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { B as MapPin, Mt as BedDouble, Nt as Bath, p as Square } from "../_libs/lucide-react.mjs";
import { t as Route } from "./rentals._id-B7PdIZoB.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/rentals._id-BxX4e4WO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function RentalDetailPage() {
	const { id } = Route.useParams();
	const initialListing = Route.useLoaderData();
	const [listing, setListing] = (0, import_react.useState)(initialListing);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		fetch(`/api/rentals/${encodeURIComponent(id)}`, { signal: controller.signal }).then(async (response) => {
			const body = await response.json();
			if (!response.ok) throw new Error(body.error || "Rental details could not be loaded.");
			return body;
		}).then(setListing).catch((cause) => {
			if (!controller.signal.aborted) setError(cause instanceof Error ? cause.message : "Rental details could not be loaded.");
		});
		return () => controller.abort();
	}, [id]);
	const title = listing?.title || "Rental property details";
	const address = [
		listing?.address,
		listing?.city,
		listing?.state,
		listing?.zipCode
	].filter(Boolean).join(", ");
	const fields = [
		...listing?.bedrooms != null ? [{
			label: "Bedrooms",
			value: String(listing.bedrooms),
			Icon: BedDouble
		}] : [],
		...listing?.bathrooms != null ? [{
			label: "Bathrooms",
			value: String(listing.bathrooms),
			Icon: Bath
		}] : [],
		...listing?.buildingArea ? [{
			label: "Area",
			value: `${listing.buildingArea.toLocaleString()} sqft`,
			Icon: Square
		}] : [],
		...listing?.propertyType ? [{
			label: "Property type",
			value: listing.propertyType
		}] : [],
		...listing?.status ? [{
			label: "Status",
			value: listing.status
		}] : [],
		...listing?.availableDate ? [{
			label: "Available",
			value: listing.availableDate
		}] : []
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title,
		description: "Current rental listing details from Rylestate's connected rental sources.",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			className: "container-page py-10 md:py-14",
			children: !listing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				role: error ? "alert" : "status",
				className: "rounded-2xl border border-border bg-card p-8 text-muted-foreground",
				children: error || "Loading rental details…"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-8 lg:grid-cols-[1.5fr_1fr]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: listing.images?.length ? listing.images.map((image, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: image,
						alt: `${title} photo ${index + 1}`,
						className: "aspect-[4/3] w-full rounded-2xl bg-elevated object-cover",
						loading: "lazy"
					}, `${image}-${index}`)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid aspect-[4/3] place-items-center rounded-2xl bg-elevated text-muted-foreground",
						children: "Photos unavailable"
					})
				}), listing.description ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "mt-7",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xl font-bold",
						children: "About this home"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground",
						children: listing.description
					})]
				}) : null] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "h-fit rounded-2xl border border-border bg-card p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-2xl font-bold",
							children: listing.price == null ? "Rent unavailable" : `${new Intl.NumberFormat("en-US", {
								style: "currency",
								currency: "USD",
								maximumFractionDigits: 0
							}).format(listing.price)}/mo`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
							className: "mt-3 flex items-start gap-2 text-lg font-semibold",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mt-1 h-5 w-5 shrink-0 text-primary-light" }), address || "Address unavailable"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
							className: "mt-5 grid grid-cols-2 gap-3 text-sm",
							children: fields.map(({ label, value, Icon }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg bg-elevated p-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dt", {
									className: "text-muted-foreground",
									children: [Icon ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "mr-1 inline h-4 w-4" }) : null, label]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
									className: "mt-1 font-semibold",
									children: value
								})]
							}, String(label)))
						}),
						listing.amenities?.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-semibold",
								children: "Amenities"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: listing.amenities.join(", ")
							})]
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-5 border-t border-border pt-4 text-xs text-muted-foreground",
							children: ["Listing source: ", listing.source || "Rylestate connected rental feed"]
						}),
						listing.sourceUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: listing.sourceUrl,
							target: "_blank",
							rel: "noreferrer",
							className: "mt-3 inline-block text-sm text-primary-light underline",
							children: "Original listing source"
						}) : null,
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/properties/search",
							search: { category: "rent" },
							className: "mt-5 block text-sm text-primary-light underline",
							children: "Back to rental search"
						})
					]
				})]
			})
		})
	});
}
//#endregion
export { RentalDetailPage as component };
