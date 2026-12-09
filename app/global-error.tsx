"use client";

import { useEffect } from "react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Unhandled application error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-dvh bg-[#FAF8F6] font-sans text-[#2B2B2B] antialiased">
        <main className="mx-auto flex min-h-dvh max-w-xl flex-col items-center justify-center px-6 py-24 text-center">
          <p className="font-mono text-xs uppercase tracking-widest text-[#6B7280]">
            Application Error
          </p>
          <h1 className="mt-3 font-serif text-4xl">
            Something went wrong on our end.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#6B7280]">
            We couldn&apos;t complete this request right now. Please try again.
          </p>
          <button
            type="button"
            onClick={reset}
            className="mt-8 rounded-full bg-[#2B2B2B] px-6 py-2.5 text-sm font-medium text-[#FAF8F6] transition-opacity hover:opacity-90"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
