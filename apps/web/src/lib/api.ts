function getBaseUrl() {
  if (typeof window === 'undefined') {
    return `${process.env.BACKEND_URL ?? 'http://localhost:4000'}/api`;
  }

  return '/api/proxy';
}

const baseUrl = getBaseUrl();

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Request failed');
  }

  return response.json() as Promise<T>;
}

export const api = {
  register: (body: unknown): Promise<any> => request('/students/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: unknown): Promise<any> => request('/students/login', { method: 'POST', body: JSON.stringify(body) }),
  students: (): Promise<any> => request('/students'),
  student: (studentId: string): Promise<any> => request(`/students/${studentId}`),
  updateStudentStatus: (studentId: string, body: unknown) =>
    request(`/students/${studentId}/status`, { method: 'PATCH', body: JSON.stringify(body) }),
  changePassword: (studentId: string, body: unknown): Promise<{ message?: string }> =>
    request(`/students/${studentId}/password`, { method: 'PATCH', body: JSON.stringify(body) }),
  qr: (studentId: string): Promise<any> => request(`/students/${studentId}/qr`),
  importStudents: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${baseUrl}/students/import`, { method: 'POST', body: formData });
    if (!response.ok) {
      throw new Error(await response.text());
    }
    return response.json() as Promise<any>;
  },
  importResults: async (file: File) => {
    const formData = new FormData();
    formData.append('file', file);
    const response = await fetch(`${baseUrl}/results/import`, { method: 'POST', body: formData });
    if (!response.ok) {
      throw new Error(await response.text());
    }
    return response.json() as Promise<any>;
  },
};
