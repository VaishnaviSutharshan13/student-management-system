"use client";

import { FormEvent, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { BackLink } from '@/components/back-link';
import { Button, Card, Input, Shell } from '@/components/ui';
import { SiteHeader } from '@/components/site-header';

export default function RegisterPage() {
  const [form, setForm] = useState({ name: '', email: '', mobileNumber: '', modules: [] as string[], password: '' });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const moduleOptions = ['Science', 'Maths', 'English', 'Tamil'];

  function toggleModule(module: string) {
    setForm((current) => ({
      ...current,
      modules: current.modules.includes(module)
        ? current.modules.filter((item) => item !== module)
        : [...current.modules, module],
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage('');
    try {
      const response = await api.register({
        name: form.name,
        email: form.email,
        mobileNumber: form.mobileNumber,
        modules: form.modules,
        module: form.modules[0] ?? '',
        password: form.password,
      });
      setMessage(`Registered ${response.studentId}. Status: ${response.status}`);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Registration failed';
      setMessage(
        errorMessage.includes('API server is not reachable')
          ? 'Registration needs the backend API and MongoDB running. Start MongoDB, then start the API on port 4000.'
          : errorMessage,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Shell>
      <div className="flex w-full flex-col gap-6 py-4 lg:py-8">
        <SiteHeader />
        <BackLink href="/" label="Back to home" />

        <div className="mx-auto w-full max-w-2xl">
          <Card className="relative overflow-hidden border-white/80 bg-white p-6 sm:p-8">
            <div className="absolute -right-8 top-8 h-24 w-24 rounded-full bg-[#4967ff]/10 blur-2xl" />
            <div className="absolute left-[-1.5rem] top-20 h-24 w-24 rounded-full bg-amber-200/40 blur-2xl" />
            <div className="relative space-y-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#4967ff]">Student registration</p>
                  <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#141b3f]">Create your account</h2>
                </div>
                <div className="rounded-2xl bg-[#eef3ff] px-3 py-2 text-xs font-semibold text-[#4967ff]">Secure</div>
              </div>

              <form onSubmit={handleSubmit} className="grid gap-4">
                <Input placeholder="Full name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                <Input type="email" placeholder="Email address" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
                <Input placeholder="Mobile number" value={form.mobileNumber} onChange={(event) => setForm({ ...form, mobileNumber: event.target.value })} />
                <div className="grid gap-3 rounded-3xl border border-slate-200 bg-slate-50 p-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Select subjects</p>
                    <p className="mt-1 text-xs text-slate-500">Choose one or more modules for this student.</p>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    {moduleOptions.map((module) => (
                      <button
                        key={module}
                        type="button"
                        onClick={() => toggleModule(module)}
                        className={`rounded-2xl border px-4 py-3 text-left text-sm font-semibold transition ${
                          form.modules.includes(module)
                            ? 'border-[#4967ff] bg-[#eef3ff] text-[#3554ec]'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-[#4967ff]/40'
                        }`}
                      >
                        {module}
                      </button>
                    ))}
                  </div>
                  {form.modules.length > 0 ? (
                    <p className="text-xs font-medium text-slate-600">Selected: {form.modules.join(', ')}</p>
                  ) : null}
                </div>
                <Input type="password" placeholder="Password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
                <Button type="submit" disabled={loading} className="mt-2 bg-[#4967ff] py-3.5 hover:bg-[#3554ec]">
                  {loading ? 'Submitting...' : 'Submit registration'}
                </Button>
                <Link href="/login" className="text-center text-sm font-semibold text-slate-700 underline-offset-4 hover:underline">
                  Already have an account? Login
                </Link>
              </form>

              {message ? <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">{message}</p> : null}
            </div>
          </Card>
        </div>
      </div>
    </Shell>
  );
}
