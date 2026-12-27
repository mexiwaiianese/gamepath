import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
      <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
        404 — Page Not Found
      </p>
      <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
        This page isn&apos;t on the court.
      </h1>
      <p className="mt-4 text-base text-slate-300">
        Check the URL or return to the GamePath overview.
      </p>
      <div className="mt-8 flex justify-center gap-3">
        <Link
          href="/"
          className="rounded-lg bg-sky-500 px-5 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400"
        >
          Back to Home
        </Link>
        <Link
          href="/request-demo"
          className="rounded-lg border border-slate-700 px-5 py-2.5 text-sm font-medium text-slate-200 hover:border-slate-500"
        >
          Request Demo
        </Link>
      </div>
    </section>
  );
}
