"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { NavItem } from "./merchantDashboard/page";

interface Product {
  _id: string;
  name: string;
  description?: string;
  category?: string;
  price: number;
  stock: number;
  createdAt: string;
  updatedAt: string;
}

interface DashboardProps {
  onNavigate: (id: NavItem) => void;
}

function StockBadge({ stock }: { stock: number }) {
  if (stock <= 5)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400 border border-rose-100 dark:border-rose-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-rose-400 inline-block" />
        {stock} left
      </span>
    );

  if (stock <= 20)
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-orange-50 dark:bg-orange-500/10 text-orange-500 dark:text-orange-400 border border-orange-100 dark:border-orange-500/20">
        <span className="w-1.5 h-1.5 rounded-full bg-orange-400 inline-block" />
        {stock} left
      </span>
    );

  return (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-500/20">
      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block" />
      {stock} in stock
    </span>
  );
}

function CategoryBadge({ category }: { category?: string }) {
  if (!category)
    return <span className="text-slate-300 dark:text-slate-600 text-xs">—</span>;

  return (
    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20">
      {category}
    </span>
  );
}

function ProductCard({
  product,
  onEdit,
  onDelete,
  deleting,
}: {
  product: Product;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  deleting: boolean;
}) {
  const initials = product.name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <div className="group bg-white dark:bg-[#1a1828] rounded-2xl border border-slate-100 dark:border-white/[0.06] overflow-hidden hover:shadow-xl hover:shadow-violet-500/5 dark:hover:shadow-violet-500/10 hover:-translate-y-0.5 transition-all duration-300">
      <div className="h-0.5 bg-gradient-to-r from-violet-500 via-purple-400 to-orange-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

      <div className="p-5">
        <div className="flex items-start gap-3.5 mb-4">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-violet-100 to-orange-50 dark:from-violet-500/15 dark:to-orange-400/10 border border-violet-100 dark:border-violet-500/15 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-violet-500 dark:text-violet-400">
              {initials}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-slate-800 dark:text-white text-sm leading-tight truncate">
              {product.name}
            </h3>

            {product.description && (
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                {product.description}
              </p>
            )}
          </div>
        </div>

        <div className="mb-3">
          <CategoryBadge category={product.category} />
        </div>

        <div className="flex items-end justify-between pt-3 border-t border-slate-50 dark:border-white/[0.04]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-0.5">
              Price
            </p>
            <p className="text-lg font-bold text-slate-800 dark:text-white leading-none">
              ₹{product.price.toLocaleString("en-IN")}
            </p>
          </div>

          <StockBadge stock={product.stock} />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button
            onClick={() => onEdit(product._id)}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-violet-500 text-white hover:bg-violet-600 transition-colors"
          >
            Edit
          </button>

          <button
            onClick={() => onDelete(product._id)}
            disabled={deleting}
            className="px-3 py-2 rounded-xl text-xs font-semibold bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-[#1a1828] rounded-2xl border border-slate-100 dark:border-white/[0.06] p-5 animate-pulse">
      <div className="flex items-start gap-3.5 mb-4">
        <div className="w-11 h-11 rounded-xl bg-slate-100 dark:bg-white/[0.06] flex-shrink-0" />
        <div className="flex-1 space-y-2 pt-1">
          <div className="h-3.5 bg-slate-100 dark:bg-white/[0.06] rounded-full w-3/4" />
          <div className="h-2.5 bg-slate-100 dark:bg-white/[0.04] rounded-full w-full" />
          <div className="h-2.5 bg-slate-100 dark:bg-white/[0.04] rounded-full w-2/3" />
        </div>
      </div>
      <div className="h-5 bg-slate-100 dark:bg-white/[0.06] rounded-full w-24 mb-3" />
      <div className="flex items-end justify-between pt-3 border-t border-slate-50 dark:border-white/[0.04]">
        <div className="space-y-1.5">
          <div className="h-2 bg-slate-100 dark:bg-white/[0.04] rounded-full w-8" />
          <div className="h-5 bg-slate-100 dark:bg-white/[0.06] rounded-full w-20" />
        </div>
        <div className="h-5 bg-slate-100 dark:bg-white/[0.06] rounded-full w-20" />
      </div>
    </div>
  );
}

