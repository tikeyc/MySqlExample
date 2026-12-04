import type { ApiError, DemoResult, ServerStatus, Snapshot, SyncResponse } from '../content/types';

export class RequestError extends Error {
  detail?: ApiError;
  status?: number;

  constructor(message: string, detail?: ApiError, status?: number) {
    super(message);
    this.name = 'RequestError';
    this.detail = detail;
    this.status = status;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {}),
      },
    });
  } catch {
    throw new RequestError('无法连接本地 API 服务');
  }

  const data = (await response.json().catch(() => null)) as { error?: ApiError } | T | null;
  if (!response.ok) {
    const detail = (data as { error?: ApiError } | null)?.error;
    throw new RequestError(detail?.message || `请求失败（HTTP ${response.status}）`, detail, response.status);
  }
  return data as T;
}

export function fetchStatus(): Promise<ServerStatus> {
  return request<ServerStatus>('/api/status');
}

export function executeDemo(demoId: string): Promise<DemoResult> {
  return request<DemoResult>('/api/execute', {
    method: 'POST',
    body: JSON.stringify({ demoId }),
  });
}

export function syncProject(): Promise<SyncResponse> {
  return request<SyncResponse>('/api/sync', { method: 'POST' });
}

export function initDatabase(): Promise<{ ok: boolean; counts: Record<string, number>; status: ServerStatus }> {
  return request('/api/init', { method: 'POST' });
}

export async function fetchLiveSnapshot(): Promise<Snapshot> {
  const data = await request<{ ok: boolean; snapshot: Snapshot }>('/api/db/dump');
  return data.snapshot;
}

export async function fetchProjectData(): Promise<{ snapshot: Snapshot; demoResults: unknown }> {
  return request('/api/project/data');
}
