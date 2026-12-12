import { httpClient, HttpMethod } from '@activepieces/pieces-common';

// Public REST API, docs: https://voicefinder.io/en/developers
export const BASE_URL = 'https://api.voicefinder.io/v1';

export async function voicefinderRequest<T = unknown>(params: {
  apiKey: string;
  method: HttpMethod;
  path: string;
  queryParams?: Record<string, string>;
  body?: unknown;
}): Promise<T> {
  const res = await httpClient.sendRequest<T>({
    method: params.method,
    url: `${BASE_URL}${params.path}`,
    headers: { 'x-api-key': params.apiKey },
    queryParams: params.queryParams,
    body: params.body,
  });
  return res.body;
}
