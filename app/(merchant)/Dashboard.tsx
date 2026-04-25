"use client";

import { useEffect, useState } from "react";
import type { NavItem } from "./merchantDashboard/page";

interface Product {
  _id: string;
  name: string;
  price: number;
  stock: number;
  category?: string;
  description?: string;
  createdAt: string;
}

interface DashboardProps {
  onNavigate: (id: NavItem) => void;
}

function StatCard({
  label,
  value,
  sub,
  gradient,
  icon,
}: {
  label: string;
  value: string | number;
  sub?: string;
  gradient: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="relative bg-white dark:bg-[#1a1828] rounded-2xl p-5 border border-slate-100 dark:border-white/[0.06] overflow-hidden group hover:shadow-lg hover:shadow-violet-500/5 dark:hover:shadow-violet-500/10 transition-all duration-300">
      <div className={`absolute inset-0 opacity-[0.03] dark:opacity-[0.06] ${gradient}`} />
      <div className="relative flex items-start justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-500 mb-2">
            {label}
          </p>
          <p className="text-2xl font-bold text-slate-800 dark:text-white font-display leading-none">
            {value}
          </p>
          {sub && (
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1.5">{sub}</p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${gradient} text-white flex-shrink-0`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function CategoryBadge({ category }: { category?: string }) {
  if (!category) return <span className="text-slate-300 dark:text-slate-600 text-xs">—</span>;
  return (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold bg-violet-50 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 border border-violet-100 dark:border-violet-500/20">
      {category}
    </span>
  );
}

export default function Dashboard({ onNavigate }: DashboardProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products");
        if (!res.ok) throw new Error("Failed to fetch products");
        const data = await res.json();
        setProducts(Array.isArray(data) ? data : data.products ?? []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Could not load products");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const totalProducts = products.length;
  const totalStock = products.reduce((sum, p) => sum + (p.stock ?? 0), 0);
  const avgPrice =
    totalProducts > 0
      ? (products.reduce((sum, p) => sum + p.price, 0) / totalProducts).toFixed(2)
      : "0.00";
  const lowStock = products.filter((p) => p.stock <= 5).length;

  const recent = [...products]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 8);

  return (
    <div className="px-4 lg:px-6 py-6 space-y-6 max-w-7xl mx-auto">

      {/* ── Welcome banner ── */}
      <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-violet-600 via-violet-500 to-orange-400 p-6 text-white">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-4 -right-4 w-40 h-40 rounded-full bg-white/20" />
          <div className="absolute -bottom-8 -left-4 w-32 h-32 rounded-full bg-white/10" />
        </div>
        <div className="relative flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-violet-100 text-xs font-semibold uppercase tracking-widest mb-1">
              Welcome back
            </p>
            <h2 className="text-xl sm:text-2xl font-bold font-display leading-tight">
              Your Store Overview
            </h2>
            <p className="text-violet-100/80 text-sm mt-1">
              {totalProducts} product{totalProducts !== 1 ? "s" : ""} listed · {totalStock} units in stock
            </p>
          </div>
          <button
            onClick={() => onNavigate("products")}
            className="flex-shrink-0 inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm border border-white/25 text-white text-sm font-semibold px-4 py-2.5 rounded-xl transition-all duration-200 hover:scale-[1.02] active:scale-100"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            Add Product
          </button>
        </div>
      </div>

      {/* ── Stats ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          label="Total Products"
          value={totalProducts}
          sub="In your catalog"
          gradient="bg-gradient-to-br from-violet-500 to-violet-600"
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" />
            </svg>
          }
        />
        <StatCard
          label="Total Stock"
          value={totalStock}
          sub="Units available"
          gradient="bg-gradient-to-br from-orange-400 to-orange-500"
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
            </svg>
          }
        />
        <StatCard
          label="Avg. Price"
          value={`₹${avgPrice}`}
          sub="Per product"
          gradient="bg-gradient-to-br from-emerald-400 to-teal-500"
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 000 7h5a3.5 3.5 0 010 7H6" />
            </svg>
          }
        />
        <StatCard
          label="Low Stock"
          value={lowStock}
          sub="Need restocking"
          gradient="bg-gradient-to-br from-rose-400 to-rose-500"
          icon={
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          }
        />
      </div>

      {/* ── Recent products table ── */}
      <div className="bg-white dark:bg-[#1a1828] rounded-2xl border border-slate-100 dark:border-white/[0.06] overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-white/[0.06]">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white font-display">
              Recent Products
            </h3>
            <p className="text-[11px] text-slate-400 mt-0.5">Your latest listings</p>
          </div>
          <button
            onClick={() => onNavigate("products")}
            className="text-xs font-semibold text-violet-500 hover:text-violet-600 dark:text-violet-400 dark:hover:text-violet-300 transition-colors flex items-center gap-1"
          >
            Add new
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <div className="flex flex-col items-center gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-violet-500/30 border-t-violet-500 animate-spin" />
              <p className="text-sm text-slate-400">Loading products...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-16">
            <div className="text-center">
              <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-500/10 flex items-center justify-center mx-auto mb-3">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-rose-400">
                  <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <p className="text-sm text-slate-500 dark:text-slate-400">{error}</p>
            </div>
          </div>
        ) : recent.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500/10 to-orange-400/10 border border-violet-100 dark:border-violet-500/20 flex items-center justify-center mb-4">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-violet-400">
                <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" /><line x1="3" y1="6" x2="21" y2="6" />
                <path d="M12 11v6M9 14h6" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">No products yet</p>
            <p className="text-xs text-slate-400 mt-1 mb-4 text-center">Add your first product to get started</p>
            <button
              onClick={() => onNavigate("products")}
              className="inline-flex items-center gap-2 bg-gradient-to-r from-violet-500 to-violet-600 text-white text-sm font-semibold px-4 py-2 rounded-xl hover:shadow-lg hover:shadow-violet-500/25 transition-all duration-200 hover:scale-[1.02] active:scale-100"
            >
              Add First Product
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-slate-50 dark:bg-white/[0.02]">
                  <th className="text-left text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-5 py-3">Product</th>
                  <th className="text-left text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-4 py-3 hidden sm:table-cell">Category</th>
                  <th className="text-right text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-4 py-3">Price</th>
                  <th className="text-right text-[10px] font-semibold uppercase tracking-widest text-slate-400 px-5 py-3">Stock</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-white/[0.04]">
                {recent.map((product) => (
                  <tr key={product._id} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02] transition-colors group">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-100 to-orange-50 dark:from-violet-500/10 dark:to-orange-400/10 border border-violet-100 dark:border-violet-500/10 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-violet-500 dark:text-violet-400">
                            {product.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-700 dark:text-slate-200 truncate max-w-[140px] sm:max-w-[200px]">
                            {product.name}
                          </p>
                          {product.description && (
                            <p className="text-[11px] text-slate-400 truncate max-w-[140px] sm:max-w-[200px]">
                              {product.description}
                            </p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 hidden sm:table-cell">
                      <CategoryBadge category={product.category} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <span className="font-semibold text-slate-700 dark:text-slate-200">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span
                        className={`inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full text-xs font-semibold ${
                          product.stock <= 5
                            ? "bg-rose-50 dark:bg-rose-500/10 text-rose-500 dark:text-rose-400"
                            : product.stock <= 20
                            ? "bg-orange-50 dark:bg-orange-500/10 text-orange-500 dark:text-orange-400"
                            : "bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        }`}
                      >
                        {product.stock}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}