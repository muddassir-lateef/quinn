"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserDropdown } from "@/components/ui/user-dropdown";
import { PageTransition } from "@/components/ui/page-transition";
import {
  LayoutDashboard,
  Lightbulb,
  FolderOpen,
  Settings,
  Plus,
  Command,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Home", icon: LayoutDashboard },
  { href: "/dashboard/blueprints", label: "Blueprints", icon: FolderOpen },
  { href: "/settings", label: "Settings", icon: Settings },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top navbar */}
      <header className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-gray-200">
        <div className="flex items-center justify-between px-6 h-16">
          {/* Logo */}
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-500/20">
              <span className="text-xl">✨</span>
            </div>
            <span className="text-xl font-extrabold text-gray-900">Quinn</span>
          </Link>

          {/* Center nav */}
          <nav className="hidden md:flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                    isActive
                      ? "bg-white text-gray-900 shadow-sm"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {/* New Blueprint button */}
            <Link
              href="/blueprint/new"
              className="hidden sm:flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-green-500/25 hover:shadow-green-500/35 transition-all hover:scale-[1.02]"
            >
              <Plus className="w-4 h-4" />
              New Blueprint
            </Link>

            {/* Command palette trigger */}
            <button className="p-2.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-xl transition-colors hidden md:flex items-center gap-2">
              <Command className="w-4 h-4" />
              <span className="text-xs font-medium text-gray-400">⌘K</span>
            </button>

            {/* User dropdown */}
            <UserDropdown />
          </div>
        </div>
      </header>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-gray-200 md:hidden">
        <div className="flex items-center justify-around py-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-colors ${
                  isActive ? "text-green-600" : "text-gray-400"
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs font-semibold">{item.label}</span>
              </Link>
            );
          })}
          <Link
            href="/blueprint/new"
            className="flex flex-col items-center gap-1 px-4 py-2 text-green-600"
          >
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center shadow-lg">
              <Plus className="w-5 h-5 text-white" />
            </div>
          </Link>
        </div>
      </nav>

      {/* Main content */}
      <main className="pt-16 pb-20 md:pb-0 min-h-screen">
        <PageTransition className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </PageTransition>
      </main>
    </div>
  );
}
