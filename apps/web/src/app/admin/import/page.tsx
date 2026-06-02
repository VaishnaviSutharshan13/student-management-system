"use client";

import { FormEvent, useState } from 'react';
import { FileSpreadsheet, FileText } from 'lucide-react';
import { api } from '@/lib/api';
import { BackLink } from '@/components/back-link';
import { Button, Card, Shell, Title } from '@/components/ui';
import { SiteHeader } from '@/components/site-header';

export const dynamic = 'force-dynamic';

type ImportResponse = {
  message?: string;
  imported?: string[];
  errors?: Array<{ row: number; reason: string }>;
};

function formatImportMessage(response: ImportResponse) {
  const imported = response.imported ?? [];
  const errors = response.errors ?? [];
  const lines = [
    response.message ?? 'Import completed',
    `Imported: ${imported.length}`,
  ];

  if (imported.length > 0) {
    lines.push(`Records: ${imported.join(', ')}`);
  }

  if (errors.length > 0) {
    lines.push(`Errors: ${errors.length}`);
    lines.push(...errors.map((error) => `Row ${error.row}: ${error.reason}`));
  }

  return lines.join('\n');
}

export default function AdminImportPage() {
  const [studentFile, setStudentFile] = useState<File | null>(null);
  const [resultFile, setResultFile] = useState<File | null>(null);
  const [message, setMessage] = useState('');

  async function handleStudentImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!studentFile) return setMessage('Select a student Excel file first');
    const response = await api.importStudents(studentFile);
    setMessage(formatImportMessage(response));
  }

  async function handleResultImport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!resultFile) return setMessage('Select a result Excel file first');
    const response = await api.importResults(resultFile);
    setMessage(formatImportMessage(response));
  }

  return (
    <Shell>
      <SiteHeader />
      <BackLink href="/admin" label="Back to admin" />

      <div className="py-10">
        <Title eyebrow="Excel import" title="Upload student and module marks sheets" subtitle="Student import creates records. Result import expects a Student ID column plus module columns, then patches marks for each module." />
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <FileSpreadsheet className="h-6 w-6 text-[#4967ff]" />
          <h2 className="mt-4 text-2xl font-semibold text-slate-950">Import students</h2>
          <p className="mt-2 text-sm text-slate-600">Upload the student Excel sheet to create new records.</p>
          <form className="mt-5 grid gap-4" onSubmit={handleStudentImport}>
            <input type="file" accept=".xlsx,.xls" className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm" onChange={(event) => setStudentFile(event.target.files?.[0] ?? null)} />
            <Button type="submit">Upload student sheet</Button>
          </form>
        </Card>
        <Card>
          <FileText className="h-6 w-6 text-[#4967ff]" />
          <h2 className="mt-4 text-2xl font-semibold text-slate-950">Import exam results</h2>
          <p className="mt-2 text-sm text-slate-600">Use a sheet with Student ID in the first column and each module as its own marks column.</p>
          <form className="mt-5 grid gap-4" onSubmit={handleResultImport}>
            <input type="file" accept=".xlsx,.xls" className="block w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm" onChange={(event) => setResultFile(event.target.files?.[0] ?? null)} />
            <Button type="submit">Upload result sheet</Button>
          </form>
        </Card>
      </div>
      {message ? <Card className="mt-6 whitespace-pre-wrap text-sm text-slate-700">{message}</Card> : null}
    </Shell>
  );
}
