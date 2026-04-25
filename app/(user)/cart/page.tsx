"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import Navbar from "../../components/Navbar";

type CartProduct = {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
};

type CartItem = {
  _id: string;
  quantity: number;
  product: CartProduct;
};

type AddressForm = {
  name: string;
  phone: string;
  city: string;
  pincode: string;
  state: string;
  country: string;
};

export default function CartPage() {
  const [userId, setUserId] = useState("");
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [address, setAddress] = useState<AddressForm>({
    name: "",
    phone: "",
    city: "",
    pincode: "",
    state: "",
    country: "India",
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedUserId = localStorage.getItem("userId") || "";
      setUserId(storedUserId);

      if (!storedUserId) {
        setError("Please login first to view your cart.");
        setLoading(false);
      }
    }
  }, []);

  const fetchCart = async (activeUserId: string) => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/cart?userId=${activeUserId}`, {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || data?.error || "Failed to fetch cart");
      }

      setItems(data?.cart?.items || data?.items || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load cart");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchCart(userId);
    }
  }, [userId]);

  const updateQuantity = async (item: CartItem, nextQty: number) => {
    if (nextQty < 1) {
      await removeItem(item);
      return;
    }

    try {
      setUpdatingId(item._id);
      setError("");
      setSuccess("");

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/cart/update`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          productId: item.product._id,
          quantity: nextQty,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || data?.error || "Failed to update quantity");
      }

      setItems((prev) =>
        prev.map((cartItem) =>
          cartItem._id === item._id
            ? { ...cartItem, quantity: nextQty }
            : cartItem
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Quantity update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const removeItem = async (item: CartItem) => {
    try {
      setRemovingId(item._id);
      setError("");
      setSuccess("");

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/cart/remove`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          productId: item.product._id,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || data?.error || "Failed to remove item");
      }

      setItems((prev) => prev.filter((cartItem) => cartItem._id !== item._id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Remove failed");
    } finally {
      setRemovingId(null);
    }
  };

  const subtotal = useMemo(() => {
    return items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  }, [items]);

  const totalItems = useMemo(() => {
    return items.reduce((acc, item) => acc + item.quantity, 0);
  }, [items]);

  const handleAddressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setAddress((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handlePlaceOrder = async () => {
    try {
      setError("");
      setSuccess("");

      if (!userId) {
        throw new Error("Please login first.");
      }

      if (!items.length) {
        throw new Error("Your cart is empty.");
      }

      if (
        !address.name.trim() ||
        !address.phone.trim() ||
        !address.city.trim() ||
        !address.pincode.trim() ||
        !address.state.trim() ||
        !address.country.trim()
      ) {
        throw new Error("Please fill all delivery address fields.");
      }

      setPlacingOrder(true);

      const payload = {
        user: userId,
        items: items.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
        })),
        totalAmount: subtotal,
        address: {
          name: address.name,
          phone: address.phone,
          city: address.city,
          pincode: address.pincode,
          state: address.state,
          country: address.country,
        },
      };

      const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/orders/create`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.message || data?.error || "Failed to create order");
      }

      setSuccess(data?.message || "Order placed successfully.");
      setCheckoutOpen(false);
      setItems([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed");
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0d0d14] dark:text-white">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="mb-8">
          <p className="text-sm font-semibold text-violet-600 dark:text-violet-300">
            Your shopping cart
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            Review your cart
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600 dark:text-slate-400">
            Update quantities, remove items, and review your order before checkout.
          </p>
        </section>

        {error ? (
          <div className="mb-6 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-600 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="mb-6 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-300">
            {success}
          </div>
        ) : null}

        {loading ? (
          <div className="grid gap-6 lg:grid-cols-[1.6fr_0.8fr]">
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="h-36 animate-pulse rounded-3xl border border-slate-200/70 bg-white dark:border-white/[0.06] dark:bg-[#171624]"
                />
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-3xl border border-slate-200/70 bg-white dark:border-white/[0.06] dark:bg-[#171624]" />
          </div>
        ) : items.length === 0 ? (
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
                <path d="M1 1h4l2.68 13.39a1 1 0 0 0 .98.81H19.4a1 1 0 0 0 .98-.8L23 6H6" />
              </svg>
            </div>

            <h2 className="mt-4 text-xl font-semibold text-slate-900 dark:text-white">
              Your cart is empty
            </h2>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Add some products to continue.
            </p>

            <Link
              href="/products"
              className="mt-6 inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-orange-400 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.6fr_0.8fr]">
            <section className="space-y-4">
              {items.map((item) => (
                <div
                  key={item._id}
                  className="rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/[0.06] dark:bg-[#171624]"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-[11px] font-semibold text-violet-600 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
                          {item.product.category}
                        </span>
                        <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                          Stock: {item.product.stock}
                        </span>
                      </div>

                      <h2 className="mt-3 text-lg font-semibold text-slate-900 dark:text-white">
                        {item.product.name}
                      </h2>

                      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                        {item.product.description}
                      </p>

                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center rounded-2xl border border-slate-200 bg-slate-50 dark:border-white/[0.08] dark:bg-white/[0.04]">
                          <button
                            onClick={() => updateQuantity(item, item.quantity - 1)}
                            disabled={
                              updatingId === item._id ||
                              removingId === item._id ||
                              placingOrder
                            }
                            className="flex h-11 w-11 items-center justify-center text-lg font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-white/[0.08]"
                          >
                            -
                          </button>

                          <span className="flex h-11 min-w-[52px] items-center justify-center text-sm font-semibold text-slate-900 dark:text-white">
                            {item.quantity}
                          </span>

                          <button
                            onClick={() => updateQuantity(item, item.quantity + 1)}
                            disabled={
                              updatingId === item._id ||
                              removingId === item._id ||
                              placingOrder ||
                              item.quantity >= item.product.stock
                            }
                            className="flex h-11 w-11 items-center justify-center text-lg font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-white/[0.08]"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeItem(item)}
                          disabled={removingId === item._id || placingOrder}
                          className="inline-flex items-center justify-center rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-600 transition hover:bg-rose-100 disabled:opacity-50 dark:border-rose-500/20 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
                        >
                          {removingId === item._id ? "Removing..." : "Remove"}
                        </button>
                      </div>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <p className="text-xs text-slate-500 dark:text-slate-500">Price</p>
                      <p className="mt-1 text-lg font-semibold text-slate-900 dark:text-white">
                        ₹{item.product.price}
                      </p>

                      <p className="mt-4 text-xs text-slate-500 dark:text-slate-500">
                        Line total
                      </p>
                      <p className="mt-1 text-2xl font-bold text-slate-900 dark:text-white">
                        ₹{item.product.price * item.quantity}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </section>

            <aside className="h-fit rounded-3xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/[0.06] dark:bg-[#171624] lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                Order summary
              </h2>

              <div className="mt-5 space-y-4">
                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                  <span>Items</span>
                  <span>{totalItems}</span>
                </div>

                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                  <span>Subtotal</span>
                  <span>₹{subtotal}</span>
                </div>

                <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                  <span>Shipping</span>
                  <span>Calculated at checkout</span>
                </div>

                <div className="border-t border-slate-100 pt-4 dark:border-white/[0.06]">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                      Total
                    </span>
                    <span className="text-2xl font-bold text-slate-900 dark:text-white">
                      ₹{subtotal}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  setError("");
                  setSuccess("");
                  setCheckoutOpen(true);
                }}
                disabled={placingOrder || items.length === 0}
                className="mt-6 inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-orange-400 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-70"
              >
                Proceed to checkout
              </button>

              <Link
                href="/products"
                className="mt-3 inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
              >
                Continue shopping
              </Link>
            </aside>
          </div>
        )}
      </main>

      {checkoutOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setCheckoutOpen(false)}
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl rounded-3xl border border-slate-200/70 bg-white shadow-2xl dark:border-white/[0.06] dark:bg-[#171624]">
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-white/[0.06]">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900 dark:text-white">
                    Delivery details
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Add your address to place the order.
                  </p>
                </div>

                <button
                  onClick={() => setCheckoutOpen(false)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/[0.06]"
                  aria-label="Close checkout popup"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                  >
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="max-h-[80vh] overflow-y-auto px-5 py-5">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Full name
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={address.name}
                      onChange={handleAddressChange}
                      placeholder="Enter full name"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Phone number
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      value={address.phone}
                      onChange={handleAddressChange}
                      placeholder="9999999999"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      City
                    </label>
                    <input
                      type="text"
                      name="city"
                      value={address.city}
                      onChange={handleAddressChange}
                      placeholder="Raipur"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      State
                    </label>
                    <input
                      type="text"
                      name="state"
                      value={address.state}
                      onChange={handleAddressChange}
                      placeholder="Chhattisgarh"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Pincode
                    </label>
                    <input
                      type="text"
                      name="pincode"
                      value={address.pincode}
                      onChange={handleAddressChange}
                      placeholder="492001"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Country
                    </label>
                    <input
                      type="text"
                      name="country"
                      value={address.country}
                      onChange={handleAddressChange}
                      placeholder="India"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-500/10 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-white dark:placeholder:text-slate-500"
                    />
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-white/[0.04]">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    Payment method
                  </p>

                  <div className="mt-3 flex items-center justify-between rounded-2xl border border-violet-200 bg-violet-50 px-4 py-3 dark:border-violet-500/20 dark:bg-violet-500/10">
                    <div>
                      <p className="text-sm font-semibold text-violet-700 dark:text-violet-300">
                        Cash on Delivery
                      </p>
                      <p className="text-xs text-violet-600/80 dark:text-violet-300/80">
                        Default payment mode
                      </p>
                    </div>

                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-violet-600 shadow-sm dark:bg-[#221f35] dark:text-violet-300">
                      COD
                    </span>
                  </div>
                </div>

                <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-white/[0.08] dark:bg-white/[0.04]">
                  <div className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Total items</span>
                    <span>{totalItems}</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between text-sm text-slate-600 dark:text-slate-400">
                    <span>Total amount</span>
                    <span className="text-base font-semibold text-slate-900 dark:text-white">
                      ₹{subtotal}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <button
                    onClick={handlePlaceOrder}
                    disabled={placingOrder}
                    className="inline-flex w-full items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-orange-400 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95 disabled:opacity-70"
                  >
                    {placingOrder ? "Placing order..." : "Place order"}
                  </button>

                  <button
                    onClick={() => setCheckoutOpen(false)}
                    className="inline-flex w-full items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}