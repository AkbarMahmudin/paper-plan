import axios from 'axios';
import {
  CSRF_HEADER,
  buildPath,
  endpoints,
  type ApiError,
  type BodyOf,
  type EndpointKey,
  type ParamsOf,
  type QueryOf,
  type ResponseOf,
} from '@repo/shared-types';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api',
  timeout: 10_000,
  withCredentials: true,
  headers: { [CSRF_HEADER.name]: CSRF_HEADER.value },
});

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiError>(error)) {
    const message = error.response?.data?.error?.message;
    if (Array.isArray(message)) return message.join(', ');
    return message ?? error.message;
  }
  return error instanceof Error ? error.message : 'Unknown error';
}

/** Pemanggil bertipe di atas instance `api`. */
export async function request<K extends EndpointKey>(
  key: K,
  input: { params?: ParamsOf<K>; query?: QueryOf<K>; body?: BodyOf<K>; signal?: AbortSignal } = {},
): Promise<ResponseOf<K>> {
  const { method, path } = endpoints[key];
  const res = await api.request({
    method,
    url: buildPath(path, input.params as Record<string, string> | undefined),
    params: input.query,
    data: input.body,
    signal: input.signal,
  });
  return (res.status === 204 ? undefined : res.data) as ResponseOf<K>;
}
