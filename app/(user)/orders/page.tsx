"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Navbar from "../../components/Navbar";

type OrderProduct = {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
  createdAt?: string;
  updatedAt?: string;
};

type OrderItem = {
  _id: string;
  quantity: number;
  product: OrderProduct;
};

type OrderAddress = {
  name: string;
  phone: string;
  city: string;
  pincode: string;
  state: string;
  country: string;
};

type Order = {
  _id: string;
  user: string;
  items: OrderItem[];
  totalAmount: number;
  address: OrderAddress;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export default function OrdersPage() {
  const [userId, setUserId] = useState("");
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUserId = localStorage.getItem("userId") || "";
      setUserId(storedUserId);

      if (!storedUserId) {
        setError("Please login first to view your orders.");
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        if (!userId) return;

        setLoading(true);
        setError("");

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_BASE_URL}/api/orders?userId=${userId}`,
          {
            cache: "no-store",
          }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.message || data?.error || "Failed to fetch orders");
        }

        setOrders(data?.orders || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load orders");
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [userId]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "All") return orders;
    return orders.filter(
      (order) => order.status.toLowerCase() === statusFilter.toLowerCase()
    );
  }, [orders, statusFilter]);

  const totalOrders = orders.length;

  const totalSpent = useMemo(() => {
    return orders.reduce((acc, order) => acc + order.totalAmount, 0);
  }, [orders]);

  const totalItems = useMemo(() => {
    return orders.reduce(
      (acc, order) =>
        acc + order.items.reduce((itemAcc, item) => itemAcc + item.quantity, 0),
      0
    );
  }, [orders]);

  const formatDate = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusClasses = (status: string) => {
    const normalized = status.toLowerCase();

    if (normalized === "pending") {
      return "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-300";
    }

    if (normalized === "delivered") {
      return "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300";
    }

    if (normalized === "cancelled") {
      return "border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300";
    }

    if (normalized === "shipped") {
      return "border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-500/20 dark:bg-blue-500/10 dark:text-blue-300";
    }

    return "border-slate-200 bg-slate-50 text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300";
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0d0d14] dark:text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8">
          <p className="text-sm font-semibold text-violet-600 dark:text-violet-300">
            Order history
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Your orders
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400">
            Track your previous purchases, delivery details, and order status from one place.
          </p>
        </section>

        {error ? (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        {!loading && !error && orders.length > 0 ? (
          <section className="mb-8 grid gap-4 md:grid-cols-3">
            <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/[0.06] dark:bg-[#171624]">
              <p className="text-sm text-slate-500 dark:text-slate-400">Total orders</p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {totalOrders}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/[0.06] dark:bg-[#171624]">
              <p className="text-sm text-slate-500 dark:text-slate-400">Total spent</p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                ₹{totalSpent}
              </p>
            </div>

            <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/[0.06] dark:bg-[#171624]">
              <p className="text-sm text-slate-500 dark:text-slate-400">Items ordered</p>
              <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">
                {totalItems}
              </p>
            </div>
          </section>
        ) : null}

        {!loading && !error && orders.length > 0 ? (
          <section className="mb-6 flex flex-wrap items-center gap-3">
            {["All", "pending", "shipped", "delivered", "cancelled"].map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status)}
                  className={`rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                    active
                      ? "bg-gradient-to-r from-violet-500 to-orange-400 text-white shadow-lg shadow-violet-500/20"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]"
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </section>
        ) : null}

        {loading ? (
          <div className="space-y-5">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-3xl border border-slate-200/70 bg-white dark:border-white/[0.06] dark:bg-[#171624]"
              />
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-white/[0.08] dark:bg-[#171624]">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-orange-400/10 text-violet-600 dark:text-violet-300">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              >
                <path d="M9 12h6" />
                <path d="M9 16h6" />
                <path d="M9 8h6" />
                <path d="M5 3h14a2 2 0 0 1 2 2v14l-4-2-4 2-4-2-4 2V5a2 2 0 0 1 2-2Z" />
              </svg>
            </div>

            <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">
              No orders found
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {orders.length === 0
                ? "You have not placed any orders yet."
                : "No orders match the selected status."}
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-orange-400 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <section className="space-y-6">
            {filteredOrders.map((order) => (
              <article
                key={order._id}
                className="overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm dark:border-white/[0.06] dark:bg-[#171624]"
              >
                <div className="border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Order ID
                      </p>
                      <p className="mt-1 break-all text-sm font-semibold text-slate-900 dark:text-white">
                        {order._id}
                      </p>
                      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${getStatusClasses(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                      <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2 dark:border-white/[0.08] dark:bg-white/[0.04]">
                        <p className="text-xs text-slate-500 dark:text-slate-400">Total</p>
                        <p className="text-lg font-bold text-slate-900 dark:text-white">
                          ₹{order.totalAmount}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid gap-6 px-5 py-5 lg:grid-cols-[1.4fr_0.8fr]">
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                      Items in this order
                    </h2>

                    <div className="mt-4 space-y-4">
                      {order.items.map((item) => (
                        <div
                          key={item._id}
                          className="rounded-2xl border border-slate-200/70 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-white/[0.03]"
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-semibold text-violet-600 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
                                  {item.product.category}
                                </span>
                                <span className="inline-flex rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                                  Qty: {item.quantity}
                                </span>
                              </div>

                              <h3 className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
                                {item.product.name}
                              </h3>

                              <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                                {item.product.description}
                              </p>
                            </div>

                            <div className="shrink-0 sm:text-right">
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                Unit price
                              </p>
                              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
                                ₹{item.product.price}
                              </p>

                              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                                Line total
                              </p>
                              <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                                ₹{item.product.price * item.quantity}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <aside className="rounded-2xl border border-slate-200/70 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-white/[0.03]">
                    <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                      Delivery address
                    </h3>

                    <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {order.address.name}
                      </p>
                      <p>{order.address.phone}</p>
                      <p>
                        {order.address.city}, {order.address.state}
                      </p>
                      <p>{order.address.pincode}</p>
                      <p>{order.address.country}</p>
                    </div>

                    <div className="mt-6 border-t border-slate-200 pt-4 dark:border-white/[0.06]">
                      <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                        Summary
                      </h4>

                      <div className="mt-3 space-y-3">
                        <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                          <span>Products</span>
                          <span>{order.items.length}</span>
                        </div>

                        <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                          <span>Units</span>
                          <span>
                            {order.items.reduce((acc, item) => acc + item.quantity, 0)}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                          <span>Status</span>
                          <span className="capitalize">{order.status}</span>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-sm dark:border-white/[0.06]">
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            Total paid
                          </span>
                          <span className="text-lg font-bold text-slate-900 dark:text-white">
                            ₹{order.totalAmount}
                          </span>
                        </div>
                      </div>
                    </div>
                  </aside>
                </div>
              </article>
            ))}
          </section>
        )}
      </main>
    </div>
  );
}