"use client";

import { useState } from "react";
import Dashboard from "../Dashboard";
import AddProduct from "../AddProduct";
import ProductsPage from "../ProductsPage";
import AllOrders from "../AllOrders";

export type NavItem = "dashboard" | "products" | "all-products"|"all-orders";

export default function MerchantLayout() {
  const [active, setActive] = useState<NavItem>("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    {
      id: "dashboard" as NavItem,
      label: "Dashboard",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      ),
    },
    {
      id: "products" as NavItem,
      label: "Add Product",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M12 11v6M9 14h6" />
        </svg>
      ),
    },
    {
      id: "all-products" as NavItem,
      label: "All Products",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M12 11v6M9 14h6" />
        </svg>
      ),
    },
    {
      id: "all-orders" as NavItem,
      label: "All Orders",
      icon: (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
          <line x1="3" y1="6" x2="21" y2="6" />
          <path d="M12 11v6M9 14h6" />
        </svg>
      ),
    },
  ];

  const navigate = (id: NavItem) => {
    setActive(id);
    setSidebarOpen(false);
  };

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-[#0d0d14] overflow-hidden font-sans">

      {/* ── Mobile overlay ── */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-20 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* ── Sidebar ── */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-30
          w-64 flex flex-col
          bg-white dark:bg-[#13121f]
          border-r border-slate-100 dark:border-white/[0.06]
          transition-transform duration-300 ease-in-out
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
        {/* Logo */}
        <div className="px-5 py-5 border-b border-slate-100 dark:border-white/[0.06]">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-orange-400 flex items-center justify-center flex-shrink-0">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
                <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm14 3a3 3 0 100 6 3 3 0 000-6z" />
              </svg>
            </div>
            <div>
              <p className="text-[13px] font-bold text-slate-800 dark:text-white tracking-tight leading-none font-display">
                VeloxCommerce
              </p>
              <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">Merchant Portal</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <p className="text-[10px] font-semibold text-slate-400 dark:text-slate-600 uppercase tracking-widest px-3 mb-3">
            Menu
          </p>
          {navItems.map((item) => {
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                  transition-all duration-200 text-left group
                  ${isActive
                    ? "bg-gradient-to-r from-violet-500/10 to-orange-400/10 text-violet-600 dark:text-violet-400 border border-violet-200/60 dark:border-violet-500/20"
                    : "text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-white/[0.04] hover:text-slate-700 dark:hover:text-slate-200"
                  }
                `}
              >
                <span className={`${isActive ? "text-violet-500 dark:text-violet-400" : "text-slate-400 dark:text-slate-500 group-hover:text-slate-500 dark:group-hover:text-slate-400"} transition-colors`}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-gradient-to-br from-violet-500 to-orange-400" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Sidebar footer */}
        <div className="px-3 pb-5">
          <div className="rounded-xl bg-gradient-to-br from-violet-500/10 via-purple-500/5 to-orange-400/10 border border-violet-100 dark:border-violet-500/10 p-3.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-400 to-orange-400 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                M
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200 truncate">My Store</p>
                <p className="text-[10px] text-slate-400 truncate">merchant@store.com</p>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Top bar */}
        <header className="flex items-center gap-3 px-4 lg:px-6 py-3.5 bg-white dark:bg-[#13121f] border-b border-slate-100 dark:border-white/[0.06] flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/[0.06] transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>

          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-semibold text-slate-800 dark:text-white truncate font-display">
              {active === "dashboard" ? "Dashboard" : "Add Product"}
            </h1>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              {active === "dashboard" ? "Overview of your store performance" : "List a new product to your store"}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button className="relative p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-white/[0.06] hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-orange-400 rounded-full" />
            </button>
            <div className="w-7 h-7 rounded-full bg-gradient-to-br from-violet-500 to-orange-400 flex items-center justify-center text-white text-xs font-bold">
              M
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {active === "dashboard" && <Dashboard onNavigate={navigate} />}
          {active === "products" && <AddProduct />}
          {active === "all-products" && <ProductsPage onNavigate={navigate}/>}
          {active === "all-orders" && <AllOrders/>}
        </main>
      </div>
    </div>
  );
}