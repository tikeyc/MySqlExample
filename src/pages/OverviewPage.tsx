import { Link } from 'react-router-dom';
import { demos, demosOfTopic, topics, TOTAL_STATEMENTS } from '../content/catalog';
import { useDatabase } from '../lib/db-context';
import { formatDateTime, formatRelative } from '../lib/format';
import { cn } from '../lib/cn';
import { Badge, Dot } from '../components/ui/Badge';
import { DataTable } from '../components/ui/DataTable';
import { Icon } from '../components/ui/Icon';

const LEVEL_TONE: Record<string, 'success' | 'accent' | 'cta' | 'neutral'> = {
  入门: 'success',
  基础: 'accent',
  进阶: 'cta',
  高级: 'neutral',
};

function PreviewCard() {
  const { demoResults, snapshot, connection, mode, info } = useDatabase();
  const captured = demoResults.results['select-columns'];
  const capturedSet = captured?.sets.find((set) => set.kind === 'rows');
  const table = snapshot.tables.find((item) => item.name === 'customers');
  const columns = capturedSet && capturedSet.kind === 'rows' ? capturedSet.columns : (table?.columns ?? []).slice(0, 4);
  const rows = capturedSet && capturedSet.kind === 'rows' ? capturedSet.rows.slice(0, 4) : (table?.rows ?? []).slice(0, 4);
  const live = connection === 'online' && mode === 'live';

  return (
    <div className="relative min-w-0">
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-[radial-gradient(ellipse_at_top_right,var(--cta-soft),transparent_65%)] blur-xl" />
      <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-[var(--shadow-soft)]">
        <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface-2)]/70 px-3 py-2">
          <span className="flex gap-1">
            <span className="h-2 w-2 rounded-full bg-[var(--cta)]/70" />
            <span className="h-2 w-2 rounded-full bg-[var(--accent)]/50" />
            <span className="h-2 w-2 rounded-full bg-[var(--faint)]/50" />
          </span>
          <span className="ml-1 font-mono text-[10px] text-[var(--muted)]">mysql_example · customers</span>
          <span className="ml-auto flex items-center gap-1.5 font-mono text-[9px] text-[var(--faint)]">
            <Dot tone={live ? 'success' : 'warning'} pulse={live} />
            {live ? `${info?.version?.split('-')[0] ?? 'live'} · 实时` : `快照 · ${formatRelative(demoResults.generatedAt)}`}
          </span>
        </div>
        <div className="border-b border-[var(--border)] bg-[var(--code-bg)] px-3 py-2.5 font-mono text-[11px] leading-5">
          <span className="text-[var(--accent)]">SELECT</span> name, city, points{' '}
          <span className="text-[var(--faint)]">FROM</span> customers{' '}
          <span className="text-[var(--faint)]">ORDER BY</span> points <span className="text-[var(--cta)]">DESC</span> LIMIT 4;
        </div>
        <div className="p-2">
          {columns.length > 0 ? (
            <DataTable
              columns={columns}
              rows={rows}
              maxHeight="16rem"
              compact
              showIndex={false}
              caption="客户积分预览"
            />
          ) : (
            <div className="px-4 py-10 text-center text-xs text-[var(--muted)]">
              暂无快照数据，连接 MySQL 后点击「同步到项目」。
            </div>
          )}
        </div>
        <div className="flex items-center justify-between border-t border-[var(--border)] px-3 py-1.5 text-[9px] text-[var(--faint)]">
          <span>4 rows · {columns.length} columns</span>
          <span className="font-mono">snapshot {demoResults.generatedAt ? formatDateTime(demoResults.generatedAt) : '—'}</span>
        </div>
      </div>
    </div>
  );
}

