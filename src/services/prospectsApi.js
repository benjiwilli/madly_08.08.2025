/**
 * Simple client for /api/prospects mock REST endpoints.
 * Swap baseUrl later to point to real backend without changing call sites.
 */

const baseUrl = '/api/prospects';

async function http(method, path = '', body, params) {
  const url = new URL(baseUrl + (path || ''), window.location.origin);
  if (params && typeof params === 'object') {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') url.searchParams.set(k, String(v));
    });
  }
  const res = await fetch(url.toString(), {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || data?.success === false) {
    const error = data?.error || res.statusText || 'Request failed';
    return { success: false, error, status: res.status };
  }
  return { success: true, ...data };
}

export const prospectsApi = {
  list: (filters = {}) =>
    http('GET', '', null, {
      q: filters.q,
      stage: filters.stage || 'all',
      priority: filters.priority || 'all',
      hotOnly: filters.hotOnly ? 'true' : 'false',
      limit: filters.limit || 100,
      offset: filters.offset || 0,
    }),
  get: (id) => http('GET', `/${id}`),
  create: (payload) => http('POST', '', payload),
  update: (id, payload) => http('PATCH', `/${id}`, payload),
  remove: (id) => http('DELETE', `/${id}`),
};

export default prospectsApi;
