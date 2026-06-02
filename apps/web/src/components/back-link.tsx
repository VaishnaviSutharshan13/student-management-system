import Link from 'next/link';

export function BackLink({ href = '/', label = 'Back' }: { href?: string; label?: string }) {
  return (
    <div className="pt-4">
      <Link href={href} className="inline-flex items-center rounded-full border border-slate-200 bg-white/85 px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm backdrop-blur-xl transition hover:border-[#4967ff] hover:text-[#4967ff]">
        {label}
      </Link>
    </div>
  );
}
