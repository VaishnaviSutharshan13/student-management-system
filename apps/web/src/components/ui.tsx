import { ReactNode } from 'react';
import clsx from 'clsx';

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="relative isolate min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,rgba(72,95,255,0.12),transparent_28%),radial-gradient(circle_at_top_right,rgba(255,209,102,0.18),transparent_24%),linear-gradient(180deg,#fbfbf7_0%,#f3efe6_100%)] text-slate-900">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-20 border-b border-white/70 bg-white/35 backdrop-blur-xl" />
      <div className="pointer-events-none absolute left-[-8rem] top-24 h-72 w-72 rounded-full bg-[#4967ff]/10 blur-3xl" />
      <div className="pointer-events-none absolute right-[-7rem] top-52 h-96 w-96 rounded-full bg-amber-300/18 blur-3xl" />
      <div className="relative flex min-h-screen w-full flex-col px-3 py-3 sm:px-4 lg:px-6 xl:px-8">{children}</div>
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={clsx('rounded-[2rem] border border-white/80 bg-white/92 p-6 shadow-[0_28px_90px_rgba(15,23,42,0.10)] backdrop-blur-xl', className)}>{children}</div>;
}

export function Title({ eyebrow, title, subtitle }: { eyebrow?: string; title: string; subtitle?: string }) {
  return (
    <div className="max-w-3xl space-y-4">
      {eyebrow ? <p className="text-xs font-bold uppercase tracking-[0.42em] text-[#3d7c78]">{eyebrow}</p> : null}
      <h1 className="font-display text-4xl font-semibold leading-tight text-slate-950 sm:text-5xl lg:text-6xl">{title}</h1>
      {subtitle ? <p className="max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">{subtitle}</p> : null}
    </div>
  );
}

export function Button({ children, className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className={clsx(
        'inline-flex items-center justify-center rounded-full bg-[#4967ff] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4967ff]/20 transition hover:-translate-y-0.5 hover:bg-[#3554ec] disabled:cursor-not-allowed disabled:opacity-60',
        className,
      )}
    >
      {children}
    </button>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={clsx('w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal focus:ring-4 focus:ring-teal/10', props.className)} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...props} className={clsx('min-h-28 w-full rounded-2xl border border-slate-200 bg-white/90 px-4 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-teal focus:ring-4 focus:ring-teal/10', props.className)} />;
}

export function Pill({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={clsx('inline-flex items-center rounded-full border border-white/70 bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-slate-600 backdrop-blur', className)}>{children}</span>;
}

export function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-white/70 bg-white/70 p-4 backdrop-blur-xl">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-950">{value}</p>
    </div>
  );
}
