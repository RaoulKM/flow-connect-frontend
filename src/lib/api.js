import { QueryClient, useIsFetching, useQuery } from '@tanstack/react-query';
import { getLang, t } from './i18n.js';

const BASE = import.meta.env.VITE_API_URL || '/api/v1';

export class ApiError extends Error {
  constructor(status, code, message, fields = []) {
    super(message);
    Object.assign(this, { status, code, fields });
  }
}

/* Une session par espace : employé, entreprise et admin restent indépendants. */
const key = (space) => 'fc.session.' + space;
export function getSession(space) {
  try {
    const s = JSON.parse(localStorage.getItem(key(space)));
    return s && s.expires > Date.now() ? s : null;
  } catch { return null; }
}
export function saveSession(space, data) {
  if (data) localStorage.setItem(key(space), JSON.stringify({ ...data, expires: data.expires ?? Date.now() + data.expires_in * 1000 }));
  else localStorage.removeItem(key(space));
  window.dispatchEvent(new Event('fc-session'));
}
export const can = (space, permission) => {
  const p = getSession(space)?.permissions ?? [];
  return p.includes('*') || p.includes(permission);
};

async function request(space, path, { method = 'GET', body, blob, token } = {}) {
  const bearer = token ?? (space && getSession(space)?.token);
  const form = body instanceof FormData;
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: {
        Accept: 'application/json',
        'X-Locale': getLang(),
        ...(bearer && { Authorization: 'Bearer ' + bearer }),
        ...(body && !form && { 'Content-Type': 'application/json' }),
      },
      body: form ? body : body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'NETWORK', t('Serveur injoignable. Vérifiez votre connexion puis réessayez.', 'Server unreachable. Check your connection and try again.'));
  }
  if (res.ok && blob) return res.blob();
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) {
    const e = json?.error;
    if (e?.code === 'UNAUTHENTICATED' && space && !token) saveSession(space, null);
    throw new ApiError(res.status, e?.code ?? 'SERVER', e?.message ?? t('Le serveur ne répond pas correctement. Réessayez dans un instant.', 'The server is not responding properly. Try again shortly.'), e?.fields);
  }
  return json.data;
}

export function client(space) {
  const call = (method) => (path, body) => request(space, path, { method, body });
  const self = {
    space,
    get: call('GET'), post: call('POST'), put: call('PUT'), patch: call('PATCH'),
    blob: (path, token) => request(space, path, { blob: true, token }),
    /* shortcut: 20 pages de 50 lignes au plus, à remplacer par une recherche côté API au-delà de 1 000 lignes. */
    async all(path, max = 20) {
      const url = (n) => path + (path.includes('?') ? '&' : '?') + 'page=' + n;
      const first = await self.get(url(1));
      const last = Math.min(first.last_page, max);
      const rest = await Promise.all(Array.from({ length: last - 1 }, (_, i) => self.get(url(i + 2))));
      return Object.assign([first, ...rest].flatMap((p) => p.data), { total: first.total });
    },
  };
  return self;
}
export const publicApi = client(null);
export const employeeApi = client('mobile');
export const companyApi = client('company');
export const adminApi = client('admin');
export const terminalApi = { get: (path, token) => request(null, path, { token }), blob: (path, token) => request(null, path, { token, blob: true }) };

export const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 15_000, retry: (n, e) => n < 2 && (e.status === 0 || e.status >= 500) } },
});
/** Une page d'objet (path) ou une liste complète ({ all: true }). Un path null suspend la requête. */
export const useData = (api, path, { all = false, max, ...options } = {}) =>
  useQuery({ queryKey: [api.space, getLang(), path, all], queryFn: () => (all ? api.all(path, max) : api.get(path)), enabled: !!path, ...options });
/** Premier chargement en cours : un formulaire ouvert maintenant aurait des listes vides. */
export const useLoading = (api) => useIsFetching({ queryKey: [api.space], predicate: (q) => q.state.data === undefined }) > 0;
/** Après une écriture : tout l'espace est relu, aucun écran ne reste périmé. */
export const refresh = (api) => queryClient.invalidateQueries({ queryKey: [api.space] });

export function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
