import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDatabase } from '../lib/db-context';
import { formatDateTime } from '../lib/format';
import { Badge } from '../components/ui/Badge';
import { Icon } from '../components/ui/Icon';

export function SchemaPage() {
  const { snapshot, mode, connection, liveSnapshot, refreshLiveSnapshot } = useDatabase();
  const [loading, setLoading] = useState(false);
  const useLive = mode === 'live' && connection === 'online';
  const data = useLive && liveSnapshot ? liveSnapshot : snapshot;
  const isLiveData = useLive && Boolean(liveSnapshot);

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

  async function reload() {
    setLoading(true);
    await refreshLiveSnapshot();
    setLoading(false);
  }

  return (
    <div>
      <header className="border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.9rem]">数据模型</h1>
          <Badge tone={isLiveData ? 'success' : 'warning'}>{isLiveData ? '实时读取' : '项目快照'}</Badge>
          <span className="font-mono text-[10px] text-[var(--faint)]">
            MySQL {data.serverVersion.split('-')[0]} · {data.tables.length} 张表 · {data.relations.length} 条外键
          </span>
        </div>
        <p className="mt-2 max-w-3xl text-[13px] leading-6 text-[var(--muted)]">
          一套小型电商库：客户、分类、商品、订单、明细，加上员工自关联与用于 DML 练习的便签表。
          每条外键关系都会在示例里被实际使用。
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-[10px] text-[var(--faint)]">
          <span className="font-mono">
            数据时间：{formatDateTime(data.generatedAt)} · {data.database}
          </span>
          {useLive ? (
            <button
              type="button"
              onClick={() => void reload()}
              className="flex items-center gap-1 rounded border border-[var(--border)] px-1.5 py-0.5 hover:text-[var(--accent)]"
            >
              <Icon name="refresh" size={10} className={loading ? 'animate-spin' : ''} />
              刷新
            </button>
          ) : (
            <span>连接 MySQL 后可实时读取最新结构</span>
          )}
          <Link to="/topics/ddl#demo-create-table" className="ml-auto flex items-center gap-1 text-[var(--accent)]">
            查看建表示例 <Icon name="arrowUpRight" size={10} />
          </Link>
        </div>
      </header>

      <section className="mt-6" aria-label="外键关系">
        <div className="flex flex-wrap gap-1.5">
          {data.relations.map((relation) => (
            <span
              key={relation.constraint}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 font-mono text-[9.5px] text-[var(--muted)]"
            >
              <span className="text-[var(--fg)]">{relation.table}.{relation.column}</span>
              <Icon name="arrowRight" size={9} className="text-[var(--faint)]" />
              <span className="text-[var(--accent)]">{relation.refTable}.{relation.refColumn}</span>
            </span>
          ))}
        </div>
      </section>

      <div className="mt-5 grid gap-3 lg:grid-cols-2">
        {data.tables.map((table) => {
          const foreignKeys = new Map(
            data.relations
              .filter((relation) => relation.table === table.name)
              .map((relation) => [relation.column, relation]),
          );
          return (
            <section
              key={table.name}
              className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
            >
              <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border)] bg-[var(--surface-2)]/60 px-3 py-2.5">
                <Icon name="table" size={13} className="text-[var(--accent)]" />
                <h2 className="font-mono text-xs font-semibold">{table.name}</h2>
                <span className="truncate text-[10px] text-[var(--muted)]">{table.comment}</span>
                <span className="ml-auto flex items-center gap-2">
                  <span className="font-mono text-[9px] text-[var(--faint)]">{table.rowCount} 行</span>
                  <Link
                    to={`/data/${table.name}`}
                    className="flex items-center gap-0.5 rounded border border-[var(--border)] px-1.5 py-0.5 text-[9px] text-[var(--muted)] hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
                  >
                    浏览
                    <Icon name="arrowRight" size={9} />
                  </Link>
                </span>
              </div>

              <div className="divide-y divide-[var(--border)]/60">
                {table.columns.map((column) => {
                  const foreignKey = foreignKeys.get(column.name);
                  return (
                    <div key={column.name} className="flex items-center gap-2 px-3 py-1.5">
                      <span className="flex w-8 shrink-0 justify-center">
                        {column.key === 'PRI' ? (
                          <span title="主键">
                            <Icon name="key" size={11} className="text-[var(--warning)]" />
                          </span>
                        ) : foreignKey ? (
                          <span title={`外键 → ${foreignKey.refTable}.${foreignKey.refColumn}`}>
                            <Icon name="link" size={11} className="text-[var(--accent)]" />
                          </span>
                        ) : (
                          <span className="h-1 w-1 rounded-full bg-[var(--border-strong)]" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-[var(--fg)]">
                        {column.name}
                        {column.comment ? <span className="ml-1.5 font-sans text-[9px] text-[var(--faint)]">{column.comment}</span> : null}
                      </span>
                      <span className="shrink-0 font-mono text-[9.5px] uppercase text-[var(--faint)]">{column.type}</span>
                      <span className="w-16 shrink-0 text-right font-mono text-[8.5px] text-[var(--faint)]">
                        {column.nullable ? 'NULL' : 'NOT NULL'}
                        {column.extra?.includes('auto_increment') ? ' · AI' : ''}
                      </span>
                    </div>
                  );
                })}
              </div>

              {foreignKeys.size > 0 ? (
                <div className="flex flex-wrap gap-1 border-t border-[var(--border)] bg-[var(--surface-2)]/40 px-3 py-1.5">
                  {[...foreignKeys.values()].map((relation) => (
                    <span key={relation.constraint} className="font-mono text-[8.5px] text-[var(--faint)]">
                      {relation.constraint}
                    </span>
                  ))}
                </div>
              ) : null}
            </section>
          );
        })}
      </div>

      {data.views.length > 0 ? (
        <section className="mt-6">
          <h2 className="text-sm font-semibold">视图</h2>
          <div className="mt-2 space-y-2">
            {data.views.map((view) => (
              <div key={view.name} className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                <div className="flex items-center gap-2">
                  <Icon name="eye" size={13} className="text-[var(--accent)]" />
                  <span className="font-mono text-[11px] font-semibold">{view.name}</span>
                  <Link to="/topics/views" className="ml-auto text-[10px] text-[var(--muted)] hover:text-[var(--accent)]">
                    视图示例
                  </Link>
                </div>
                <pre className="mt-2 overflow-x-auto rounded bg-[var(--code-bg)] p-2 font-mono text-[10px] leading-5 text-[var(--muted)]">
                  {view.definition}
                </pre>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 text-xs">
        <Icon name="info" size={15} className="text-[var(--accent)]" />
        <span className="min-w-0 flex-1 text-[var(--muted)]">
          结构页在实时模式下直接读取 <code className="font-mono text-[var(--fg)]">information_schema</code>；
          快照模式下使用项目内的 <code className="font-mono text-[var(--fg)]">snapshot.json</code>。
        </span>
        <Link to="/data" className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[var(--muted)] hover:border-[var(--accent)]/50 hover:text-[var(--accent)]">
          浏览数据 <Icon name="arrowRight" size={11} />
        </Link>
      </div>
    </div>
  );
}
