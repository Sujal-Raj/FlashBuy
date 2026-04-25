import Link from "next/link";
import Navbar from "./components/Navbar";

type Product = {
  _id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  stock: number;
};

async function getProducts(): Promise<Product[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_BASE_URL}/api/products`, {
      cache: "no-store",
    });

    if (!res.ok) return [];

    const data = await res.json();
    return data.products || [];
  } catch {
    return [];
  }
}

export default async function Home() {
  const products = await getProducts();
  const featuredProducts = products.slice(0, 4);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0d0d14] dark:text-white">
      <Navbar />

      <main>
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(139,92,246,0.14),transparent_30%),radial-gradient(circle_at_bottom_left,rgba(251,146,60,0.12),transparent_28%)]" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-2 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-3 py-1 text-xs font-semibold text-violet-600 dark:border-violet-500/20 dark:bg-violet-500/10 dark:text-violet-300">
                SaaS commerce platform
              </span>

              <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl dark:text-white">
                Sell smarter with
                <span className="bg-gradient-to-r from-violet-500 to-orange-400 bg-clip-text text-transparent">
                  {" "}
                  FlashBuy
                </span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-400">
                Manage products, track inventory, and grow revenue with a fast,
                modern commerce SaaS built for merchants who want clean workflows
                and better control.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-violet-500 to-orange-400 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:opacity-95"
                >
                  Explore products
                </Link>
                <Link
                  href="/merchant"
                  className="inline-flex items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
                >
                  Go to dashboard
                </Link>
              </div>

              <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
                {[
                  { label: "Active merchants", value: "1.2K+" },
                  { label: "Orders processed", value: "48K+" },
                  { label: "Avg. uptime", value: "99.9%" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-slate-200/70 bg-white/80 p-4 backdrop-blur dark:border-white/[0.06] dark:bg-white/[0.03]"
                  >
                    <p className="text-xl font-bold text-slate-900 dark:text-white">
                      {item.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                      {item.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="rounded-[28px] border border-slate-200/70 bg-white p-4 shadow-2xl shadow-slate-200/50 dark:border-white/[0.06] dark:bg-[#151421] dark:shadow-black/30">
                <div className="rounded-[24px] border border-slate-100 bg-slate-50 p-4 dark:border-white/[0.06] dark:bg-[#0f0f18]">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        Revenue overview
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        This month
                      </p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                      +18.4%
                    </span>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-white p-4 dark:bg-white/[0.04]">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Total sales
                      </p>
                      <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                        ₹84,320
                      </p>
                    </div>
                    <div className="rounded-2xl bg-white p-4 dark:bg-white/[0.04]">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Orders
                      </p>
                      <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                        1,284
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 h-44 rounded-2xl bg-gradient-to-br from-violet-500/10 via-transparent to-orange-400/10 p-4">
                    <div className="flex h-full items-end gap-3">
                      {[45, 65, 58, 88, 76, 95, 72, 110].map((height, i) => (
                        <div key={i} className="flex-1 rounded-t-xl bg-gradient-to-t from-violet-500 to-orange-400 opacity-90" style={{ height: `${height}%` }} />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-6 -left-4 hidden rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-lg dark:border-white/[0.06] dark:bg-[#171624] sm:block">
                <p className="text-xs text-slate-500 dark:text-slate-400">Inventory sync</p>
                <p className="text-sm font-semibold text-slate-800 dark:text-white">
                  Live updates enabled
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Fast product management",
                desc: "Add, edit, and monitor inventory from one clean dashboard.",
              },
              {
                title: "Built for scaling stores",
                desc: "Track stock, pricing, and product performance as your catalog grows.",
              },
              {
                title: "Modern merchant experience",
                desc: "Responsive UI, dark mode, and workflows designed for daily use.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-3xl border border-slate-200/70 bg-white p-6 dark:border-white/[0.06] dark:bg-[#151421]"
              >
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-orange-400/10 text-violet-600 dark:text-violet-300">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M12 2 3 7l9 5 9-5-9-5Z" />
                    <path d="m3 17 9 5 9-5" />
                    <path d="m3 12 9 5 9-5" />
                  </svg>
                </div>
                <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <p className="mt-2 text-sm leading-7 text-slate-600 dark:text-slate-400">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mb-8 flex items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-violet-600 dark:text-violet-300">
                Featured inventory
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
                Products from your catalog
              </h2>
            </div>
            <Link
              href="/products"
              className="hidden rounded-2xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 sm:inline-flex dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-200 dark:hover:bg-white/[0.08]"
            >
              View all
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {featuredProducts.length > 0 ? (
              featuredProducts.map((product) => (
                <div
                  key={product._id}
                  className="rounded-3xl border border-slate-200/70 bg-white p-5 dark:border-white/[0.06] dark:bg-[#151421]"
                >
                  <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-[11px] font-semibold text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                    {product.category}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900 dark:text-white">
                    {product.name}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">
                    {product.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between">
                    <p className="text-xl font-bold text-slate-900 dark:text-white">
                      ₹{product.price}
                    </p>
                    <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                      {product.stock} in stock
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full rounded-3xl border border-dashed border-slate-300 p-8 text-center text-slate-500 dark:border-white/[0.08] dark:text-slate-400">
                No products available right now.
              </div>
            )}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="rounded-[32px] border border-slate-200/70 bg-gradient-to-r from-violet-500 to-orange-400 px-6 py-10 text-white sm:px-10">
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-white/80">Start growing today</p>
              <h2 className="mt-3 text-3xl font-bold">
                Everything your store needs in one platform
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/85 sm:text-base">
                Build a faster product workflow with FlashBuy and give your merchant
                dashboard a better storefront experience.
              </p>
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/merchant"
                  className="inline-flex items-center justify-center rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100"
                >
                  Open dashboard
                </Link>
                <Link
                  href="/products"
                  className="inline-flex items-center justify-center rounded-2xl border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                >
                  Browse products
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200/70 bg-white dark:border-white/[0.06] dark:bg-[#13121f]">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-orange-400 text-white">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 7h12l-1.2 6H7.2L6.7 15h9.8"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">FlashBuy</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">Commerce SaaS platform</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-7 text-slate-600 dark:text-slate-400">
              A modern merchant experience for managing products, stock, and growth
              with a clean interface that works across every device.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Navigation</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <Link href="/" className="block hover:text-violet-500">Home</Link>
              <Link href="/products" className="block hover:text-violet-500">Products</Link>
              <Link href="/merchant" className="block hover:text-violet-500">Dashboard</Link>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Contact</h3>
            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-400">
              <p>support@flashbuy.com</p>
              <p>Merchant-first SaaS tools</p>
              <p>Built for modern commerce</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}