export function OverviewPage() {
  const { snapshot, demoResults, connection, info, mode, setMode, refreshStatus, syncToProject, busy, initializeDatabase } =
    useDatabase();

  const capturedCount = Object.values(demoResults.results).filter((item) => item.ok || item.error).length;
  const totalRows = snapshot.tables.reduce((sum, table) => sum + table.rowCount, 0);
  const ordersTable = snapshot.tables.find((table) => table.name === 'orders');
  const live = connection === 'online' && mode === 'live';

  const stats = [
    { value: demos.length, label: '可执行 SQL 示例', hint: `${TOTAL_STATEMENTS} 条语句` },
    { value: Object.keys(demoResults.results).length, label: '快照执行结果', hint: `同步于 ${formatRelative(demoResults.generatedAt)}` },
    { value: snapshot.tables.length, label: '数据表', hint: `${totalRows} 行示例数据` },
    { value: ordersTable?.rowCount ?? '—', label: '订单记录', hint: '8 张表互相关联' },
  ];

  return (
    <div className="space-y-14">
      <section className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-5 py-8 sm:px-8 sm:py-10">
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]" />
        <div className="relative grid items-center gap-10 xl:grid-cols-[1.05fr_1fr]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={live ? 'success' : 'warning'}>
                <Dot tone={live ? 'success' : 'warning'} pulse={live} />
                {live ? `已连接 MySQL ${info?.version?.split('-')[0]}` : '快照模式 · 可离线阅读'}
              </Badge>
              <Badge tone="outline">{topics.length} 个主题</Badge>
              <Badge tone="outline">MySQL 5.7 实测</Badge>
            </div>

            <h1 className="mt-5 text-[2.1rem] font-semibold leading-[1.14] tracking-tight sm:text-[2.7rem] xl:text-[3.1rem]">
              把每一条 SQL，
              <br />
              <span className="font-serif italic text-[var(--accent)]">跑给结果看。</span>
            </h1>

            <p className="mt-4 max-w-xl text-[14px] leading-7 text-[var(--muted)]">
              从 SELECT 到事务、从 JOIN 到执行计划，{demos.length} 个真实示例连接本机 MySQL 执行，
              代码下方直接展开结果表。项目内置一份数据快照，断网也能浏览每一条语句的执行效果。
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/topics/basics"
                className="inline-flex items-center gap-2 rounded-lg bg-[var(--cta)] px-4 py-2.5 text-sm font-semibold text-[#241503] transition-colors hover:bg-[var(--cta-strong)]"
              >
                从基础查询开始
                <Icon name="arrowRight" size={15} />
              </Link>
              <Link
                to="/schema"
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-strong)] px-4 py-2.5 text-sm font-medium text-[var(--muted)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--fg)]"
              >
                <Icon name="table" size={15} />
                查看数据模型
              </Link>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-[var(--faint)]">
              <span className="flex items-center gap-1.5">
                <Icon name="plug" size={12} />
                {connection === 'online' ? `${info?.database} · ${info?.tableCount} 张表` : '本地 API 未连接'}
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="clock" size={12} />
                快照 {demoResults.generatedAt ? formatRelative(demoResults.generatedAt) : '尚未生成'}
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="shield" size={12} />
                仅绑定 127.0.0.1
              </span>
            </div>
          </div>

          <PreviewCard />
        </div>
      </section>

      {connection === 'online' && !info?.initialized ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--cta)]/35 bg-[var(--cta-soft)] px-4 py-3 text-xs">
          <Icon name="alert" size={15} className="text-[var(--warning)]" />
          <span className="min-w-0 flex-1 text-[var(--fg)]">
            检测到 MySQL，但 <code className="font-mono">mysql_example</code> 还没有表。先初始化示例数据。
          </span>
          <button
            type="button"
            onClick={() => void initializeDatabase()}
            disabled={busy !== 'idle'}
            className="rounded-lg bg-[var(--cta)] px-3 py-1.5 text-[11px] font-semibold text-[#241503] disabled:opacity-60"
          >
            初始化示例库
          </button>
        </div>
      ) : connection !== 'online' ? (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-xs">
          <Icon name="info" size={15} className="text-[var(--accent)]" />
          <span className="min-w-0 flex-1 text-[var(--muted)]">
            当前处于快照模式，示例按钮会回放上次同步的真实结果。运行{' '}
            <code className="rounded bg-[var(--surface-2)] px-1 font-mono text-[var(--fg)]">npm run dev</code>{' '}
            启动本地 API 后即可实时执行。
          </span>
          <button
            type="button"
            onClick={() => void refreshStatus()}
            className="flex items-center gap-1 rounded-lg border border-[var(--border)] px-3 py-1.5 text-[11px] text-[var(--muted)] hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
          >
            <Icon name="refresh" size={12} />
            重试连接
          </button>
        </div>
      ) : null}

      <section aria-labelledby="stats-heading">
        <h2 id="stats-heading" className="sr-only">
          数据概览
        </h2>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-4"
            >
              <div className="font-mono text-[1.9rem] font-semibold leading-none tracking-tight text-[var(--fg)]">
                {stat.value}
              </div>
              <div className="mt-2 text-[11px] font-medium text-[var(--muted)]">{stat.label}</div>
              <div className="mt-0.5 text-[10px] text-[var(--faint)]">{stat.hint}</div>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="flow-heading" className="scroll-mt-20">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">How it works</p>
            <h2 id="flow-heading" className="mt-1.5 text-xl font-semibold tracking-tight">
              两种数据源，一个页面切换
            </h2>
          </div>
          <span className="text-[11px] text-[var(--faint)]">实时执行只是可选增强，快照保证随时可看</span>
        </div>

        <div className="mt-5 grid gap-3 lg:grid-cols-3">
          <div className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent)]">
                <Icon name="plug" size={16} />
              </span>
              <div>
                <h3 className="text-sm font-semibold">连接本机 MySQL</h3>
                <p className="font-mono text-[9px] uppercase tracking-wider text-[var(--faint)]">Live · 127.0.0.1:3306</p>
              </div>
              <Badge tone={live ? 'success' : 'neutral'} className="ml-auto">
                {live ? '已连接' : connection === 'online' ? '可切换' : '离线'}
              </Badge>
            </div>
            <p className="mt-3 flex-1 text-xs leading-6 text-[var(--muted)]">
              Express + mysql2 读取 demo 定义并逐条执行，返回真实的列元数据、影响行数与错误码。
            </p>
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={() => setMode('live')}
                disabled={connection !== 'online'}
                className="flex-1 rounded-lg bg-[var(--cta)] py-1.5 text-[11px] font-semibold text-[#241503] disabled:cursor-not-allowed disabled:opacity-40"
              >
                切换到实时
              </button>
              <button
                type="button"
                onClick={() => void refreshStatus()}
                className="rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-[11px] text-[var(--muted)] hover:text-[var(--fg)]"
              >
                <Icon name="refresh" size={12} />
              </button>
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--surface-2)] text-[var(--muted)]">
                <Icon name="clock" size={16} />
              </span>
              <div>
                <h3 className="text-sm font-semibold">回放项目快照</h3>
                <p className="font-mono text-[9px] uppercase tracking-wider text-[var(--faint)]">Snapshot · 离线可用</p>
              </div>
              <Badge tone={mode === 'snapshot' ? 'warning' : 'neutral'} className="ml-auto">
                {mode === 'snapshot' ? '使用中' : '可切换'}
              </Badge>
            </div>
            <p className="mt-3 flex-1 text-xs leading-6 text-[var(--muted)]">
              {capturedCount} 条示例结果保存在 <code className="font-mono text-[var(--fg)]">src/data/demo-results.json</code>，
              页面离线也能看到真实执行结果。
            </p>
            <button
              type="button"
              onClick={() => setMode('snapshot')}
              className="mt-3 rounded-lg border border-[var(--border-strong)] py-1.5 text-[11px] font-medium text-[var(--muted)] hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
            >
              切换到快照回放
            </button>
          </div>

          <div className="flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4">
            <div className="flex items-center gap-2">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-[var(--cta-soft)] text-[var(--warning)]">
                <Icon name="sync" size={16} />
              </span>
              <div>
                <h3 className="text-sm font-semibold">同步到项目</h3>
                <p className="font-mono text-[9px] uppercase tracking-wider text-[var(--faint)]">DB → JSON</p>
              </div>
              <Badge tone="outline" className="ml-auto">
                {formatRelative(demoResults.generatedAt)}
              </Badge>
            </div>
            <p className="mt-3 flex-1 text-xs leading-6 text-[var(--muted)]">
              点击同步会导出全部表数据，并在事务回滚保护下重新捕获所有示例结果，写入项目内 JSON。
            </p>
            <button
              type="button"
              onClick={() => void syncToProject()}
              disabled={connection !== 'online' || busy !== 'idle'}
              className="mt-3 flex items-center justify-center gap-1.5 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] py-1.5 text-[11px] font-semibold text-[var(--accent)] hover:border-[var(--accent)]/70 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name="sync" size={12} className={busy === 'syncing' ? 'animate-spin' : ''} />
              {busy === 'syncing' ? '同步中…' : '立即同步'}
            </button>
          </div>
        </div>
      </section>

      <section aria-labelledby="topics-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Curriculum</p>
            <h2 id="topics-heading" className="mt-1.5 text-xl font-semibold tracking-tight">
              按主题练习
            </h2>
          </div>
          <span className="text-[11px] text-[var(--faint)]">{demos.length} 条示例 · {TOTAL_STATEMENTS} 条语句</span>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {topics.map((topic) => {
            const topicDemos = demosOfTopic(topic.slug);
            return (
              <Link
                key={topic.slug}
                to={`/topics/${topic.slug}`}
                className="group flex flex-col rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 transition-all hover:-translate-y-0.5 hover:border-[var(--accent)]/45 hover:shadow-[var(--shadow-soft)]"
              >
                <div className="flex items-start gap-2.5">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface-2)] text-[var(--accent)]">
                    <Icon name={topic.icon} size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="flex items-center gap-2 text-sm font-semibold">
                      {topic.title}
                      <span className="font-mono text-[9px] font-normal uppercase tracking-wider text-[var(--faint)]">
                        {topic.titleEn}
                      </span>
                    </h3>
                    <p className="mt-1 line-clamp-2 text-[11.5px] leading-5 text-[var(--muted)]">{topic.description}</p>
                  </div>
                  <Icon
                    name="arrowUpRight"
                    size={14}
                    className="shrink-0 text-[var(--faint)] transition-colors group-hover:text-[var(--accent)]"
                  />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <Badge tone={LEVEL_TONE[topic.level] ?? 'neutral'}>{topic.level}</Badge>
                  <span className="font-mono text-[10px] text-[var(--faint)]">{topicDemos.length} 条示例</span>
                  <span className="ml-auto truncate font-mono text-[9px] text-[var(--faint)]">
                    {topicDemos.slice(0, 2).map((demo) => demo.title).join(' · ')}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="schema-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">Database</p>
            <h2 id="schema-heading" className="mt-1.5 text-xl font-semibold tracking-tight">
              示例库速览
            </h2>
          </div>
          <Link to="/data" className="flex items-center gap-1 text-[11px] text-[var(--muted)] hover:text-[var(--accent)]">
            打开数据浏览
            <Icon name="arrowRight" size={12} />
          </Link>
        </div>

        <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {snapshot.tables.map((table) => {
            const relations = snapshot.relations.filter((relation) => relation.table === table.name);
            return (
              <Link
                key={table.name}
                to={`/data/${table.name}`}
                className="group rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 transition-colors hover:border-[var(--accent)]/45"
              >
                <div className="flex items-center gap-2">
                  <Icon name="table" size={13} className="text-[var(--accent)]" />
                  <span className="truncate font-mono text-[11px] font-semibold">{table.name}</span>
                  <span className="ml-auto font-mono text-[9px] text-[var(--faint)]">{table.rowCount} 行</span>
                </div>
                <p className="mt-1.5 truncate text-[10px] text-[var(--muted)]">{table.comment || '—'}</p>
                <div className="mt-2 flex flex-wrap gap-1">
                  {relations.length > 0 ? (
                    relations.slice(0, 2).map((relation) => (
                      <span
                        key={`${relation.table}.${relation.column}`}
                        className={cn(
                          'rounded border border-[var(--border)] px-1 font-mono text-[8.5px] text-[var(--faint)]',
                        )}
                      >
                        {relation.column} → {relation.refTable}
                      </span>
                    ))
                  ) : (
                    <span className="font-mono text-[8.5px] text-[var(--faint)]">{table.columns.length} 个字段</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
