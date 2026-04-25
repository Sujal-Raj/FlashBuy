"use client";

import { useEffect, useState } from "react";

type Product = {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
};

type ProductCardProps = {
  product: Product;
  onAddedToCart?: () => void;
};

export default function ProductCard({
  product,
  onAddedToCart,
}: ProductCardProps) {
  const [userId, setUserId] = useState<string>("");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUserId = localStorage.getItem("userId") || "";
      setUserId(storedUserId);
    }
  }, []);

  const handleAddToCart = async () => {
    try {
      setAdding(true);
      setError("");
      setAdded(false);

      if (!userId) {
        throw new Error("Please login first");
      }

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/cart/add`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          productId: product._id,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || data?.error || "Failed to add product to cart");
      }

      setAdded(true);
      onAddedToCart?.();

      setTimeout(() => setAdded(false), 1800);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="group rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-violet-500/10 dark:border-white/[0.06] dark:bg-[#171624]">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <span className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-semibold text-violet-600 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
            {product.category}
          </span>

          <h3 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
            {product.name}
          </h3>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-violet-500/10 to-orange-400/10 p-3 text-violet-600 dark:text-violet-300">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
            {/* e x1="3" y1="6" x2="21" y2="6" /> */}
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
        </div>
      </div>

      <p className="line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
        {product.description}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-white/[0.06]">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-500">Price</p>
          <p className="text-xl font-bold text-slate-900 dark:text-white">
            ₹{product.price}
          </p>
        </div>

        <div className="text-right">
          <p className="text-xs text-slate-500 dark:text-slate-500">Stock</p>
          <p
            className={`text-sm font-semibold ${
              product.stock > 10
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-orange-500 dark:text-orange-400"
            }`}
          >
            {product.stock} available
          </p>
        </div>
      </div>

      <div className="mt-5">
        <button
          onClick={handleAddToCart}
          disabled={adding || product.stock === 0 || !userId}
          className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-orange-400 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {adding ? "Adding..." : added ? "Added to cart" : "Add to cart"}
        </button>

        {error ? <p className="mt-2 text-xs text-rose-500">{error}</p> : null}
        {!userId ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Login required to add items to cart.
          </p>
        ) : null}
      </div>
    </div>
  );
}