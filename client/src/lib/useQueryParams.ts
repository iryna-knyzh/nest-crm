import { useSearchParams } from 'react-router-dom';

/** Keeps list filters in the URL so they survive reloads and can be shared as links. */
export function useQueryParams<T extends Record<string, string>>(defaults: T) {
  const [sp, setSp] = useSearchParams();
  const params = Object.fromEntries(Object.keys(defaults).map((k) => [k, sp.get(k) ?? defaults[k]])) as T;

  const set = (patch: Partial<T>, resetPage = true) => {
    const next = { ...params, ...patch, ...(resetPage && !('page' in patch) && 'page' in defaults ? { page: '1' } : {}) };
    const out = new URLSearchParams();
    for (const [k, v] of Object.entries(next)) if (v && v !== defaults[k]) out.set(k, v as string);
    setSp(out, { replace: true });
  };

  return [params, set] as const;
}
