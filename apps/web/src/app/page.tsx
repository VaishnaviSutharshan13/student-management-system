import Link from 'next/link';
import { ArrowRight, BookOpen, ChevronRight, Headphones, Users } from 'lucide-react';
import { Shell } from '@/components/ui';
import { SiteHeader } from '@/components/site-header';

const languageTabs = ['SCIENCE', 'MATHS', 'ENGLISH', 'TAMIL'];

const courseCards = [
  { title: 'Science', subtitle: 'Concepts, practice, and results', image: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=800&q=80' },
  { title: 'Maths', subtitle: 'Problem solving and tests', image: 'https://images.unsplash.com/photo-1509228627152-72ae9ae6848d?auto=format&fit=crop&w=800&q=80' },
  { title: 'English', subtitle: 'Reading, writing, and grammar', image: 'https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=800&q=80' },
  { title: 'Tamil', subtitle: 'Language and literature support', image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=800&q=80' },
];

export default function HomePage() {
  return (
    <Shell>
      <SiteHeader />

      <main className="mt-4 overflow-hidden rounded-[2rem] border border-white/80 bg-white shadow-[0_25px_90px_rgba(15,23,42,0.10)]">
        <section className="grid gap-0 lg:grid-cols-[0.9fr_1.1fr]">
          <div className="flex flex-col justify-center px-6 py-10 sm:px-10 lg:px-14 lg:py-16">
            <p className="text-sm font-medium tracking-[0.38em] text-[#0f9da4]">COURSE MANAGEMENT PORTAL</p>
            <h1 className="mt-4 max-w-xl font-sans text-5xl font-light leading-[1.05] tracking-tight text-slate-900 sm:text-6xl lg:text-[4.4rem]">
              Manage students with one clean platform.
            </h1>
            <p className="mt-5 max-w-lg text-base leading-7 text-slate-500 sm:text-lg">
              CourseWeb helps you register students, verify accounts, send emails, import Excel sheets, and publish results from a single dashboard.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-[#ff6f61] px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-[#ff6f61]/25 transition hover:-translate-y-0.5">
                Register student
              </Link>
              <Link href="/login" className="inline-flex items-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-[#0f9da4] hover:text-[#0f9da4]">
                View login <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <div className="relative min-h-[520px] bg-[linear-gradient(135deg,rgba(15,157,164,0.12),rgba(255,255,255,0.06))] px-6 py-8 sm:px-10 lg:px-12 lg:py-10">
            <div className="absolute inset-x-6 top-6 h-[360px] rounded-[3rem] bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.55),transparent_28%),linear-gradient(180deg,rgba(22,28,41,0.08),rgba(22,28,41,0.22))] shadow-[0_24px_80px_rgba(15,23,42,0.10)] sm:inset-x-10 lg:inset-x-12" style={{ backgroundImage: "linear-gradient(180deg, rgba(7,15,23,0.12), rgba(7,15,23,0.28)), url('https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80')", backgroundSize: 'cover', backgroundPosition: 'center' }} />
            <div className="absolute bottom-10 left-8 right-8 rounded-[2rem] bg-[#f5edd7] px-6 py-7 shadow-[0_20px_50px_rgba(15,23,42,0.10)]">
              <div className="grid gap-4 text-center sm:grid-cols-4 sm:divide-x sm:divide-[#ded6bf]">
                {[
                  ['150+', 'Category'],
                  ['10,500', 'Expert Instructor'],
                  ['47:00', 'Hours tutorials'],
                  ['85,026', 'Active students'],
                ].map(([value, label]) => (
                  <div key={label} className="sm:px-4">
                    <p className="text-2xl font-semibold text-slate-900">{value}</p>
                    <p className="text-sm text-slate-600">{label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-100 bg-[#0f9da4] px-6 py-10 text-white sm:px-10 lg:px-14">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { icon: BookOpen, title: 'Register Students', text: 'Create student accounts in seconds' },
              { icon: Headphones, title: 'Support Team', text: 'Ask admin questions and track updates' },
              { icon: Users, title: 'Verified Access', text: 'Only verified students get QR access' },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-start gap-4 rounded-[1.6rem] bg-white/0 p-2">
                  <div className="grid h-11 w-11 place-items-center rounded-2xl border border-white/25 bg-white/10">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-light">{item.title}</p>
                    <p className="mt-1 text-sm text-white/80">{item.text}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="px-6 py-12 sm:px-10 lg:px-14">
          <div className="text-center">
            <p className="text-4xl font-light tracking-tight text-slate-900 sm:text-5xl">Choose Your Module</p>
            <div className="mt-8 flex flex-wrap justify-center gap-2 text-xs font-semibold tracking-[0.28em] text-slate-400">
              {languageTabs.map((tab) => (
                <span key={tab} className="rounded-t-xl px-4 py-3 text-slate-400">
                  {tab}
                </span>
              ))}
            </div>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {courseCards.map((card) => (
              <article key={card.title} className="overflow-hidden rounded-[1.6rem] border border-slate-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-[0_18px_50px_rgba(15,23,42,0.12)]">
                <div className="h-52 bg-slate-200" style={{ backgroundImage: `url('${card.image}')`, backgroundSize: 'cover', backgroundPosition: 'center' }} />
                <div className="p-5">
                  <p className="text-lg font-semibold text-slate-900">{card.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{card.subtitle}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </Shell>
  );
}
