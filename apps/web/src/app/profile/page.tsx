"use client";

import { FormEvent, useEffect, useState } from 'react';
import Link from 'next/link';
import { Lock, Save, UserCircle2 } from 'lucide-react';
import { api } from '@/lib/api';
import { BackLink } from '@/components/back-link';
import { Button, Card, Input, Metric, Shell, Title } from '@/components/ui';
import { SiteHeader } from '@/components/site-header';

type StoredStudent = {
  studentId: string;
  name: string;
  email: string;
  mobileNumber: string;
  module: string;
  modules?: string[];
  status: string;
};

export default function ProfilePage() {
  const [student, setStudent] = useState<StoredStudent | null>(null);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });

  useEffect(() => {
    const raw = window.localStorage.getItem('courseweb_student');
    if (raw) {
      setStudent(JSON.parse(raw) as StoredStudent);
    }
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!student) return;
    if (form.newPassword !== form.confirmPassword) {
      setMessage('New password and confirm password do not match');
      return;
    }

    setLoading(true);
    setMessage('');
    try {
      const response = await api.changePassword(student.studentId, {
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      setMessage(response.message ?? 'Password updated successfully');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Shell>
      <SiteHeader />
      <BackLink href="/dashboard" label="Back to dashboard" />

      <div className="py-10">
        <Title eyebrow="Profile" title="Student details and password change" subtitle="Review your account details and update your password from one place." />
      </div>

      {!student ? (
        <Card className="mx-auto max-w-2xl">
          <div className="flex items-center gap-3">
            <UserCircle2 className="h-6 w-6 text-[#4967ff]" />
            <div>
              <h2 className="text-2xl font-semibold text-slate-950">No student session found</h2>
              <p className="mt-1 text-sm text-slate-600">Please login first to view your profile.</p>
            </div>
          </div>
          <div className="mt-6">
            <Link href="/login" className="inline-flex rounded-full bg-[#4967ff] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-[#4967ff]/20">
              Go to login
            </Link>
          </div>
        </Card>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
          <div className="space-y-4">
            <Metric label="Student ID" value={student.studentId} />
            <Metric label="Module" value={(student.modules?.length ? student.modules : [student.module]).join(', ')} />
            <Metric label="Status" value={student.status} />
          </div>

          <Card>
            <div className="flex items-center gap-3">
              <UserCircle2 className="h-6 w-6 text-[#4967ff]" />
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#3d7c78]">Student account</p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-950">{student.name}</h2>
              </div>
            </div>

            <dl className="mt-6 grid gap-3 text-sm text-slate-700 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Email</dt>
                <dd className="mt-2 font-semibold text-slate-950">{student.email}</dd>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white/80 p-4">
                <dt className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">Mobile</dt>
                <dd className="mt-2 font-semibold text-slate-950">{student.mobileNumber}</dd>
              </div>
            </dl>

            <form onSubmit={handleSubmit} className="mt-8 grid gap-4">
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-[#4967ff]" />
                <h3 className="text-xl font-semibold text-slate-950">Change password</h3>
              </div>
              <Input type="password" placeholder="Current password" value={form.currentPassword} onChange={(event) => setForm({ ...form, currentPassword: event.target.value })} />
              <Input type="password" placeholder="New password" value={form.newPassword} onChange={(event) => setForm({ ...form, newPassword: event.target.value })} />
              <Input type="password" placeholder="Confirm new password" value={form.confirmPassword} onChange={(event) => setForm({ ...form, confirmPassword: event.target.value })} />
              <Button type="submit" disabled={loading} className="bg-[#12172f] hover:bg-slate-800">
                <Save className="mr-2 h-4 w-4" /> {loading ? 'Updating...' : 'Update password'}
              </Button>
            </form>

            {message ? <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">{message}</p> : null}
          </Card>
        </div>
      )}
    </Shell>
  );
}
