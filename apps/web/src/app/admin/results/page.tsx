import { api } from '@/lib/api';
import { FileText } from 'lucide-react';
import { BackLink } from '@/components/back-link';
import { Card, Shell, Title } from '@/components/ui';
import { SiteHeader } from '@/components/site-header';

export default async function ResultsAdminPage() {
  const students = await api.students();
  const studentsWithResults = students.filter((student: any) => (student.examResults?.length ?? 0) > 0);

  return (
    <Shell>
      <SiteHeader />
      <BackLink href="/admin" label="Back to admin" />

      <div className="py-10">
        <Title eyebrow="Imported results" title="Review students with exam results" subtitle="Admins can monitor imported result records from the dashboard." />
      </div>
      <div className="grid gap-6">
        {studentsWithResults.map((student: any) => (
          <Card key={student.studentId}>
            <div className="flex items-start gap-3">
              <div className="grid h-11 w-11 place-items-center rounded-2xl bg-[#eef3ff] text-[#4967ff]">
                <FileText className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-950">{student.name}</h2>
                <p className="text-sm text-slate-500">{student.studentId} · {student.email}</p>
              </div>
            </div>
            <ul className="mt-4 grid gap-3 text-sm text-slate-700">
              {student.examResults.map((result: any) => (
                <li key={`${result.module}-${result.examName}`} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="font-semibold">{result.examName}</div>
                  <div>Module: {result.module}</div>
                  <div>Marks: {result.marks} | Grade: {result.grade} | Status: {result.resultStatus}</div>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </Shell>
  );
}
