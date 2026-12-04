import type { CellValue } from '../../content/types';
import { cn } from '../../lib/cn';

interface ColumnLike {
  name: string;
  type?: string;
  numeric?: boolean;
}

export function DataTable({
  columns,
  rows,
  caption,
  emptyLabel = '没有返回任何行',
  maxHeight = '26rem',
  showIndex = true,
  compact = false,
}: {
  columns: ColumnLike[];
  rows: CellValue[][];
  caption?: string;
  emptyLabel?: string;
  maxHeight?: string;
  showIndex?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className="overflow-auto rounded-xl border border-[var(--border)] bg-[var(--surface)]"
      style={{ maxHeight }}
      tabIndex={0}
      role="region"
      aria-label={caption || '数据表'}
    >
      <table className="w-full border-collapse text-left align-top">
        {caption ? <caption className="sr-only">{caption}</caption> : null}
        <thead className="sticky top-0 z-10">
          <tr className="bg-[var(--surface-2)]">
            {showIndex && (
              <th
                scope="col"
                className="w-10 border-b border-[var(--border)] px-3 py-2 text-right font-mono text-[10px] font-medium uppercase tracking-wider text-[var(--faint)]"
              >
                #
              </th>
            )}
            {columns.map((column, index) => (
              <th
                key={`${column.name}-${index}`}
                scope="col"
                className={cn(
                  'border-b border-[var(--border)] px-3 py-2 text-[11px] font-semibold tracking-wide text-[var(--fg)] whitespace-nowrap',
                  column.numeric ? 'text-right' : 'text-left',
                )}
              >
                <span className="flex items-baseline gap-1.5" style={{ justifyContent: column.numeric ? 'flex-end' : 'flex-start' }}>
                  <span>{column.name}</span>
                  {column.type ? (
                    <span className="font-mono text-[9px] font-normal uppercase tracking-wider text-[var(--faint)]">
                      {column.type}
                    </span>
                  ) : null}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length + (showIndex ? 1 : 0)}
                className="px-3 py-8 text-center text-xs text-[var(--muted)]"
              >
                {emptyLabel}
              </td>
            </tr>
          ) : (
            rows.map((row, rowIndex) => (
              <tr
                key={rowIndex}
                className="border-b border-[var(--border)]/70 last:border-0 hover:bg-[var(--accent-soft)]/40"
              >
                {showIndex && (
                  <td className="px-3 py-1.5 text-right font-mono text-[10px] text-[var(--faint)]">{rowIndex + 1}</td>
                )}
                {columns.map((column, columnIndex) => {
                  const value = row[columnIndex];
                  const text = value === null ? 'NULL' : String(value);
                  return (
                    <td
                      key={columnIndex}
                      title={text.length > 40 ? text : undefined}
                      className={cn(
                        'border-l border-[var(--border)]/40 px-3 text-[12.5px] leading-6 first:border-l-0',
                        compact ? 'py-1' : 'py-1.5',
                        column.numeric ? 'text-right font-mono tabular-nums' : 'text-left',
                        value === null && 'text-[var(--faint)]',
                      )}
                    >
                      {value === null ? (
                        <span className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-1 py-0.5 font-mono text-[9px] italic tracking-wider">
                          NULL
                        </span>
                      ) : (
                        <span className="inline-block max-w-[30rem] truncate align-bottom">{text}</span>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
