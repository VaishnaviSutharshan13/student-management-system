"use client";

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { BackLink } from '@/components/back-link';
import { Button, Card, Input, Shell } from '@/components/ui';
import { SiteHeader } from '@/components/site-header';

export default function LoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ identifier: '', password: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const response = await api.login(form);
      localStorage.setItem('courseweb_token', response.token);
      localStorage.setItem('courseweb_student', JSON.stringify(response.student));
      setMessage(`Welcome ${response.student.name}`);
      router.push('/dashboard');
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Shell>
      <SiteHeader />
      <BackLink href="/" label="Back to home" />

      <div className="flex justify-center py-10 lg:py-16">
        <Card className="w-full max-w-xl">
          <div className="mb-5 flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#3d7c78]">Sign in</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Welcome back</h2>
            </div>
            <Link href="/register" className="rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm font-semibold text-slate-700 backdrop-blur-xl">
              Create account
            </Link>
          </div>
          <form onSubmit={handleSubmit} className="grid gap-4">
            <Input placeholder="Email or student ID" value={form.identifier} onChange={(event) => setForm({ ...form, identifier: event.target.value })} />
            <Input type="password" placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
            <div className="flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={loading}>{loading ? 'Signing in...' : 'Login'}</Button>
              <Link href="/admin" className="text-sm font-semibold text-[#4967ff] underline-offset-4 hover:underline">Go to admin</Link>
              <Link href="/register" className="text-sm font-semibold text-slate-700 underline-offset-4 hover:underline">
                Don't have an account?
              </Link>
            </div>
          </form>
          {message ? <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">{message}</p> : null}
        </Card>
      </div>
    </Shell>
  );
}
