"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BookOpen, LogOut, UserCircle2 } from 'lucide-react';

type HeaderStudent = {
  studentId: string;
  name: string;
};

export function SiteHeader() {
  const router = useRouter();
  const [student, setStudent] = useState<HeaderStudent | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem('courseweb_student');
    if (raw) {
      setStudent(JSON.parse(raw) as HeaderStudent);
    }
  }, []);

  function handleLogout() {
    window.localStorage.removeItem('courseweb_token');
    window.localStorage.removeItem('courseweb_student');
    setStudent(null);
    router.push('/');
  }

  const loggedIn = Boolean(student);

  return (
    <header className="mt-4 rounded-[1.6rem] border border-white/70 bg-white/90 px-5 py-4 shadow-[0_18px_60px_rgba(15,23,42,0.08)] backdrop-blur-xl sm:px-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <Link href="/" className="flex items-center gap-3">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#4967ff] text-white shadow-[0_12px_30px_rgba(73,103,255,0.18)]">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-extrabold tracking-tight text-[#141b3f]">CourseWeb</p>
          </div>
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-sm font-semibold text-slate-700">
          <Link href="/" className="rounded-full px-4 py-2 transition hover:text-[#4967ff]">Home</Link>
          {!loggedIn ? <Link href="/register" className="rounded-full px-4 py-2 transition hover:text-[#4967ff]">Register</Link> : null}
          {!loggedIn ? <Link href="/login" className="rounded-full px-4 py-2 transition hover:text-[#4967ff]">Login</Link> : null}
          <Link href="/profile" className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 transition hover:border-[#4967ff] hover:text-[#4967ff]">
            <UserCircle2 className="h-4 w-4" /> Profile
          </Link>
          {loggedIn ? (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-full bg-[#12172f] px-4 py-2 text-white shadow-lg shadow-slate-950/15 transition hover:-translate-y-0.5"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
