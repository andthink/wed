import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Heart } from "lucide-react";
import { PhotoUploader } from "@/components/PhotoUploader";

export const metadata: Metadata = {
  title: "Le vostre foto | Andrea & Francesca",
  description: "Condividi con noi gli scatti più belli del nostro matrimonio.",
  robots: { index: false, follow: false },
};

export default function PhotoUploadPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[#FAF8F3] px-5 py-14 sm:px-8 sm:py-20">
      <div className="pointer-events-none absolute -left-40 top-24 h-96 w-96 rounded-full bg-[#E8E0D4]/40 blur-3xl" />
      <div className="pointer-events-none absolute -right-48 bottom-12 h-96 w-96 rounded-full bg-[#AAB2A1]/15 blur-3xl" />

      <div className="relative mx-auto max-w-5xl">
        <Link
          href="/"
          className="mb-14 inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#8F8578] transition hover:text-[#292724]"
        >
          <ArrowLeft className="h-4 w-4" />
          Torna al sito
        </Link>

        <header className="mx-auto mb-12 max-w-2xl text-center">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-[#C8B79C]">Il nostro album, insieme</p>
          <h1 className="mt-4 font-serif text-4xl font-light text-[#292724] sm:text-6xl">Le vostre foto</h1>
          <div className="mx-auto my-6 h-px w-16 bg-[#C8B79C]" />
          <p className="font-serif text-lg font-light leading-8 text-[#8F8578] sm:text-xl">
            Aiutaci a custodire ogni sorriso e ogni piccolo ricordo di questa giornata speciale.
          </p>
          <Heart className="mx-auto mt-6 h-5 w-5 stroke-[1.25] text-[#AAB2A1]" />
        </header>

        <PhotoUploader />
      </div>
    </main>
  );
}
