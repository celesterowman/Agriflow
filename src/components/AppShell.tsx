// /src/components/AppShell.tsx
"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLogout } from "@/lib/auth";
import Image from "next/image";

interface AppShellProps {
  children: ReactNode;
}

const navigation = [
  { name: "Dashboard", href: "/", icon: "📊" },
  { name: "Produk", href: "/products", icon: "🥬" },
  { name: "Transaksi", href: "/transactions", icon: "📝" },
];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const logout = useLogout("/login");

  // Jangan render shell pada halaman login
  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center px-6 py-4 border-b border-slate-200">
            <Link href="/" className="flex items-center group">
              <Image
                src="/logo.png"
                alt="AgriFlow"
                width={32}
                height={32}
                className="w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm transition-transform group-hover:rotate-6 group-hover:scale-105"
              />
              <span className="ml-3 text-xl font-bold text-slate-900">
                AgriFlow
              </span>
            </Link>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-4 py-3 text-sm font-medium rounded-xl transition-colors ${
                    isActive
                      ? "text-brand bg-brand/5 border border-brand/20"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100"
                  }`}
                >
                  <span className="mr-3 text-lg">{item.icon}</span>
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main content */}
      <div className="pl-64">
        {/* Topbar */}
        <header className="bg-white border-b border-slate-200 px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Breadcrumb */}
            <div className="flex items-center space-x-4">
              <nav className="flex" aria-label="Breadcrumb">
                <ol className="flex items-center space-x-2">
                  <li>
                    <Link
                      href="/"
                      className="text-slate-500 hover:text-slate-700"
                    >
                      Dashboard
                    </Link>
                  </li>
                  {pathname !== "/" && (
                    <>
                      <span className="text-slate-400">/</span>
                      <li className="text-slate-900 font-medium">
                        {pathname === "/products" ? "Produk" : "Transaksi"}
                      </li>
                    </>
                  )}
                </ol>
              </nav>
            </div>

            {/* User / Avatar (hoverable) */}
            <div className="flex items-center space-x-4">
              <div className="hidden sm:block text-slate-700">
                Alvin Pratama
              </div>

              {/* Avatar + dropdown (hoverable) */}
              <div className="relative group">
                <button
                  aria-haspopup="menu"
                  aria-label="User menu"
                  className="w-8 h-8 bg-slate-200 rounded-full flex items-center justify-center ring-0 outline-none transition-colors group-hover:bg-slate-300"
                >
                  <span className="text-sm font-medium text-slate-700">A</span>
                </button>

                {/* Dropdown */}

                <div
                  role="menu"
                  className="absolute right-0 mt-0 w-44 rounded-lg border border-slate-200 bg-white shadow-md p-1 opacity-0 translate-y-1 pointer-events-none transition-all group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto"
                >
                  <div className="px-3 py-2">
                    <p className="text-xs text-slate-500">Masuk sebagai</p>
                    <p className="text-sm font-medium text-slate-800 truncate">
                      admin@agriflow.com
                    </p>
                  </div>
                  <div className="my-1 h-px bg-slate-100" />
                  <button
                    onClick={() => logout()} // redirect ke /login
                    className="w-full text-left px-3 py-2 rounded-md text-sm text-danger hover:bg-danger/5"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
