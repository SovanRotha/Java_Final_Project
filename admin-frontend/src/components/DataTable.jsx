import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { useMemo, useState } from 'react';

/**
 * Reusable table supporting search, dropdown filters, and client-side pagination.
 */
export default function DataTable({
  columns,
  data = [],
  searchPlaceholder = 'Search...',
  searchKeys = [],
  filterConfig,
  pageSize = 8,
  emptyText = 'No records found.',
}) {
  const [search, setSearch] = useState('');
  const [filterVal, setFilterVal] = useState('ALL');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return data.filter((row) => {
      if (filterConfig && filterVal !== 'ALL') {
        const val = filterConfig.getValue ? filterConfig.getValue(row) : row[filterConfig.key];
        if (String(val) !== filterVal) return false;
      }
      if (!q || searchKeys.length === 0) return true;
      return searchKeys.some((key) => {
        const raw = typeof key === 'function' ? key(row) : row[key];
        return raw != null && String(raw).toLowerCase().includes(q);
      });
    });
  }, [data, search, filterVal, filterConfig, searchKeys]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="rounded-2xl border border-zinc-200 bg-white shadow-xs overflow-hidden">
      {(searchKeys.length > 0 || filterConfig) && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200 px-5 py-3.5 bg-zinc-50/70">
          {searchKeys.length > 0 && (
            <div className="relative flex-1 min-w-[220px] max-w-sm">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
              <input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder={searchPlaceholder}
                className="w-full rounded-xl border border-zinc-300 bg-white pl-9 pr-3 py-1.5 text-sm outline-none focus:border-[#E50914]"
              />
            </div>
          )}
          {filterConfig && (
            <select
              value={filterVal}
              onChange={(e) => { setFilterVal(e.target.value); setPage(1); }}
              className="rounded-xl border border-zinc-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-[#E50914]"
            >
              <option value="ALL">{filterConfig.allLabel || 'All'}</option>
              {filterConfig.options.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          )}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs uppercase tracking-wider text-zinc-500">
            <tr>
              {columns.map((col) => (
                <th key={col.header} className={`px-5 py-3 font-semibold ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {pageRows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-5 py-10 text-center text-zinc-500">
                  {emptyText}
                </td>
              </tr>
            ) : (
              pageRows.map((row, idx) => (
                <tr key={row.id ?? idx} className="hover:bg-zinc-50/80 transition-colors">
                  {columns.map((col) => (
                    <td key={col.header} className={`px-5 py-3.5 text-zinc-700 ${col.cellClass || ''}`}>
                      {col.render ? col.render(row) : row[col.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {filtered.length > pageSize && (
        <div className="flex items-center justify-between border-t border-zinc-200 px-5 py-3 text-xs text-zinc-500">
          <span>
            Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="rounded-lg border border-zinc-200 p-1.5 hover:bg-zinc-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-medium text-zinc-700">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="rounded-lg border border-zinc-200 p-1.5 hover:bg-zinc-100 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
