import { useMemo, useSyncExternalStore } from 'react';
import { client, getSession, queryClient, saveSession } from './api.js';

const subscribe = (fn) => {
  window.addEventListener('fc-session', fn);
  window.addEventListener('storage', fn);
  return () => { window.removeEventListener('fc-session', fn); window.removeEventListener('storage', fn); };
};
export function useSession(space) {
  const raw = useSyncExternalStore(subscribe, () => localStorage.getItem('fc.session.' + space));
  return useMemo(() => getSession(space), [raw, space]);
}
export function signIn(space, data) {
  queryClient.removeQueries({ queryKey: [space] });
  saveSession(space, data);
}
export async function signOut(space) {
  await client(space).post('/auth/logout').catch(() => {}); // Hors ligne, on ferme quand même la session locale.
  saveSession(space, null);
  queryClient.removeQueries({ queryKey: [space] });
}
