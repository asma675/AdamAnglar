"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import { cn } from "@/lib/utils";
import { Fish, MapPin, BookOpen, Camera, ClipboardList } from "lucide-react";

const nav = [
  { href: "/", label: "Home", icon: Fish },
  { href: "/FishIdentifier", label: "Identify Fish", icon: Camera },
  { href: "/FishingSpots", label: "Find Spots", icon: MapPin },
  { href: "/BaitGuide", label: "Bait Guide", icon: BookOpen },
  { href: "/MyCatches", label: "My Catches", icon: ClipboardList },
  { href: "/Encyclopedia", label: "Fish Encyclopedia", icon: BookOpen }
];

export default function SiteShell({ children }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200/60 dark:border-slate-800/60 bg-white/70 dark:bg-slate-950/60 backdrop-blur supports-[backdrop-filter]:bg-white/50 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg">
              <Fish className="h-5 w-5 text-white" />
            </div>
            <span className="text-lg">AdamAngler</span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {nav.map((item) => {
              const active =
                (item.href === "/" && pathname === "/") ||
                (item.href !== "/" && pathname?.startsWith(item.href));
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "px-3 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors",
                    active
                      ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-100 dark:text-slate-300 dark:hover:text-white dark:hover:bg-slate-800/60"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">{children}</main>

      <footer className="border-t border-slate-200/60 dark:border-slate-800/60">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex items-center justify-between text-sm text-slate-500 dark:text-slate-400">
          <span>AdamAngler — Your AI Fishing Companion</span>
          <span>Built by Asma Ahmed</span>
        </div>
      </footer>
    </div>
  );
}
