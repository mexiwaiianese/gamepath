import Link from "next/link";
import { Mail, ShieldCheck } from "lucide-react";
import { InquiryForm } from "@/components/inquiry-form";
import { buildPageMetadata } from "@/lib/site-config";

export const metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Reach the GamePath team with questions about the local-first volleyball engine, privacy architecture, or upcoming school pilots.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <p className="font-mono text-xs font-semibold uppercase tracking-widest text-sky-400">
            Contact Us
          </p>
          <h1 className="text-4xl font-bold tracking-tight text-slate-50">
            Questions about GamePath?
          </h1>
          <p className="text-base leading-relaxed text-slate-300">
            Send us a brief note about your program, privacy requirements, or technical questions.
            Looking for a structured walkthrough or pilot pricing? Use{" "}
            <Link href="/request-demo" className="text-sky-300 underline hover:text-sky-200">
              Request Demo
            </Link>
            .
          </p>

          <div className="space-y-3 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 text-sm text-slate-300">
            <div className="flex items-start gap-2.5">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <p>
                We collect only minimal contact fields needed to reply. Please never include
                student-athlete names, medical records, or video links in this form.
              </p>
            </div>
            <div className="flex items-start gap-2.5">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-sky-400" aria-hidden="true" />
              <p>
                M1 preview environment: submissions are validated and logged without sending
                external email.
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <InquiryForm kind="contact" submitLabel="Send Message" />
        </div>
      </div>
    </div>
  );
}
