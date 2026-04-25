"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

export default function EditProductPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const res = await fetch(`/api/products/${params.id}`);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.error || "Failed to fetch product");
        }

        setName(data.name ?? "");
        setDescription(data.description ?? "");
        setCategory(data.category ?? "");
        setPrice(String(data.price ?? ""));
        setStock(String(data.stock ?? ""));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        setLoading(false);
      }
    };

    if (params?.id) fetchProduct();
  }, [params?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!name || !price || !stock) {
      setError("Name, price, and stock are required.");
      return;
    }

    try {
      setSaving(true);

      const res = await fetch(`/api/products/${params.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          description,
          category,
          price: Number(price),
          stock: Number(stock),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to update product");
      }

      router.push("/merchantDashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-[#0d0d14] px-4 py-8">
        <div className="max-w-2xl mx-auto bg-white dark:bg-[#1a1828] rounded-2xl p-6 border border-slate-100 dark:border-white/[0.06]">
          <p className="text-sm text-slate-400">Loading product...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0d0d14] px-4 py-8">
      <div className="max-w-2xl mx-auto bg-white dark:bg-[#1a1828] rounded-2xl p-6 border border-slate-100 dark:border-white/[0.06]">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-800 dark:text-white">
            Edit Product
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Update your product details
          </p>
        </div>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-sm text-rose-600 dark:text-rose-400">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Product Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white dark:bg-[#141221] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 outline-none focus:border-violet-400 dark:focus:border-violet-500"
              placeholder="Enter product name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white dark:bg-[#141221] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 outline-none focus:border-violet-400 dark:focus:border-violet-500"
              placeholder="Enter description"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              Category
            </label>
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl text-sm bg-white dark:bg-[#141221] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 outline-none focus:border-violet-400 dark:focus:border-violet-500"
              placeholder="Enter category"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                Price
              </label>
              <input
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white dark:bg-[#141221] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 outline-none focus:border-violet-400 dark:focus:border-violet-500"
                placeholder="Enter price"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                Stock
              </label>
              <input
                type="number"
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl text-sm bg-white dark:bg-[#141221] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 outline-none focus:border-violet-400 dark:focus:border-violet-500"
                placeholder="Enter stock"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={() => router.push("/merchantDashboard")}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 dark:border-white/[0.08] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-white/[0.04] transition-colors"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold bg-violet-500 text-white hover:bg-violet-600 transition-colors disabled:opacity-60"
            >
              {saving ? "Saving..." : "Update Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}