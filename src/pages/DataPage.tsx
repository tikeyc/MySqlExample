import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDatabase } from '../lib/db-context';
import { formatDateTime } from '../lib/format';
import { cn } from '../lib/cn';
import { Badge } from '../components/ui/Badge';
import { DataTable } from '../components/ui/DataTable';
import { Icon } from '../components/ui/Icon';

const NUMERIC_TYPE = /^(TINY|SHORT|LONG|LONGLONG|INT24|INT|DECIMAL|NEWDECIMAL|FLOAT|DOUBLE|YEAR)/i;

export function DataPage() {
  const { table: tableName } = useParams();
  const navigate = useNavigate();
  const { snapshot, mode, connection, liveSnapshot, refreshLiveSnapshot } = useDatabase();
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('');

  const useLive = mode === 'live' && connection === 'online';
  const data = useLive && liveSnapshot ? liveSnapshot : snapshot;
  const isLiveData = useLive && Boolean(liveSnapshot);
  const selected = data.tables.find((table) => table.name === tableName) || null;

  useEffect(() => {
    setFilter('');
  }, [tableName]);

  useEffect(() => {
    if (!useLive || liveSnapshot) return;
    let alive = true;
    setLoading(true);
    void refreshLiveSnapshot().finally(() => {
      if (alive) setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, [useLive, liveSnapshot, refreshLiveSnapshot]);

  const columns = useMemo(
    () =>
      (selected?.columns ?? []).map((column) => ({
        name: column.name,
        type: column.type,
        numeric: NUMERIC_TYPE.test(column.type),
      })),
    [selected],
  );

  const rows = useMemo(() => {
    if (!selected) return [];
    if (!filter.trim()) return selected.rows;
    const term = filter.trim().toLowerCase();
    return selected.rows.filter((row) => row.some((cell) => String(cell ?? '').toLowerCase().includes(term)));
  }, [selected, filter]);

  async function reload() {
    setLoading(true);
    await refreshLiveSnapshot();
    setLoading(false);
  }

  return (
    <div>
      <header className="border-b border-[var(--border)] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.9rem]">数据浏览</h1>
          <Badge tone={isLiveData ? 'success' : 'warning'}>{isLiveData ? '实时读取' : '项目快照'}</Badge>
          <span className="font-mono text-[10px] text-[var(--faint)]">
            {data.tables.length} 张表 · {data.tables.reduce((sum, item) => sum + item.rowCount, 0)} 行
          </span>
        </div>
        <p className="mt-2 max-w-3xl text-[13px] leading-6 text-[var(--muted)]">
          查看演示库的真实数据。快照模式读取同步时导出的 JSON，实时模式会查询最新的数据库内容。
        </p>
      </header>

      <div className="mt-5 flex flex-col gap-4 lg:flex-row">
        <nav
          aria-label="数据表"
          className="shrink-0 lg:w-52 lg:border-r lg:border-[var(--border)] lg:pr-3"
        >
          <div className="flex gap-1.5 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {data.tables.map((table) => (
              <Link
                key={table.name}
                to={`/data/${table.name}`}
                className={cn(
                  'flex shrink-0 items-center gap-2 rounded-lg border px-2.5 py-2 text-left transition-colors',
                  table.name === tableName
                    ? 'border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--accent)]'
                    : 'border-transparent text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]',
                )}
              >
                <Icon name="table" size={13} />
                <span className="min-w-0 flex-1 truncate font-mono text-[11px]">{table.name}</span>
                <span className="font-mono text-[9px] text-[var(--faint)]">{table.rowCount}</span>
              </Link>
            ))}
          </div>
          <Link
            to="/schema"
            className="mt-2 hidden items-center gap-1 px-2 text-[10px] text-[var(--faint)] hover:text-[var(--accent)] lg:flex"
          >
            <Icon name="key" size={10} />
            查看字段与外键
          </Link>
        </nav>

        <div className="min-w-0 flex-1">
          {!selected ? (
            <div>
              <h2 className="text-sm font-semibold">选择一张表开始浏览</h2>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {data.tables.map((table) => (
                  <button
                    key={table.name}
                    type="button"
                    onClick={() => navigate(`/data/${table.name}`)}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 text-left transition-colors hover:border-[var(--accent)]/45"
                  >
                    <div className="flex items-center gap-2">
                      <Icon name="table" size={13} className="text-[var(--accent)]" />
                      <span className="font-mono text-[11px] font-semibold">{table.name}</span>
                      <span className="ml-auto font-mono text-[9px] text-[var(--faint)]">{table.rowCount} 行</span>
                    </div>
                    <p className="mt-1 truncate text-[10px] text-[var(--muted)]">{table.comment || '—'}</p>
                    <p className="mt-1.5 font-mono text-[9px] text-[var(--faint)]">
                      {table.columns.slice(0, 4).map((column) => column.name).join(' · ')}
                      {table.columns.length > 4 ? ' …' : ''}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-sm font-semibold">{selected.name}</span>
                <span className="text-[10px] text-[var(--muted)]">{selected.comment}</span>
                <Badge tone="neutral">{selected.rowCount} 行</Badge>
                <Badge tone="outline">{selected.columns.length} 列</Badge>
                <span className="ml-auto flex items-center gap-2">
                  {useLive ? (
                    <button
                      type="button"
                      onClick={() => void reload()}
                      className="flex items-center gap-1 rounded border border-[var(--border)] px-1.5 py-0.5 text-[10px] text-[var(--muted)] hover:text-[var(--accent)]"
                    >
                      <Icon name="refresh" size={10} className={loading ? 'animate-spin' : ''} />
                      刷新
                    </button>
                  ) : null}
                  <Link
                    to="/schema"
                    className="flex items-center gap-1 text-[10px] text-[var(--muted)] hover:text-[var(--accent)]"
                  >
                    字段结构 <Icon name="arrowUpRight" size={10} />
                  </Link>
                </span>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <label className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] text-[var(--muted)] focus-within:border-[var(--accent)]/50 sm:max-w-xs">
                  <Icon name="search" size={12} />
                  <input
                    value={filter}
                    onChange={(event) => setFilter(event.target.value)}
                    placeholder="过滤当前表的行…"
                    className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-[var(--faint)]"
                  />
                  {filter ? (
                    <button type="button" onClick={() => setFilter('')} aria-label="清空过滤" className="text-[var(--faint)] hover:text-[var(--fg)]">
                      ×
                    </button>
                  ) : null}
                </label>
                <span className="font-mono text-[9px] text-[var(--faint)]">
                  {filter ? `${rows.length} / ${selected.rowCount} 行` : `显示全部 ${selected.rowCount} 行`}
                  {isLiveData ? ' · live' : ` · ${formatDateTime(data.generatedAt)}`}
                </span>
              </div>

              <div className="mt-3">
                <DataTable
                  columns={columns}
                  rows={rows}
                  maxHeight="62vh"
                  caption={`${selected.name} 表数据`}
                  emptyLabel={filter ? '没有匹配的行' : '表中没有数据'}
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs">
        <Icon name="info" size={15} className="text-[var(--accent)]" />
        <span className="min-w-0 flex-1 text-[var(--muted)]">
          这里的行来自数据库本体。想练习修改数据？去「数据修改」主题执行 INSERT / UPDATE / DELETE，
          再回来看变化；重置示例库会恢复初始数据。
        </span>
        <Link to="/topics/dml" className="flex items-center gap-1 text-[var(--accent)]">
          数据修改示例 <Icon name="arrowRight" size={11} />
        </Link>
      </div>
    </div>
  );
}
