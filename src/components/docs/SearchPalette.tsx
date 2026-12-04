import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { demos, topics } from '../../content/catalog';
import { useDatabase } from '../../lib/db-context';
import { compareVersions } from '../../lib/format';
import { cn } from '../../lib/cn';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';

export function SearchPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { serverVersion } = useDatabase();

  const results = useMemo(() => {
    const term = query.trim().toLowerCase();
    if (!term) return demos.slice(0, 12);
    return demos
      .filter((demo) => {
        const topic = topics.find((item) => item.slug === demo.topic);
        const haystack = [
          demo.title,
          demo.description,
          demo.id,
          ...(demo.tags || []),
          topic?.title || '',
          ...demo.statements,
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(term);
      })
      .slice(0, 24);
  }, [query]);

  useEffect(() => {
    setActive(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActive(0);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 20);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  useEffect(() => {
    document.getElementById(`search-item-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  function select(index: number) {
    const demo = results[index];
    if (!demo) return;
    onClose();
    navigate(`/topics/${demo.topic}#demo-${demo.id}`);
  }

  function onInputKeyDown(event: ReactKeyboardEvent<HTMLInputElement>) {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActive((current) => (results.length ? (current + 1) % results.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActive((current) => (results.length ? (current - 1 + results.length) % results.length : 0));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      select(active);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center px-4 pt-[10vh]">
      <button type="button" aria-label="关闭搜索" className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="搜索 SQL 示例"
        className="relative flex max-h-[70vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-[var(--border)] px-3 py-2.5">
          <Icon name="search" size={16} className="text-[var(--muted)]" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={onInputKeyDown}
            placeholder="搜索示例、函数、SQL 关键字…"
            aria-label="搜索示例"
            className="h-8 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--faint)]"
          />
          <kbd className="rounded border border-[var(--border)] px-1.5 py-0.5 font-mono text-[9px] text-[var(--faint)]">ESC</kbd>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {results.length === 0 ? (
            <p className="px-3 py-8 text-center text-xs text-[var(--muted)]">
              没有找到与 “{query}” 相关的示例，试试 SELECT、JOIN 或事务。
            </p>
          ) : (
            <ul role="listbox" aria-label="搜索结果">
              {results.map((demo, index) => {
                const topic = topics.find((item) => item.slug === demo.topic);
                const versionOk = !demo.minVersion || compareVersions(serverVersion, demo.minVersion);
                return (
                  <li key={demo.id}>
                    <button
                      id={`search-item-${index}`}
                      type="button"
                      role="option"
                      aria-selected={index === active}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => select(index)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-lg px-2.5 py-2 text-left',
                        index === active ? 'bg-[var(--accent-soft)]' : 'hover:bg-[var(--surface-2)]',
                      )}
                    >
                      <span className="mt-0.5 shrink-0 text-[var(--faint)]">
                        <Icon name={topic?.icon || 'terminal'} size={14} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[13px] font-medium">{demo.title}</span>
                          <span className="font-mono text-[9px] uppercase tracking-wider text-[var(--faint)]">
                            {topic?.title}
                          </span>
                          {demo.minVersion && !versionOk ? <Badge tone="warning">MySQL {demo.minVersion}+</Badge> : null}
                        </span>
                        <span className="mt-0.5 block truncate text-[11px] text-[var(--muted)]">{demo.description}</span>
                      </span>
                      <Icon name="arrowRight" size={12} className="mt-1 shrink-0 text-[var(--faint)]" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-2)]/60 px-3 py-1.5 font-mono text-[9px] text-[var(--faint)]">
          <span>↑↓ 选择 · Enter 打开</span>
          <span>{results.length} 条结果</span>
        </div>
      </div>
    </div>
  );
}
