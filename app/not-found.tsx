import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0A0A0A] text-[#f4f4ed] flex flex-col items-center justify-center px-6 text-center">
      <p className="font-display text-xs font-extrabold tracking-[0.2em] uppercase text-[#38bdf8] mb-4">
        404
      </p>
      <h1 className="font-display text-4xl sm:text-6xl font-black uppercase tracking-tight mb-6">
        Page Not Found.
      </h1>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#f4f4ed] !text-[#111112] font-display text-xs font-black uppercase tracking-wider hover:bg-[#0055FF] hover:!text-white transition-colors"
      >
        <span>Back to Home</span>
        <span>→</span>
      </Link>
    </div>
  );
}
