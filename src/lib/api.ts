import type { Language } from '../types';
import { dispatchDemoRequest, generateDemoCsv, resetDemoStore } from './demoStorage';

export const OFFICIAL_LOGO_SRC =
  '/assets/aistudio/825329016_122095233645499915_5869580764154330421_n_c335aded.jpg';

export function formatQar(amount: number, lang: Language = 'en'): string {
  const rounded = Math.round(Number(amount) || 0);
  if (lang === 'ar') {
    return `${rounded.toLocaleString('en-US')} ر.ق`;
  }
  return `QAR ${rounded.toLocaleString('en-US')}`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  return dispatchDemoRequest<T>(path, options);
}

export function downloadDemoCsv(type: 'orders' | 'inventory' | 'partnerships', filename: string): void {
  const csv = generateDemoCsv(type);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export { resetDemoStore };
