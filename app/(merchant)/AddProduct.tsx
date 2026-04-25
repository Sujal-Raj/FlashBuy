"use client";

import { useState } from "react";

interface ProductForm {
  name: string;
  description: string;
  category: string;
  price: string;
  stock: string;
}

interface FieldProps {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}

function Field({ label, required, hint, children }: FieldProps) {
  return (
    <div className="space-y-1.5">
      <label className="flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">
        {label}
        {required && <span className="text-violet-500 text-[10px]">*</span>}
      </label>
      {children}
      {hint && <p className="text-[11px] text-slate-400 dark:text-slate-500">{hint}</p>}
    </div>
  );
}

const inputClass = `
  w-full px-3.5 py-2.5 rounded-xl text-sm
  bg-slate-50 dark:bg-white/[0.04]
  border border-slate-200 dark:border-white/[0.08]
  text-slate-800 dark:text-slate-100
  placeholder:text-slate-400 dark:placeholder:text-slate-600
  outline-none
  focus:border-violet-400 dark:focus:border-violet-500
  focus:ring-2 focus:ring-violet-400/20 dark:focus:ring-violet-500/20
  transition-all duration-200
`;

const CATEGORIES = [
  "Electronics",
  "Clothing & Apparel",
  "Home & Kitchen",
  "Books",
  "Sports & Fitness",
  "Beauty & Personal Care",
  "Toys & Games",
  "Automotive",
  "Food & Grocery",
  "Other",
];

