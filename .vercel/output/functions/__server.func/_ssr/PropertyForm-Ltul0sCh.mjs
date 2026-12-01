import { o as __toESM } from "../_runtime.mjs";
import { i as require_jsx_runtime } from "../_libs/react+tanstack__react-query.mjs";
import { t as supabase } from "./client-ThZTvqCV.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as cn } from "./utils-C_uf36nf.mjs";
import { t as Button } from "./Button-CPGp28X8.mjs";
import { G as LoaderCircle, X as ImagePlus, c as Trash2, f as Star, n as X, tt as GripVertical } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/PropertyForm-Ltul0sCh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var TEN_YEARS = 31536e4;
function ImageUploader({ images, onChange, coverUrl, onCoverChange }) {
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [dragOver, setDragOver] = (0, import_react.useState)(false);
	const [dragIndex, setDragIndex] = (0, import_react.useState)(null);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)(null);
	const inputRef = (0, import_react.useRef)(null);
	const uploadFiles = async (files) => {
		const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
		if (list.length === 0) return;
		setBusy(true);
		setError(null);
		const added = [];
		try {
			for (const file of list) {
				const ext = file.name.split(".").pop() ?? "jpg";
				const path = `${crypto.randomUUID()}.${ext}`;
				const { error: upErr } = await supabase.storage.from("property-images").upload(path, file, {
					contentType: file.type,
					upsert: false
				});
				if (upErr) throw upErr;
				const { data, error: signErr } = await supabase.storage.from("property-images").createSignedUrl(path, TEN_YEARS);
				if (signErr || !data) throw signErr ?? /* @__PURE__ */ new Error("Could not create image URL");
				added.push({
					url: data.signedUrl,
					storage_path: path,
					alt_text: file.name
				});
			}
			const next = [...images, ...added];
			onChange(next);
			if (!coverUrl && next[0]) onCoverChange(next[0].url);
		} catch (e) {
			setError(e instanceof Error ? e.message : "Upload failed");
		} finally {
			setBusy(false);
		}
	};
	const remove = async (index) => {
		const img = images[index];
		if (!img) return;
		if (img.storage_path) await supabase.storage.from("property-images").remove([img.storage_path]);
		const next = images.filter((_, i) => i !== index);
		onChange(next);
		if (coverUrl === img.url) onCoverChange(next[0]?.url ?? null);
	};
	const reorder = (from, to) => {
		if (from === to) return;
		const next = [...images];
		const [moved] = next.splice(from, 1);
		if (!moved) return;
		next.splice(to, 0, moved);
		onChange(next);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			onDragOver: (e) => {
				e.preventDefault();
				setDragOver(true);
			},
			onDragLeave: () => setDragOver(false),
			onDrop: (e) => {
				e.preventDefault();
				setDragOver(false);
				if (e.dataTransfer.files.length > 0) uploadFiles(e.dataTransfer.files);
			},
			className: cn("flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-elevated/50 px-6 py-10 text-center transition-colors", dragOver && "border-primary bg-elevated"),
			children: [
				busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-primary-light" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, {
					className: "h-6 w-6 text-subtle",
					"aria-hidden": "true"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-3 text-sm text-muted-foreground",
					children: "Drag & drop authorized property images here, or"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					className: "mt-3",
					disabled: busy,
					onClick: () => inputRef.current?.click(),
					children: "Choose files"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: inputRef,
					type: "file",
					accept: "image/*",
					multiple: true,
					className: "hidden",
					onChange: (e) => {
						if (e.target.files) uploadFiles(e.target.files);
						e.target.value = "";
					}
				})
			]
		}),
		error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "mt-3 text-sm text-destructive",
			children: error
		}) : null,
		images.length > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4",
			children: images.map((img, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				draggable: true,
				onDragStart: () => setDragIndex(i),
				onDragOver: (e) => e.preventDefault(),
				onDrop: (e) => {
					e.preventDefault();
					if (dragIndex !== null) reorder(dragIndex, i);
					setDragIndex(null);
				},
				className: cn("group relative overflow-hidden rounded-xl border border-border bg-card", coverUrl === img.url && "border-primary", dragIndex === i && "opacity-50"),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						onClick: () => setPreview(img),
						className: "block aspect-4/3 w-full",
						"aria-label": `Preview image ${i + 1}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: img.url,
							alt: img.alt_text ?? "",
							className: "h-full w-full object-cover"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute left-2 top-2 grid h-7 w-7 cursor-grab place-items-center rounded-md bg-background/80 text-subtle",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripVertical, { className: "h-4 w-4" })
					}),
					coverUrl === img.url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute right-2 top-2 rounded-md bg-primary px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground",
						children: "Cover"
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-2 border-t border-border p-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => onCoverChange(img.url),
							className: "inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Star, { className: "h-3.5 w-3.5" }), " Cover"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void remove(i),
							className: "inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-destructive",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), " Delete"]
						})]
					})
				]
			}, img.url))
		}) : null,
		preview ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "dialog",
			"aria-modal": "true",
			className: "fixed inset-0 z-100 grid place-items-center bg-black/80 p-6",
			onClick: () => setPreview(null),
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative max-h-full max-w-4xl",
				onClick: (e) => e.stopPropagation(),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: preview.url,
					alt: preview.alt_text ?? "Property image preview",
					className: "max-h-[80vh] w-full rounded-2xl object-contain"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					"aria-label": "Close preview",
					onClick: () => setPreview(null),
					className: "absolute -top-3 -right-3 grid h-9 w-9 place-items-center rounded-full bg-card text-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-5 w-5" })
				})]
			})
		}) : null
	] });
}
var inputClass = "h-11 w-full rounded-lg border border-border bg-elevated px-3 text-foreground placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-primary";
var labelClass = "mb-2 block text-sm font-medium text-foreground";
function Field({ label, htmlFor, required, children, hint }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			htmlFor,
			className: labelClass,
			children: [label, required ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-destructive",
				children: " *"
			}) : null]
		}),
		children,
		hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-subtle",
			children: hint
		}) : null
	] });
}
var emptyState = {
	source_url: "",
	last_checked_at: "",
	source_listing_id: "",
	title: "",
	price: "",
	currency: "JPY",
	country: "Japan",
	prefecture: "",
	city: "",
	address: "",
	latitude: "",
	longitude: "",
	property_type: "House",
	listing_type: "sale",
	bedrooms: "",
	bathrooms: "",
	land_area: "",
	building_area: "",
	year_built: "",
	description: "",
	features: "",
	nearby_places: ""
};
var fromRow = (row) => ({
	source_url: row.source_url ?? "",
	last_checked_at: row.last_checked_at ?? "",
	source_listing_id: row.source_listing_id,
	title: row.title,
	price: row.price != null ? String(row.price) : "",
	currency: row.currency,
	country: row.country,
	prefecture: row.prefecture ?? "",
	city: row.city ?? "",
	address: row.address ?? "",
	latitude: row.latitude != null ? String(row.latitude) : "",
	longitude: row.longitude != null ? String(row.longitude) : "",
	property_type: row.property_type ?? "",
	listing_type: row.listing_type,
	bedrooms: row.bedrooms != null ? String(row.bedrooms) : "",
	bathrooms: row.bathrooms != null ? String(row.bathrooms) : "",
	land_area: row.land_area != null ? String(row.land_area) : "",
	building_area: row.building_area != null ? String(row.building_area) : "",
	year_built: row.year_built != null ? String(row.year_built) : "",
	description: row.description ?? "",
	features: row.features.join(", "),
	nearby_places: row.nearby_places.join(", ")
});
var num = (v) => v.trim() === "" ? null : Number(v);
var list = (v) => v.split(",").map((s) => s.trim()).filter(Boolean);
function PropertyForm({ initial }) {
	const navigate = useNavigate();
	const [form, setForm] = (0, import_react.useState)(initial ? fromRow(initial) : emptyState);
	const [images, setImages] = (0, import_react.useState)(initial ? [...initial.property_images].sort((a, b) => a.sort_order - b.sort_order).map((i) => ({
		...i.id ? { id: i.id } : {},
		url: i.url,
		storage_path: i.storage_path,
		alt_text: i.alt_text
	})) : []);
	const [coverUrl, setCoverUrl] = (0, import_react.useState)(initial?.cover_image_url ?? null);
	const [errors, setErrors] = (0, import_react.useState)({});
	const [message, setMessage] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const set = (key) => (value) => setForm((f) => ({
		...f,
		[key]: value
	}));
	const validate = (status) => {
		const e = {};
		if (!form.source_listing_id.trim()) e["source_listing_id"] = "Source listing ID is required.";
		if (status === "published" && !form.source_url.trim()) e["source_url"] = "A source URL is required before publishing.";
		if (status === "published" && !form.last_checked_at.trim()) e["last_checked_at"] = "A check date is required before publishing.";
		if (!form.title.trim()) e["title"] = "Title is required.";
		if (!form.country.trim()) e["country"] = "Country is required.";
		if (!form.currency.trim()) e["currency"] = "Currency is required.";
		if (form.price.trim() === "" || Number.isNaN(Number(form.price)) || Number(form.price) < 0) e["price"] = "Enter a valid price.";
		if (form.source_url.trim() && !/^https?:\/\//i.test(form.source_url.trim())) e["source_url"] = "Source URL must start with http:// or https://";
		if (form.latitude.trim() && Math.abs(Number(form.latitude)) > 90) e["latitude"] = "Latitude must be between -90 and 90.";
		if (form.longitude.trim() && Math.abs(Number(form.longitude)) > 180) e["longitude"] = "Longitude must be between -180 and 180.";
		setErrors(e);
		return Object.keys(e).length === 0;
	};
	const save = async (status) => {
		setMessage(null);
		if (!validate(status)) return;
		if (status === "published" && images.length === 0) {
			setMessage("Add at least one image before publishing.");
			return;
		}
		setSaving(true);
		try {
			const { data: userData } = await supabase.auth.getUser();
			const payload = {
				source_url: form.source_url.trim() || null,
				last_checked_at: form.last_checked_at.trim() || null,
				source_listing_id: form.source_listing_id.trim(),
				title: form.title.trim(),
				price: num(form.price),
				currency: form.currency.trim().toUpperCase(),
				country: form.country.trim(),
				prefecture: form.prefecture.trim() || null,
				city: form.city.trim() || null,
				address: form.address.trim() || null,
				latitude: num(form.latitude),
				longitude: num(form.longitude),
				property_type: form.property_type.trim() || null,
				listing_type: form.listing_type,
				bedrooms: num(form.bedrooms),
				bathrooms: num(form.bathrooms),
				land_area: num(form.land_area),
				building_area: num(form.building_area),
				year_built: num(form.year_built),
				description: form.description.trim() || null,
				features: list(form.features),
				nearby_places: list(form.nearby_places),
				cover_image_url: coverUrl ?? images[0]?.url ?? null,
				status
			};
			let propertyId = initial?.id ?? null;
			if (propertyId) {
				const { error } = await supabase.from("properties").update(payload).eq("id", propertyId);
				if (error) throw error;
			} else {
				const { data, error } = await supabase.from("properties").insert({
					...payload,
					created_by: userData.user?.id ?? null
				}).select("id").single();
				if (error) throw error;
				propertyId = data.id;
			}
			await supabase.from("property_images").delete().eq("property_id", propertyId);
			if (images.length > 0) {
				const { error } = await supabase.from("property_images").insert(images.map((img, i) => ({
					property_id: propertyId,
					url: img.url,
					storage_path: img.storage_path,
					alt_text: img.alt_text,
					sort_order: i
				})));
				if (error) throw error;
			}
			navigate({ to: "/admin" });
		} catch (err) {
			const e = err;
			if (e.code === "23505") {
				setErrors((prev) => ({
					...prev,
					source_listing_id: "A property with this source listing ID already exists."
				}));
				setMessage("Duplicate source listing ID — this listing has already been added.");
			} else setMessage(e.message ?? "Could not save the property.");
		} finally {
			setSaving(false);
		}
	};
	const remove = async () => {
		if (!initial) return;
		if (!window.confirm("Delete this property and its images? This cannot be undone.")) return;
		setSaving(true);
		const paths = images.map((i) => i.storage_path).filter((p) => Boolean(p));
		if (paths.length > 0) await supabase.storage.from("property-images").remove(paths);
		const { error } = await supabase.from("properties").delete().eq("id", initial.id);
		setSaving(false);
		if (error) {
			setMessage(error.message);
			return;
		}
		navigate({ to: "/admin" });
	};
	const err = (key) => errors[key] ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "mt-1 text-xs text-destructive",
		role: "alert",
		children: errors[key]
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: (e) => {
			e.preventDefault();
			save("published");
		},
		className: "space-y-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-border bg-card p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold text-foreground",
						children: "Source"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Enter details manually from sources you are authorized to reuse."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-5 grid gap-5 md:grid-cols-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
								label: "Source URL",
								htmlFor: "source_url",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "source_url",
									className: inputClass,
									value: form.source_url,
									onChange: (e) => set("source_url")(e.target.value),
									placeholder: "https://example.com/listing/123"
								}), err("source_url")]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
								label: "Source listing ID",
								htmlFor: "source_listing_id",
								required: true,
								hint: "Must be unique.",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "source_listing_id",
									className: inputClass,
									value: form.source_listing_id,
									onChange: (e) => set("source_listing_id")(e.target.value),
									placeholder: "ABC-12345"
								}), err("source_listing_id")]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Last checked",
								htmlFor: "last_checked_at",
								hint: "Enter only after verifying the original listing source.",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "last_checked_at",
									type: "date",
									className: inputClass,
									value: form.last_checked_at,
									onChange: (e) => set("last_checked_at")(e.target.value)
								})
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-border bg-card p-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold text-foreground",
					children: "Listing"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 grid gap-5 md:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "md:col-span-2",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
								label: "Title",
								htmlFor: "title",
								required: true,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: "title",
									className: inputClass,
									value: form.title,
									onChange: (e) => set("title")(e.target.value),
									placeholder: "Traditional kominka with garden"
								}), err("title")]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
							label: "Price",
							htmlFor: "price",
							required: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "price",
								type: "number",
								min: "0",
								className: inputClass,
								value: form.price,
								onChange: (e) => set("price")(e.target.value)
							}), err("price")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
							label: "Currency",
							htmlFor: "currency",
							required: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "currency",
								className: inputClass,
								value: form.currency,
								onChange: (e) => set("currency")(e.target.value),
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "JPY",
										children: "JPY"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "USD",
										children: "USD"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "EUR",
										children: "EUR"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: "GBP",
										children: "GBP"
									})
								]
							}), err("currency")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Property type",
							htmlFor: "property_type",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "property_type",
								className: inputClass,
								value: form.property_type,
								onChange: (e) => set("property_type")(e.target.value),
								placeholder: "House, Apartment, Land…"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Listing type",
							htmlFor: "listing_type",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								id: "listing_type",
								className: inputClass,
								value: form.listing_type,
								onChange: (e) => set("listing_type")(e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "sale",
									children: "For sale"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "rent",
									children: "For rent"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Bedrooms / rooms",
							htmlFor: "bedrooms",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "bedrooms",
								type: "number",
								min: "0",
								className: inputClass,
								value: form.bedrooms,
								onChange: (e) => set("bedrooms")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Bathrooms",
							htmlFor: "bathrooms",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "bathrooms",
								type: "number",
								min: "0",
								className: inputClass,
								value: form.bathrooms,
								onChange: (e) => set("bathrooms")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Land area (m²)",
							htmlFor: "land_area",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "land_area",
								type: "number",
								min: "0",
								className: inputClass,
								value: form.land_area,
								onChange: (e) => set("land_area")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Building area (m²)",
							htmlFor: "building_area",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "building_area",
								type: "number",
								min: "0",
								className: inputClass,
								value: form.building_area,
								onChange: (e) => set("building_area")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Year built",
							htmlFor: "year_built",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "year_built",
								type: "number",
								className: inputClass,
								value: form.year_built,
								onChange: (e) => set("year_built")(e.target.value)
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-border bg-card p-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold text-foreground",
					children: "Location"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 grid gap-5 md:grid-cols-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
							label: "Country",
							htmlFor: "country",
							required: true,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "country",
								className: inputClass,
								value: form.country,
								onChange: (e) => set("country")(e.target.value)
							}), err("country")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Prefecture / state",
							htmlFor: "prefecture",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "prefecture",
								className: inputClass,
								value: form.prefecture,
								onChange: (e) => set("prefecture")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "City",
							htmlFor: "city",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "city",
								className: inputClass,
								value: form.city,
								onChange: (e) => set("city")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Address",
							htmlFor: "address",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "address",
								className: inputClass,
								value: form.address,
								onChange: (e) => set("address")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
							label: "Latitude",
							htmlFor: "latitude",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "latitude",
								type: "number",
								step: "any",
								className: inputClass,
								value: form.latitude,
								onChange: (e) => set("latitude")(e.target.value)
							}), err("latitude")]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Field, {
							label: "Longitude",
							htmlFor: "longitude",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "longitude",
								type: "number",
								step: "any",
								className: inputClass,
								value: form.longitude,
								onChange: (e) => set("longitude")(e.target.value)
							}), err("longitude")]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-border bg-card p-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold text-foreground",
					children: "Details"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 grid gap-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Description",
							htmlFor: "description",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								id: "description",
								rows: 6,
								className: "w-full rounded-lg border border-border bg-elevated p-3 text-foreground placeholder:text-subtle focus:outline-none focus:ring-2 focus:ring-primary",
								value: form.description,
								onChange: (e) => set("description")(e.target.value)
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Features / tags",
							htmlFor: "features",
							hint: "Comma separated.",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "features",
								className: inputClass,
								value: form.features,
								onChange: (e) => set("features")(e.target.value),
								placeholder: "Renovated, Garden, Near station"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
							label: "Nearby places",
							htmlFor: "nearby_places",
							hint: "Comma separated.",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "nearby_places",
								className: inputClass,
								value: form.nearby_places,
								onChange: (e) => set("nearby_places")(e.target.value),
								placeholder: "Supermarket 400m, JR station 1.2km"
							})
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "rounded-2xl border border-border bg-card p-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-lg font-semibold text-foreground",
						children: "Image gallery"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted-foreground",
						children: "Upload multiple authorized images, drag to reorder, pick a cover, preview or delete."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImageUploader, {
							images,
							onChange: setImages,
							coverUrl,
							onCoverChange: setCoverUrl
						})
					})
				]
			}),
			message ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: message
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						size: "lg",
						disabled: saving,
						children: [saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : null, "Publish"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "outline",
						size: "lg",
						disabled: saving,
						onClick: () => void save("draft"),
						children: "Save draft"
					}),
					initial ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "ghost",
						size: "lg",
						disabled: saving,
						onClick: () => void remove(),
						children: "Delete property"
					}) : null
				]
			})
		]
	});
}
//#endregion
export { PropertyForm as t };
