"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  DollarSign,
  Heart,
  Monitor,
  Code,
  Megaphone,
  Menu,
  X,
} from "lucide-react";
import { DEPARTMENTS } from "@/lib/departments";
import ThemeToggle from "./ThemeToggle";
import { useState } from "react";

const iconMap: Record<string, React.ElementType> = {
  DollarSign,
  Heart,
  Monitor,
  Code,
  Megaphone,
};

export default function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 flex items-center justify-center
          w-10 h-10 rounded-xl bg-card border border-border
          backdrop-blur-xl md:hidden transition-transform hover:scale-105"
        aria-label="Toggle menu"
      >
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay on mobile */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/20 backdrop-blur-sm md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 left-0 z-40 h-full w-64 flex flex-col
          bg-sidebar-bg backdrop-blur-xl border-r border-sidebar-border
          transition-transform duration-300 ease-out
          ${open ? "translate-x-0" : "-translate-x-full"} md:translate-x-0`}
      >
        {/* Logo area */}
        <div className="flex items-center gap-3 px-6 pt-7 pb-4">
          <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-purple text-white">
            <LayoutDashboard className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-semibold tracking-tight">Talents</h1>
            <p className="text-[11px] text-muted leading-none">
              Department Hub
            </p>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 mt-2 space-y-0.5 overflow-y-auto">
          <Link
            href="/"
            onClick={() => setOpen(false)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
              transition-all duration-150
              ${
                pathname === "/"
                  ? "bg-purple text-white shadow-sm"
                  : "text-muted-foreground hover:bg-card hover:text-foreground"
              }`}
          >
            <LayoutDashboard className="w-[18px] h-[18px]" />
            Overview
          </Link>

          <div className="pt-4 pb-2 px-3">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
              Departments
            </p>
          </div>

          {DEPARTMENTS.map((dept) => {
            const Icon = iconMap[dept.icon];
            const isActive =
              pathname === `/${dept.slug}` ||
              pathname?.startsWith(`/${dept.slug}/`);
            return (
              <Link
                key={dept.slug}
                href={`/${dept.slug}`}
                onClick={() => setOpen(false)}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium
                  transition-all duration-150
                  ${
                    isActive
                      ? "bg-card text-foreground shadow-sm border border-border-light"
                      : "text-muted-foreground hover:bg-card hover:text-foreground"
                  }`}
              >
                <span
                  className="flex items-center justify-center w-7 h-7 rounded-lg"
                  style={{ backgroundColor: dept.color + "18" }}
                >
                  <Icon
                    className="w-4 h-4"
                    style={{ color: dept.color }}
                  />
                </span>
                {dept.name}
                {isActive && (
                  <span
                    className="ml-auto w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: dept.color }}
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom */}
        <div className="px-5 py-4 border-t border-sidebar-border flex items-center justify-between">
          <p className="text-[11px] text-muted">v1.0</p>
          <ThemeToggle />
        </div>
      </aside>
    </>
  );
}
