"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "/product", label: "Product" },
  { href: "/sports/volleyball", label: "Volleyball" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/privacy-security", label: "Privacy & Security" },
  { href: "/for-coaches", label: "Coaches" },
  { href: "/for-schools", label: "Schools" },
  { href: "/for-athletes", label: "Athletes" },
  { href: "/contact", label: "Contact" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="group inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
          onClick={() => setMenuOpen(false)}
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-sky-400/40 bg-sky-500/15 text-sky-300 transition group-hover:border-sky-400/70 group-hover:bg-sky-500/20"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <line x1="12" y1="4" x2="12" y2="20" />
              <path d="M6 15l4-4 3 3 5-6" />
            </svg>
          </span>
          <span className="flex flex-col">
            <span className="text-base font-semibold tracking-tight text-slate-50">
              GamePath
            </span>
            <span className="hidden items-center gap-1 text-[11px] font-medium text-sky-300/90 2xl:inline-flex">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Local-First Sports Intelligence
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-1 xl:flex">
          {NAV_LINKS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`whitespace-nowrap rounded-md px-2.5 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                  active
                    ? "bg-slate-800/90 text-sky-300"
                    : "text-slate-300 hover:bg-slate-900 hover:text-slate-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 xl:flex">
          <Link
            href="/login"
            className="whitespace-nowrap rounded-lg border border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            Sign In
          </Link>
          <Link
            href="/request-demo"
            className="whitespace-nowrap rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-sky-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
          >
            Request Demo
          </Link>
        </div>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-lg border border-slate-700 p-2 text-slate-200 transition hover:border-slate-500 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 xl:hidden"
          aria-expanded={menuOpen}
          aria-controls="mobile-primary-nav"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {menuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Mobile primary"
          className="border-t border-slate-800 bg-slate-950 px-4 py-4 sm:px-6 xl:hidden"
        >
          <div className="grid gap-1">
            {NAV_LINKS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMenuOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 ${
                    active
                      ? "bg-slate-800 text-sky-300"
                      : "text-slate-200 hover:bg-slate-900 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
          <div className="mt-4 flex flex-col gap-2 border-t border-slate-800 pt-4 sm:flex-row">
            <Link
              href="/login"
              onClick={() => setMenuOpen(false)}
              className="flex-1 rounded-lg border border-slate-700 px-4 py-2.5 text-center text-sm font-medium text-slate-200 hover:border-slate-500 hover:text-white"
            >
              Sign In
            </Link>
            <Link
              href="/request-demo"
              onClick={() => setMenuOpen(false)}
              className="flex-1 rounded-lg bg-sky-500 px-4 py-2.5 text-center text-sm font-semibold text-slate-950 hover:bg-sky-400"
            >
              Request Demo
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