export default function AddProduct() {
  const [form, setForm] = useState<ProductForm>({
    name: "",
    description: "",
    category: "",
    price: "",
    stock: "",
  });

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [createdProduct, setCreatedProduct] = useState<Record<string, unknown> | null>(null);

  const set = (key: keyof ProductForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    setForm((prev) => ({ ...prev, [key]: e.target.value }));
    setError("");
  };

  const validate = (): string | null => {
    if (!form.name.trim()) return "Product name is required.";
    if (!form.price || isNaN(Number(form.price)) || Number(form.price) < 0)
      return "Enter a valid price.";
    if (form.stock && (isNaN(Number(form.stock)) || Number(form.stock) < 0))
      return "Stock must be a non-negative number.";
    return null;
  };

  const handleSubmit = async () => {
    const err = validate();
    if (err) { setError(err); return; }

    setLoading(true);
    setError("");

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || undefined,
        category: form.category || undefined,
        price: Number(form.price),
        stock: form.stock ? Number(form.stock) : 0,
      };

      const res = await fetch("/api/products/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error ?? "Failed to create product");

      setCreatedProduct(data);
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({ name: "", description: "", category: "", price: "", stock: "" });
    setSuccess(false);
    setCreatedProduct(null);
    setError("");
  };

  // ── Success state ─────────────────────────────────────────────────────────
  if (success && createdProduct) {
    return (
      <div className="px-4 lg:px-6 py-6 max-w-2xl mx-auto">
        <div className="bg-white dark:bg-[#1a1828] rounded-2xl border border-slate-100 dark:border-white/[0.06] overflow-hidden">
          <div className="bg-gradient-to-br from-violet-500 via-violet-600 to-orange-400 p-8 text-center text-white">
            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center mx-auto mb-4 border border-white/30">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <h2 className="text-xl font-bold font-display mb-1">Product Created!</h2>
            <p className="text-violet-100/80 text-sm">Your product has been listed successfully.</p>
          </div>

          <div className="p-6 space-y-3">
            {[
              { label: "Name", value: String(createdProduct.name ?? "") },
              { label: "Price", value: `₹${Number(createdProduct.price ?? 0).toLocaleString("en-IN")}` },
              { label: "Stock", value: String(createdProduct.stock ?? 0) + " units" },
              { label: "Category", value: String(createdProduct.category ?? "—") },
            ].map(({ label, value }) => (
              <div key={label} className="flex items-center justify-between py-2.5 border-b border-slate-50 dark:border-white/[0.04] last:border-0">
                <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">{label}</span>
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{value}</span>
              </div>
            ))}
          </div>

          <div className="px-6 pb-6 flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleReset}
              className="flex-1 flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-violet-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:shadow-lg hover:shadow-violet-500/25 transition-all duration-200 hover:scale-[1.01] active:scale-100"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Add Another Product
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Form ──────────────────────────────────────────────────────────────────
  return (
    <div className="px-4 lg:px-6 py-6 max-w-2xl mx-auto">

      {/* Header */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white font-display">
          List a New Product
        </h2>
        <p className="text-sm text-slate-400 mt-0.5">
          Fill in the details below to add a product to your store.
        </p>
      </div>

      <div className="bg-white dark:bg-[#1a1828] rounded-2xl border border-slate-100 dark:border-white/[0.06] overflow-hidden">

        {/* Gradient accent bar */}
        <div className="h-1 bg-gradient-to-r from-violet-500 via-purple-500 to-orange-400" />

        <div className="p-5 sm:p-6 space-y-5">

          {error && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 text-sm">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="flex-shrink-0 mt-0.5">
                <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Name */}
          <Field label="Product Name" required>
            <input
              type="text"
              placeholder="e.g. Wireless Noise-Cancelling Headphones"
              value={form.name}
              onChange={set("name")}
              className={inputClass}
              maxLength={120}
            />
          </Field>

          {/* Description */}
          <Field label="Description" hint="Optional — helps customers understand your product.">
            <textarea
              placeholder="Describe your product, its features, and benefits..."
              value={form.description}
              onChange={set("description")}
              rows={4}
              className={`${inputClass} resize-none leading-relaxed`}
              maxLength={1000}
            />
            <p className="text-[11px] text-slate-400 text-right -mt-1">
              {form.description.length}/1000
            </p>
          </Field>

          {/* Category */}
          <Field label="Category">
            <div className="relative">
              <select
                value={form.category}
                onChange={set("category")}
                className={`${inputClass} appearance-none cursor-pointer pr-9`}
              >
                <option value="">Select a category...</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
          </Field>

          {/* Price & Stock */}
          <div className="grid grid-cols-2 gap-4">
            <Field label="Price (₹)" required>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-400">₹</span>
                <input
                  type="number"
                  placeholder="0.00"
                  value={form.price}
                  onChange={set("price")}
                  className={`${inputClass} pl-7`}
                  min="0"
                  step="0.01"
                />
              </div>
            </Field>

            <Field label="Stock (units)" hint="Leave 0 if out of stock.">
              <input
                type="number"
                placeholder="0"
                value={form.stock}
                onChange={set("stock")}
                className={inputClass}
                min="0"
                step="1"
              />
            </Field>
          </div>

          {/* Preview card */}
          {form.name && (
            <div className="rounded-xl border border-dashed border-slate-200 dark:border-white/10 p-4 bg-slate-50/50 dark:bg-white/[0.02]">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-3">Preview</p>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-100 to-orange-50 dark:from-violet-500/10 dark:to-orange-400/10 border border-violet-100 dark:border-violet-500/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-bold text-violet-500">
                    {form.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-slate-700 dark:text-slate-200 text-sm truncate">{form.name}</p>
                  {form.category && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20 mt-1">
                      {form.category}
                    </span>
                  )}
                  {form.description && (
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">{form.description}</p>
                  )}
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="font-bold text-sm text-slate-800 dark:text-white">
                    {form.price ? `₹${Number(form.price).toLocaleString("en-IN")}` : "—"}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {form.stock ? `${form.stock} units` : "0 units"}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="px-5 sm:px-6 py-4 bg-slate-50/60 dark:bg-white/[0.02] border-t border-slate-100 dark:border-white/[0.06] flex flex-col-reverse sm:flex-row gap-3 justify-end">
          <button
            onClick={handleReset}
            disabled={loading}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-white/[0.08] hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-700 dark:hover:text-slate-200 transition-all duration-200 disabled:opacity-50"
          >
            Clear
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="flex items-center justify-center gap-2 bg-gradient-to-r from-violet-500 to-violet-600 text-white text-sm font-semibold px-6 py-2.5 rounded-xl hover:shadow-lg hover:shadow-violet-500/30 transition-all duration-200 hover:scale-[1.01] active:scale-100 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100 disabled:hover:shadow-none"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                Create Product
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}