import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[70vh] flex-col items-center justify-center bg-[#0a0814] px-6 pb-20 pt-40 text-center [font-family:var(--font-inter),sans-serif]">
      <p className="m-0 mb-4 text-[13px] font-semibold uppercase tracking-[0.2em] text-[#c026ff]">Error 404</p>
      <h1 className="m-0 mb-4 text-[44px] font-extrabold leading-[1.1] tracking-[-0.02em] text-white">Page not found</h1>
      <p className="m-0 mb-8 max-w-[480px] text-[17px] leading-[1.7] text-white/70">The page you are looking for does not exist or has moved.</p>
      <Link href="/" className="rounded-full bg-gradient-to-r from-[#8a2be2] to-[#c026ff] px-7 py-3 text-[15px] font-semibold text-white no-underline">
        Back to home
      </Link>
    </section>
  );
}
