"use client";

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { FileText, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { BackLink } from '@/components/back-link';
import { Button, Card, Metric, Pill, Shell, Title } from '@/components/ui';
import { SiteHeader } from '@/components/site-header';

type StoredStudent = {
  studentId: string;
  name: string;
  email: string;
  module: string;
  modules?: string[];
  status: string;
  studyMaterials?: string[];
  examResults?: Array<{ module: string; examName: string; marks: number; grade: string; resultStatus: string; examDate: string }>;
};

export default function StudentDashboardPage() {
  const [student, setStudent] = useState<StoredStudent | null>(null);

  useEffect(() => {
    const raw = window.localStorage.getItem('courseweb_student');
    if (raw) {
      setStudent(JSON.parse(raw) as StoredStudent);
    }
  }, []);

  async function refreshProfile() {
    if (!student) return;
    const latest = await api.student(student.studentId);
    setStudent(latest as StoredStudent);
    window.localStorage.setItem('courseweb_student', JSON.stringify(latest));
  }

  function downloadResultPdf() {
    if (!student) return;
    window.open(`/api/proxy/results/${student.studentId}/pdf`, '_blank');
  }

  if (!student) {
    return (
      <Shell>
        <SiteHeader />
        <BackLink href="/" label="Back to home" />
        <div className="py-16">
          <Title eyebrow="Student dashboard" title="No student session found" subtitle="Log in first to load your profile, materials, verification status, and exam results." />
          <div className="mt-6">
            <Link href="/login" className="rounded-full bg-ink px-5 py-3 text-sm font-semibold text-white">Go to login</Link>
          </div>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <SiteHeader />
      <BackLink href="/" label="Back to home" />

      <div className="py-10">
        <Pill>Student dashboard</Pill>
        <div className="mt-4">
          <Title eyebrow="Your learning space" title={`Welcome, ${student.name}`} subtitle="Review your profile, study material, verification status, and exam results here." />
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Metric label="Profile" value={student.studentId} />
        <Metric label="Status" value={student.status} />
        <Metric label="Results" value={(student.examResults ?? []).length > 0 ? 'Available' : 'Pending'} />
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Button type="button" onClick={refreshProfile} className="bg-[#4967ff] hover:bg-[#3554ec]">
          <RefreshCw className="mr-2 h-4 w-4" /> Refresh profile
        </Button>
        <Button type="button" onClick={downloadResultPdf} className="bg-[#12172f] hover:bg-slate-800">
          <FileText className="mr-2 h-4 w-4" /> Download latest result PDF
        </Button>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card>
          <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#3d7c78]">Profile details</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">Account overview</h2>
          <dl className="mt-4 grid gap-3 text-sm text-slate-700">
            <div><dt className="font-semibold">Student ID</dt><dd>{student.studentId}</dd></div>
            <div><dt className="font-semibold">Email</dt><dd>{student.email}</dd></div>
            <div><dt className="font-semibold">Module</dt><dd>{(student.modules?.length ? student.modules : [student.module]).join(', ')}</dd></div>
            <div><dt className="font-semibold">Verification status</dt><dd>{student.status}</dd></div>
          </dl>
        </Card>
        <Card>
          <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#3d7c78]">Study materials</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-950">Your learning pack</h2>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-slate-700">
            {student.studyMaterials?.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </Card>
      </div>
      <Card className="mt-6">
        <p className="text-xs font-bold uppercase tracking-[0.32em] text-[#3d7c78]">Exam results</p>
        <h2 className="mt-2 text-2xl font-semibold text-slate-950">Latest records</h2>
        <div className="mt-4 grid gap-3">
          {(() => {
            const examResults = student.examResults ?? [];
            return examResults.length > 0 ? examResults.map((result) => (
              <div key={`${result.module}-${result.examName}`} className="rounded-3xl border border-slate-200 bg-white/90 p-4 text-sm text-slate-700 shadow-sm">
                <div className="font-semibold text-slate-950">{result.examName}</div>
                <div>Module: {result.module}</div>
                <div>Marks: {result.marks} | Grade: {result.grade} | Status: {result.resultStatus}</div>
                <div>Date: {result.examDate}</div>
              </div>
            )) : <p className="text-sm text-slate-500">No exam results available yet.</p>;
          })()}
        </div>
      </Card>
    </Shell>
  );
}