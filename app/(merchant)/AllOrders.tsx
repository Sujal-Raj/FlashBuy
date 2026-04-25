"use client";

import { useEffect, useMemo, useState } from "react";

type OrderStatus = "pending" | "shipped" | "delivered";

type Product = {
  _id: string;
  name: string;
  description?: string;
  category?: string;
  price: number;
  stock: number;
};

type OrderItem = {
  _id: string;
  product: Product | null;
  quantity: number;
};

type Address = {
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
  address: Address;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
};

export default function AllOrders() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<"all" | OrderStatus>("all");
  const [search, setSearch] = useState("");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/orders`, {
        cache: "no-store",
      });

      const data = await res.json();
      console.log(data);

      if (!res.ok) {
        throw new Error(data?.message || "Failed to fetch orders");
      }

      const newOrders = Array.isArray(data.orders) ? data.orders : [];
      setOrders(newOrders);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const getProductName = (item: OrderItem) => item.product?.name ?? "Deleted product";
  const getProductPrice = (item: OrderItem) => item.product?.price ?? 0;
  const getProductCategory = (item: OrderItem) => item.product?.category ?? "—";

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "all" ? true : order.status === statusFilter;

      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        order._id.toLowerCase().includes(query) ||
        order.address.name.toLowerCase().includes(query) ||
        order.address.city.toLowerCase().includes(query) ||
        order.address.state.toLowerCase().includes(query) ||
        order.items.some((item) =>
          item.product?.name?.toLowerCase().includes(query)
        );

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, search]);

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    try {
      setUpdatingId(orderId);

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || "Failed to update order status");
      }

      setOrders((prev) =>
        prev.map((order) =>
          order._id === orderId ? { ...order, status } : order
        )
      );
    } catch (error) {
      console.error(error);
      alert("Failed to update order status");
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusClasses = (status: OrderStatus) => {
    switch (status) {
      case "pending":
        return "bg-amber-100 text-amber-700 dark:bg-amber-500/10 dark:text-amber-300";
      case "shipped":
        return "bg-blue-100 text-blue-700 dark:bg-blue-500/10 dark:text-blue-300";
      case "delivered":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300";
      default:
        return "bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-300";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#0d0d14]">
      <div className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-semibold text-violet-600 dark:text-violet-400">
              Merchant Orders
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              All Orders
            </h1>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Track incoming orders and update delivery status.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:w-auto">
            <div className="relative min-w-[240px]">
              <input
                type="text"
                placeholder="Search by order, customer, city, product"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/[0.08] dark:bg-[#13121f] dark:text-white dark:placeholder:text-slate-500"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as "all" | OrderStatus)
              }
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/[0.08] dark:bg-[#13121f] dark:text-white"
            >
              <option value="all">All Status</option>
              <option value="pending">Pending</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total Orders"
            value={orders.length}
            accent="from-violet-500 to-orange-400"
          />
          <StatCard
            label="Pending"
            value={orders.filter((o) => o.status === "pending").length}
            accent="from-amber-500 to-orange-400"
          />
          <StatCard
            label="Shipped"
            value={orders.filter((o) => o.status === "shipped").length}
            accent="from-blue-500 to-cyan-400"
          />
          <StatCard
            label="Delivered"
            value={orders.filter((o) => o.status === "delivered").length}
            accent="from-emerald-500 to-green-400"
          />
        </div>

        <div className="hidden overflow-hidden rounded-3xl border border-slate-200/70 bg-white shadow-sm dark:border-white/[0.06] dark:bg-[#13121f] lg:block">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="border-b border-slate-100 bg-slate-50/80 dark:border-white/[0.06] dark:bg-white/[0.02]">
                <tr>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Order
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Customer
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Products
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Amount
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Address
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Update
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 7 }).map((__, j) => (
                        <td key={j} className="px-6 py-5">
                          <div className="h-5 w-full animate-pulse rounded-lg bg-slate-200 dark:bg-white/[0.06]" />
                        </td>
                      ))}
                    </tr>
                  ))
                ) : filteredOrders.length > 0 ? (
                  filteredOrders.map((order) => (
                    <tr
                      key={order._id}
                      className="align-top hover:bg-slate-50/70 dark:hover:bg-white/[0.02]"
                    >
                      <td className="px-6 py-5">
                        <div>
                          <p className="max-w-[180px] truncate text-sm font-semibold text-slate-900 dark:text-white">
                            #{order._id.slice(-8)}
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {new Date(order.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            {order.address.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {order.address.phone}
                          </p>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="space-y-2">
                          {order.items.map((item) => (
                            <div
                              key={item._id}
                              className="rounded-xl bg-slate-50 px-3 py-2 dark:bg-white/[0.03]"
                            >
                              <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                                {getProductName(item)}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                Qty: {item.quantity} • ₹{getProductPrice(item)}
                              </p>
                            </div>
                          ))}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-bold text-slate-900 dark:text-white">
                          ₹{order.totalAmount}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm text-slate-700 dark:text-slate-300">
                          {order.address.city}, {order.address.state}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          {order.address.country} • {order.address.pincode}
                        </p>
                      </td>

                      <td className="px-6 py-5">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClasses(
                            order.status
                          )}`}
                        >
                          {order.status}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <select
                          value={order.status}
                          disabled={updatingId === order._id}
                          onChange={(e) =>
                            updateOrderStatus(
                              order._id,
                              e.target.value as OrderStatus
                            )
                          }
                          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-60 dark:border-white/[0.08] dark:bg-[#181726] dark:text-white"
                        >
                          <option value="pending">Pending</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-6 py-16 text-center text-sm text-slate-500 dark:text-slate-400"
                    >
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="grid gap-4 lg:hidden">
          {loading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="rounded-3xl border border-slate-200/70 bg-white p-5 dark:border-white/[0.06] dark:bg-[#13121f]"
              >
                <div className="space-y-3">
                  <div className="h-5 w-32 animate-pulse rounded bg-slate-200 dark:bg-white/[0.06]" />
                  <div className="h-4 w-full animate-pulse rounded bg-slate-200 dark:bg-white/[0.06]" />
                  <div className="h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-white/[0.06]" />
                </div>
              </div>
            ))
          ) : filteredOrders.length > 0 ? (
            filteredOrders.map((order) => (
              <div
                key={order._id}
                className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/[0.06] dark:bg-[#13121f]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Order #{order._id.slice(-8)}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {new Date(order.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <span
                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusClasses(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <InfoBlock
                    label="Customer"
                    value={order.address.name}
                    subValue={order.address.phone}
                  />
                  <InfoBlock
                    label="Address"
                    value={`${order.address.city}, ${order.address.state}`}
                    subValue={`${order.address.country} • ${order.address.pincode}`}
                  />
                </div>

                <div className="mt-5">
                  <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Products
                  </p>
                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div
                        key={item._id}
                        className="rounded-2xl bg-slate-50 px-4 py-3 dark:bg-white/[0.03]"
                      >
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          {getProductName(item)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                          Qty: {item.quantity} • Category: {getProductCategory(item)} • ₹{getProductPrice(item)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-50 px-4 py-3 dark:bg-white/[0.03]">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Total Amount
                    </p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      ₹{order.totalAmount}
                    </p>
                  </div>
                </div>

                <div className="mt-5">
                  <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Update Status
                  </label>
                  <select
                    value={order.status}
                    disabled={updatingId === order._id}
                    onChange={(e) =>
                      updateOrderStatus(order._id, e.target.value as OrderStatus)
                    }
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 disabled:opacity-60 dark:border-white/[0.08] dark:bg-[#181726] dark:text-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                  </select>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-white/[0.08] dark:bg-[#13121f]">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No orders found.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: number;
  accent: string;
}) {
  return (
    <div className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/[0.06] dark:bg-[#13121f]">
      <div className={`mb-4 h-10 w-10 rounded-2xl bg-gradient-to-br ${accent} opacity-90`} />
      <p className="text-sm text-slate-500 dark:text-slate-400">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
        {value}
      </p>
    </div>
  );
}

function InfoBlock({
  label,
  value,
  subValue,
}: {
  label: string;
  value: string;
  subValue?: string;
}) {
  return (
    <div className="rounded-2xl bg-slate-50 px-4 py-3 dark:bg-white/[0.03]">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-sm font-medium text-slate-900 dark:text-white">
        {value}
      </p>
      {subValue && (
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {subValue}
        </p>
      )}
    </div>
  );
}