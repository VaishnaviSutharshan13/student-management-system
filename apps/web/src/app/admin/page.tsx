"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { FileSpreadsheet, QrCode, ShieldCheck } from 'lucide-react';
import { BackLink } from '@/components/back-link';
import { Button, Card, Metric, Shell, Title } from '@/components/ui';
import { SiteHeader } from '@/components/site-header';

type StudentRow = {
  studentId: string;
  name: string;
  email: string;
  module: string;
  modules?: string[];
  status: string;
};

function getNextStatus(status: string): 'VERIFIED' | 'NOT_VERIFIED' {
  return status === 'VERIFIED' ? 'NOT_VERIFIED' : 'VERIFIED';
}

export default function AdminPage() {
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    void loadStudents();
  }, []);

  async function loadStudents() {
    setLoading(true);
    setMessage('');
    try {
      const data = await api.students();
      setStudents(data as StudentRow[]);
    } catch (error) {
      setStudents([]);
      setMessage(error instanceof Error ? error.message : 'Unable to load students');
    } finally {
      setLoading(false);
    }
  }

  async function updateStatus(studentId: string, status: 'VERIFIED' | 'NOT_VERIFIED') {
    setMessage('');
    try {
      await api.updateStudentStatus(studentId, { status });
      setMessage(`Updated ${studentId} to ${status}`);
      await loadStudents();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to update student status');
    }
  }

  async function downloadQr(studentId: string) {
    setMessage('');
    try {
      const qr = await api.qr(studentId);
      const anchor = document.createElement('a');
      anchor.href = qr.dataUrl;
      anchor.download = `${studentId}-qr.png`;
      anchor.click();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to download QR');
    }
  }

  return (
    <Shell>
      <SiteHeader />
      <BackLink href="/" label="Back to home" />

      <div className="py-10">
        <Title eyebrow="Admin dashboard" title="Manage students from one polished command center." subtitle="Bulk import students or exam results, then switch each student between Active and Inactive and generate QR cards for active students." />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Verification" value="One click" />
        <Metric label="QR codes" value="Only verified" />
        <Metric label="Imports" value="Excel sheets" />
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Link className="rounded-[1.6rem] border border-white/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-1" href="/admin/import">
          <FileSpreadsheet className="h-6 w-6 text-[#4967ff]" />
          <p className="mt-3 text-lg font-semibold text-slate-950">Import Excel</p>
          <p className="mt-1 text-sm text-slate-600">Upload student and result sheets.</p>
        </Link>
        <Link className="rounded-[1.6rem] border border-white/80 bg-white/90 p-5 shadow-sm transition hover:-translate-y-1" href="/admin/results">
          <ShieldCheck className="h-6 w-6 text-[#4967ff]" />
          <p className="mt-3 text-lg font-semibold text-slate-950">Result review</p>
          <p className="mt-1 text-sm text-slate-600">Check imported marks and grades.</p>
        </Link>
        <div className="rounded-[1.6rem] border border-white/80 bg-white/90 p-5 shadow-sm">
          <QrCode className="h-6 w-6 text-[#4967ff]" />
          <p className="mt-3 text-lg font-semibold text-slate-950">QR cards</p>
          <p className="mt-1 text-sm text-slate-600">Download QR only after verification.</p>
        </div>
      </div>
      <Card className="mt-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#3d7c78]">Student list</p>
            <h2 className="mt-2 text-2xl font-semibold text-slate-950">All students</h2>
          </div>
          {loading ? <p className="text-sm text-slate-500">Loading...</p> : null}
        </div>
        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#12172f] text-white/80">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Module</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {!loading && students.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan={4}>
                    No students to show.
                  </td>
                </tr>
              ) : null}
              {students.map((student) => (
                <tr key={student.studentId} className="border-t border-slate-200 align-top">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-slate-950">{student.name}</div>
                    <div className="text-slate-500">{student.email}</div>
                    <Link className="mt-2 inline-block font-semibold text-[#4967ff] underline-offset-4 hover:underline" href={`/student/${student.studentId}`}>
                      Open profile
                    </Link>
                  </td>
                  <td className="px-4 py-3">{(student.modules?.length ? student.modules : [student.module]).join(', ')}</td>
                  <td className="px-4 py-3 text-xs font-medium text-slate-700">{student.status}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        onClick={() => updateStatus(student.studentId, getNextStatus(student.status))}
                        className={
                          student.status === 'VERIFIED'
                            ? 'bg-emerald-600 px-5 text-white shadow-lg shadow-emerald-600/20 hover:bg-emerald-700'
                            : 'bg-rose-50 px-5 text-rose-700 shadow-none hover:bg-rose-100'
                        }
                      >
                        {student.status === 'VERIFIED' ? 'Verified' : 'Not verified'}
                      </Button>
                      {student.status === 'VERIFIED' ? (
                        <Button type="button" onClick={() => downloadQr(student.studentId)}>
                          Download QR
                        </Button>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {message ? <p className="mt-4 rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">{message}</p> : null}
      </Card>
    </Shell>
  );
}
