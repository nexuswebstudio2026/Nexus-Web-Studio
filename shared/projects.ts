import type { ProjectRecord } from './types';

export function sortProjectRecords(records: ProjectRecord[]): ProjectRecord[] {
  return [...records].sort((a, b) => {
    const byOrder = a.sort_order - b.sort_order;
    if (byOrder !== 0) return byOrder;
    return (Number(a.id) || 0) - (Number(b.id) || 0);
  });
}

export function normalizeHttpUrl(value: string): string {
  if (!value) return '';
  try {
    const parsed = new URL(value);
    return ['http:', 'https:'].includes(parsed.protocol) ? parsed.toString() : '';
  } catch {
    return '';
  }
}

export function normalizeGithubUrl(value: string): string {
  const normalized = normalizeHttpUrl(value);
  if (!normalized) return '';
  try {
    const parsed = new URL(normalized);
    return parsed.hostname.replace(/^www\./, '') === 'github.com' ? normalized : '';
  } catch {
    return '';
  }
}

export function githubRepoLabel(value: string): string {
  try {
    const parsed = new URL(value);
    return parsed.pathname.replace(/^\//, '').replace(/\.git$/, '') || 'github.com';
  } catch {
    return value;
  }
}