export default function ProductsPage({ onNavigate }: DashboardProps) {
  const router = useRouter();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/products");
      if (!res.ok) throw new Error(`Error ${res.status}: Failed to fetch products`);

      const data = await res.json();
      setProducts(Array.isArray(data) ? data : data.products ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleEdit = (id: string) => {
    router.push(`/products/edit/${id}`);
  };

  const handleDelete = async (id: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this product?");
    if (!confirmed) return;

    try {
      setDeletingId(id);

      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        throw new Error(data?.error || "Failed to delete product");
      }

      setProducts((prev) => prev.filter((p) => p._id !== id));
    } catch (err) {
      alert(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeletingId(null);
    }
  };

  const categories = [
    "All",
    ...Array.from(new Set(products.map((p) => p.category).filter(Boolean) as string[])),
  ];

  const filtered = products.filter((p) => {
    const matchSearch =
      !search ||
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description?.toLowerCase().includes(search.toLowerCase()) ||
      p.category?.toLowerCase().includes(search.toLowerCase());

    const matchCategory = categoryFilter === "All" || p.category === categoryFilter;

    return matchSearch && matchCategory;
  });

  const totalStock = products.reduce((s, p) => s + p.stock, 0);

  const avgPrice =
    products.length > 0
      ? (products.reduce((s, p) => s + p.price, 0) / products.length).toFixed(0)
      : "0";

  const lowStockCount = products.filter((p) => p.stock <= 5).length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0d0d14] px-4 sm:px-6 lg:px-8 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white tracking-tight">
              Products
            </h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {loading
                ? "Loading..."
                : `${products.length} product${products.length !== 1 ? "s" : ""} in your catalog`}
            </p>
          </div>

          {!loading && !error && products.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-slate-400 flex-wrap">
              <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-white/[0.05] border border-slate-100 dark:border-white/[0.06]">
                Avg ₹{Number(avgPrice).toLocaleString("en-IN")}
              </span>

              <span className="px-2.5 py-1 rounded-lg bg-white dark:bg-white/[0.05] border border-slate-100 dark:border-white/[0.06]">
                {totalStock} units total
              </span>

              {lowStockCount > 0 && (
                <span className="px-2.5 py-1 rounded-lg bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 text-rose-500 dark:text-rose-400 font-semibold">
                  {lowStockCount} low stock
                </span>
              )}
            </div>
          )}
        </div>

        {!loading && !error && products.length > 0 && (
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <svg
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>

              <input
                type="text"
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl text-sm bg-white dark:bg-[#1a1828] border border-slate-200 dark:border-white/[0.08] text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 outline-none focus:border-violet-400 dark:focus:border-violet-500 focus:ring-2 focus:ring-violet-400/15 dark:focus:ring-violet-500/15 transition-all duration-200"
              />

              {search && (
                <button
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  >
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-0.5 flex-shrink-0">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`flex-shrink-0 px-3 py-2 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap ${
                    categoryFilter === cat
                      ? "bg-violet-500 text-white shadow-lg shadow-violet-500/25"
                      : "bg-white dark:bg-[#1a1828] border border-slate-200 dark:border-white/[0.08] text-slate-500 dark:text-slate-400 hover:border-violet-300 dark:hover:border-violet-500/40 hover:text-violet-600 dark:hover:text-violet-400"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        )}

        {loading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {!loading && error && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-100 dark:border-rose-500/20 flex items-center justify-center mb-4">
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="text-rose-400"
              >
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">
              Failed to load products
            </p>
            <p className="text-xs text-slate-400 mb-5">{error}</p>
            <button
              onClick={fetchProducts}
              className="px-4 py-2 rounded-xl text-sm font-semibold bg-violet-500 text-white hover:bg-violet-600 transition-colors"
            >
              Try again
            </button>
          </div>
        )}

        {!loading && !error && products.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-violet-500/10 to-orange-400/10 border border-violet-100 dark:border-violet-500/20 flex items-center justify-center mb-4">
              <svg
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                className="text-violet-400"
              >
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
                <line x1="3" y1="6" x2="21" y2="6" />
                <path d="M12 11v6M9 14h6" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">
              No products yet
            </p>
            <p className="text-xs text-slate-400">
              Add your first product to see it here.
            </p>
          </div>
        )}

        {!loading && !error && products.length > 0 && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/[0.05] flex items-center justify-center mb-4">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                className="text-slate-400"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-1">
              No results found
            </p>
            <p className="text-xs text-slate-400 mb-4">
              Try a different search or category filter.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setCategoryFilter("All");
              }}
              className="text-xs font-semibold text-violet-500 hover:text-violet-600 dark:text-violet-400 dark:hover:text-violet-300 transition-colors"
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && filtered.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filtered.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  deleting={deletingId === product._id}
                />
              ))}
            </div>

            <p className="text-center text-xs text-slate-400 pt-2 pb-4">
              Showing {filtered.length} of {products.length} products
            </p>
          </>
        )}
      </div>
    </div>
  );
}