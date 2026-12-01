import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as supabase } from "./client-ThZTvqCV.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { G as LoaderCircle, at as Flag } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ReportListingIssue-CsZbnPUw.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var fieldClass = "h-11 w-full rounded-lg border border-border bg-card px-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary";
function ReportListingIssue({ listingId, compact = false }) {
	const [open, setOpen] = (0, import_react.useState)(false);
	const [issueType, setIssueType] = (0, import_react.useState)("availability");
	const [description, setDescription] = (0, import_react.useState)("");
	const [contactEmail, setContactEmail] = (0, import_react.useState)("");
	const [submitting, setSubmitting] = (0, import_react.useState)(false);
	const [sent, setSent] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)(null);
	const submit = async (event) => {
		event.preventDefault();
		setSubmitting(true);
		setError(null);
		const { error: insertError } = await supabase.from("listing_issue_reports").insert({
			listing_id: listingId,
			issue_type: issueType,
			description: description.trim(),
			contact_email: contactEmail.trim() || null
		});
		setSubmitting(false);
		if (insertError) {
			setError("Your report could not be submitted. Please try again later.");
			return;
		}
		setSent(true);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: compact ? "relative z-10 mt-4 border-t border-border pt-4" : "mt-8 border-t border-border pt-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			type: "button",
			variant: "outline",
			size: "sm",
			"aria-expanded": open,
			onClick: () => setOpen((value) => !value),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Flag, {
				className: "h-4 w-4",
				"aria-hidden": "true"
			}), "Report an issue"]
		}), open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-4 rounded-lg border border-border bg-card p-4",
			children: sent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				className: "text-sm font-medium text-success",
				children: "Thank you. Your report has been submitted for review."
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (event) => void submit(event),
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: `issue-type-${listingId}`,
						className: "mb-1.5 block text-sm font-medium",
						children: "What needs attention?"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						id: `issue-type-${listingId}`,
						className: fieldClass,
						value: issueType,
						onChange: (event) => setIssueType(event.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "availability",
								children: "Availability or status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "price",
								children: "Price"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "details",
								children: "Property details"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "source",
								children: "Source link"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "other",
								children: "Other"
							})
						]
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: `issue-description-${listingId}`,
						className: "mb-1.5 block text-sm font-medium",
						children: "Details"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						id: `issue-description-${listingId}`,
						required: true,
						minLength: 10,
						maxLength: 2e3,
						rows: 4,
						className: "w-full rounded-lg border border-border bg-card p-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary",
						value: description,
						onChange: (event) => setDescription(event.target.value)
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: `issue-email-${listingId}`,
						className: "mb-1.5 block text-sm font-medium",
						children: "Email for follow-up (optional)"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: `issue-email-${listingId}`,
						type: "email",
						maxLength: 254,
						className: fieldClass,
						value: contactEmail,
						onChange: (event) => setContactEmail(event.target.value)
					})] }),
					error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-sm text-destructive",
						children: error
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						size: "sm",
						disabled: submitting,
						children: [submitting ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, "Submit report"]
					})
				]
			})
		}) : null]
	});
}
//#endregion
export { ReportListingIssue as t };
