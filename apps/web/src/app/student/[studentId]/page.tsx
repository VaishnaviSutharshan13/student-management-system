import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

type ExamResult = {
  examName: string;
  module: string;
  marks: number;
  grade: string;
  resultStatus: string;
  examDate: string;
};

type Student = {
  studentId: string;
  name: string;
  email: string;
  mobileNumber: string;
  module: string;
  modules?: string[];
  status: string;
  studyMaterials?: string[];
  examResults?: ExamResult[];
};

async function getStudent(studentId: string): Promise<Student | null> {
  const backendUrl = process.env.BACKEND_URL ?? 'http://localhost:4000';
  const response = await fetch(`${backendUrl}/api/students/${encodeURIComponent(studentId)}`, {
    cache: 'no-store',
  });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(`Student API failed with status ${response.status}`);
  }

  return response.json() as Promise<Student>;
}

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleDateString();
}

export default async function StudentProfilePage({ params }: { params: Promise<{ studentId: string }> }) {
  const { studentId } = await params;
  const student = await getStudent(studentId);

  if (!student) {
    notFound();
  }

  const modules = student.modules?.length ? student.modules : [student.module];
  const results = [...(student.examResults ?? [])].sort(
    (left, right) => new Date(right.examDate).getTime() - new Date(left.examDate).getTime(),
  );

  return (
    <main className="min-h-screen bg-[#f6f4ee] px-4 py-5 text-slate-900 sm:px-6">
      <section className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#3d7c78]">CourseWeb Student</p>
          <h1 className="mt-3 text-3xl font-semibold leading-tight text-slate-950">{student.name}</h1>
          <p className="mt-1 text-lg font-semibold text-[#4967ff]">{student.studentId}</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <Info label="Email" value={student.email} />
            <Info label="Mobile" value={student.mobileNumber} />
            <Info label="Module" value={modules.join(', ')} />
            <Info label="Status" value={student.status} />
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-semibold text-slate-950">Study Materials</h2>
          {student.studyMaterials?.length ? (
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-700">
              {student.studyMaterials.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-slate-500">No study materials available yet.</p>
          )}
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="text-xl font-semibold text-slate-950">Exam Results</h2>
          <div className="mt-3 grid gap-3">
            {results.length ? (
              results.map((result) => (
                <div key={`${result.module}-${result.examName}-${result.examDate}`} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                  <p className="font-semibold text-slate-950">{result.examName}</p>
                  <p>Module: {result.module}</p>
                  <p>
                    Marks: {result.marks} | Grade: {result.grade} | Status: {result.resultStatus}
                  </p>
                  <p>Date: {formatDate(result.examDate)}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No exam results available yet.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">{label}</p>
      <p className="mt-2 break-words font-semibold text-slate-950">{value}</p>
    </div>
  );
}
