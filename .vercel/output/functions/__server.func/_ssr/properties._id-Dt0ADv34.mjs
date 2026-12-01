import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as PageShell } from "./PageShell-Bo6JPlxi.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { b as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as formatUsd } from "./properties-DbiSiJnm.mjs";
import { t as DiscountedPrice } from "./DiscountedPrice-DhVLLlOH.mjs";
import { t as Route } from "./properties._id-1QSX89S_.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/properties._id-Dt0ADv34.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PropertyDetailPage() {
	const { id } = Route.useParams();
	const [listing, setListing] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		const controller = new AbortController();
		fetch(`/api/properties/${encodeURIComponent(id)}`, { signal: controller.signal }).then(async (r) => {
			const body = await r.json();
			if (!r.ok) {
				const message = typeof body.error === "string" ? body.error : body.error?.message;
				throw new Error(message ?? "Listing unavailable.");
			}
			return body;
		}).then(setListing).catch((e) => {
			if (!controller.signal.aborted) setError(e instanceof Error ? e.message : "Listing unavailable.");
		});
		return () => controller.abort();
	}, [id]);
	const address = listing?.address ?? {};
	const heading = [
		address.streetNumber,
		address.streetName,
		address.streetSuffix,
		address.city,
		address.state
	].filter(Boolean).join(" ") || "Property details";
	const pics = (listing?.images ?? []).map((img) => typeof img === "string" ? img : img.url ?? img.path).filter((path) => Boolean(path)).map((path) => path.startsWith("http") ? path : `https://cdn.repliers.io/${path.replace(/^\//, "")}?class=large`);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageShell, {
		title: listing ? heading : "Property details",
		description: listing?.details?.propertyType ?? "Current MLS listing",
		children: !listing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "rounded-xl border border-border bg-card p-8",
			children: error || "Loading listing…"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-8 lg:grid-cols-[1.5fr_1fr]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: pics.length ? pics.map((src, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListingDetailPhoto, {
					src,
					index: i
				}, `${src}-${i}`)) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid aspect-[4/3] place-items-center rounded-xl bg-elevated text-muted-foreground",
					children: "Photos unavailable"
				})
			}), listing.publicRemarks && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-7",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-xl font-bold",
					children: "About this property"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 whitespace-pre-line text-muted-foreground",
					children: listing.publicRemarks
				})]
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "h-fit rounded-2xl border border-border bg-card p-6",
				children: [
					Number(listing.listPrice ?? listing.price) > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DiscountedPrice, {
						price: Number(listing.listPrice ?? listing.price),
						format: formatUsd,
						originalClassName: "text-base text-muted-foreground",
						discountedClassName: "text-2xl font-bold text-primary-light"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-2xl font-bold",
						children: "Price unavailable"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mt-2 text-lg font-semibold",
						children: listing.permissions?.displayAddressOnInternet === "N" ? [address.city, address.state].filter(Boolean).join(", ") || "Address withheld" : heading
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dl", {
						className: "mt-5 grid grid-cols-2 gap-3 text-sm",
						children: [
							["Bedrooms", listing.details?.numBedrooms],
							["Bathrooms", listing.details?.numBathrooms],
							["Area", listing.details?.sqft ? `${listing.details.sqft} sqft` : null],
							["Type", listing.details?.propertyType]
						].filter(([, value]) => value != null).map(([label, value]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "rounded-lg bg-elevated p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: label
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "mt-1 font-semibold",
								children: value
							})]
						}, String(label)))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-6 border-t border-border pt-4 text-sm text-muted-foreground",
						children: [
							"Listing brokerage:",
							" ",
							listing.office?.brokerageName ?? listing.listOfficeName ?? "See listing details",
							" · Data provided through Repliers"
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/properties",
						className: "mt-5 inline-block text-primary-light underline",
						children: "Back to search"
					})
				]
			})]
		})
	});
}
function ListingDetailPhoto({ src, index }) {
	const [failed, setFailed] = (0, import_react.useState)(false);
	return failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid aspect-[4/3] place-items-center rounded-xl bg-elevated text-sm text-muted-foreground",
		children: "Photo unavailable"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt: `Property photo ${index + 1}`,
		loading: "lazy",
		className: "aspect-[4/3] w-full rounded-xl bg-elevated object-cover",
		onError: () => setFailed(true)
	});
}
//#endregion
export { PropertyDetailPage as component };
