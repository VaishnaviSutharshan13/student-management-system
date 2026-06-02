import { NextRequest } from 'next/server';

const backendBaseUrl = `${process.env.BACKEND_URL ?? 'http://localhost:4000'}/api`;

async function proxy(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const targetUrl = new URL(`${backendBaseUrl}/${path.join('/')}`);
  targetUrl.search = request.nextUrl.search;

  const method = request.method.toUpperCase();
  const hasBody = !['GET', 'HEAD'].includes(method);
  const body = hasBody ? await request.arrayBuffer() : undefined;

  const headers = new Headers(request.headers);
  headers.delete('host');
  headers.delete('content-length');

  let response: Response;
  try {
    response = await fetch(targetUrl, {
      method,
      headers,
      body: body ? Buffer.from(body) : undefined,
    });
  } catch {
    return new Response('API server is not reachable. Start the backend on port 4000 and try again.', {
      status: 503,
      statusText: 'Service Unavailable',
    });
  }

  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

export { proxy as GET, proxy as POST, proxy as PUT, proxy as PATCH, proxy as DELETE, proxy as OPTIONS };
