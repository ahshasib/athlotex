import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { PaginationMeta } from '../types';

interface PaginationProps {
  pagination: PaginationMeta;
  onPageChange: (page: number) => void;
  onLimitChange?: (limit: number) => void;
  limitOptions?: number[];
  dark?: boolean;
}

export const Pagination: React.FC<PaginationProps> = ({
  pagination,
  onPageChange,
  onLimitChange,
  limitOptions = [12, 24, 36],
  dark = false,
}) => {
  const { lang, t } = useApp();
  const { page, limit, total, totalPages } = pagination;

  if (total === 0) return null;

  const start = (page - 1) * limit + 1;
  const end = Math.min(total, page * limit);

  const buildPages = (): Array<number | 'ellipsis'> => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const items: Array<number | 'ellipsis'> = [1];
    const windowStart = Math.max(2, page - 1);
    const windowEnd = Math.min(totalPages - 1, page + 1);
    if (windowStart > 2) items.push('ellipsis');
    for (let p = windowStart; p <= windowEnd; p += 1) items.push(p);
    if (windowEnd < totalPages - 1) items.push('ellipsis');
    items.push(totalPages);
    return items;
  };

  const handleSelectPage = (nextPage: number) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;
    onPageChange(nextPage);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const PrevIcon = lang === 'ar' ? ChevronRight : ChevronLeft;
  const NextIcon = lang === 'ar' ? ChevronLeft : ChevronRight;

  return (
    <div
      className={`mt-10 pt-6 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
        dark ? 'border-white/15 text-[#858B82]' : 'border-[#111310]/15 text-[#858B82]'
      }`}
    >
      <div className="flex items-center gap-4 text-xs tabular-nums">
        <span>
          {t.pagination.showing}{' '}
          <strong className={dark ? 'text-[#F4F3EE]' : 'text-[#111310]'}>
            {start}–{end}
          </strong>{' '}
          {t.pagination.of}{' '}
          <strong className={dark ? 'text-[#F4F3EE]' : 'text-[#111310]'}>{total}</strong>
        </span>

        {onLimitChange && (
          <label className="inline-flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider">{t.pagination.perPage}</span>
            <select
              value={limit}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className={`px-2 py-1 text-xs border focus:outline-none ${
                dark
                  ? 'bg-[#111310] border-white/20 text-[#F4F3EE]'
                  : 'bg-[#F4F3EE] border-[#111310]/20 text-[#111310]'
              }`}
            >
              {limitOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => handleSelectPage(page - 1)}
            className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider border inline-flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              dark
                ? 'border-white/20 text-[#F4F3EE] hover:border-[#C7F36B]'
                : 'border-[#111310]/25 text-[#111310] hover:border-[#111310]'
            }`}
          >
            <PrevIcon className="w-3.5 h-3.5" />
            <span>{t.pagination.previous}</span>
          </button>

          {buildPages().map((item, idx) =>
            item === 'ellipsis' ? (
              <span key={`e-${idx}`} className="px-2 text-xs text-[#858B82]">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                onClick={() => handleSelectPage(item)}
                aria-current={item === page ? 'page' : undefined}
                className={`min-w-[36px] h-[34px] px-2 text-xs font-bold tabular-nums border transition-colors ${
                  item === page
                    ? 'bg-[#C7F36B] text-[#111310] border-[#111310]'
                    : dark
                    ? 'border-white/15 text-[#858B82] hover:border-[#C7F36B] hover:text-[#F4F3EE]'
                    : 'border-[#111310]/15 text-[#111310] hover:border-[#111310]'
                }`}
              >
                {item}
              </button>
            )
          )}

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => handleSelectPage(page + 1)}
            className={`px-3 py-2 text-xs font-semibold uppercase tracking-wider border inline-flex items-center gap-1 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
              dark
                ? 'border-white/20 text-[#F4F3EE] hover:border-[#C7F36B]'
                : 'border-[#111310]/25 text-[#111310] hover:border-[#111310]'
            }`}
          >
            <span>{t.pagination.next}</span>
            <NextIcon className="w-3.5 h-3.5" />
          </button>
        </nav>
      )}
    </div>
  );
};
