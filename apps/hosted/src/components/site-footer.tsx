import Link from "next/link";
import { Lock } from "lucide-react";

const FOOTER_COLUMNS = [
  {
    heading: "Platform",
    links: [
      { href: "/product", label: "Product Overview" },
      { href: "/sports/volleyball", label: "Volleyball Showcase" },
      { href: "/how-it-works", label: "How It Works" },
      { href: "/privacy-security", label: "Privacy & Security" },
    ],
  },
  {
    heading: "Programs",
    links: [
      { href: "/for-coaches", label: "For Coaches" },
      { href: "/for-schools", label: "For Schools & ADs" },
      { href: "/for-athletes", label: "For Athletes" },
      { href: "/request-demo", label: "Request a Demo" },
    ],
  },
  {
    heading: "Access & Legal",
    links: [
      { href: "/contact", label: "Contact" },
      { href: "/login", label: "Portal Sign In (Pilot)" },
      { href: "/signup", label: "Invite-Only Access" },
      { href: "/legal/privacy", label: "Privacy Policy (Draft)" },
      { href: "/legal/terms", label: "Terms of Service (Draft)" },
    ],
  },
] as const;

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-slate-800/90 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-3">
            <p className="text-base font-semibold text-slate-50">GamePath</p>
            <p className="text-sm leading-relaxed text-slate-400">
              Actionable, evidence-backed sports intelligence built on a local-first live engine.
              Default external publication is OFF.
            </p>
            <p className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              No raw video or athlete PII leaves the local network by default.
            </p>
          </div>

          {FOOTER_COLUMNS.map((col) => (
            <div key={col.heading}>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-200">
                {col.heading}
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-slate-400 transition hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-slate-800/80 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} GamePath. GamePath is a working name pending final
            trademark clearance.
          </p>
          <p>
            M1 Preview — Synthetic demonstration data only. Pricing is request-demo only.
          </p>
        </div>
      </div>
    </footer>
  );
}
