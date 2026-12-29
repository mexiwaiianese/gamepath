import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { InquiryForm } from "@/components/inquiry-form";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Reach the GamePath team with questions about the local-first volleyball engine, privacy architecture, or pilots.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            Contact
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-50">Get in touch.</h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Want a live walkthrough or pilot pricing? Use{" "}
            <Link href="/request-demo" className="text-sky-300 underline hover:text-sky-200">
              Request Demo
            </Link>
            .
          </p>

          <div className="overflow-hidden rounded-2xl border border-slate-700/80 shadow-lg">
            <img
              src="/images/coach-sideline.jpg?v=20261228"
              alt="Volleyball coach with a tablet watching a men's team prepare a forearm pass to receive a serve"
              className="aspect-video h-auto w-full object-cover"
            />
          </div>

          <div className="flex items-start gap-2.5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>
              Minimal fields only. Please do not submit student PII, medical notes, or raw video
              here.
            </span>
          </div>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm kind="contact" submitLabel="Send Message" />
        </div>
      </div>
    </div>
  );
}
