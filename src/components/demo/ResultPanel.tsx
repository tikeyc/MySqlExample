import type { DemoResult, ResultSet } from '../../content/types';
import { formatDateTime, formatMs } from '../../lib/format';
import { cn } from '../../lib/cn';
import { Badge, Dot } from '../ui/Badge';
import { DataTable } from '../ui/DataTable';
import { Icon } from '../ui/Icon';

function totalRows(sets: ResultSet[]): number {
  return sets.reduce((sum, set) => (set.kind === 'rows' ? sum + set.rowCount : sum), 0);
}

function statementSummary(statement: string): string {
  const line = statement
    .split('\n')
    .map((part) => part.trim())
    .find((part) => part && !part.startsWith('--'));
  return line || statement.slice(0, 80);
}

function SetHeader({ index, set }: { index: number; set: ResultSet }) {
  const label = set.kind === 'rows' ? `结果集 ${index + 1}` : set.kind === 'affected' ? '写入结果' : '执行信息';
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--accent)]">{label}</span>
      {set.kind === 'rows' ? <Badge tone="neutral">{set.rowCount} 行</Badge> : null}
      {set.kind === 'affected' ? <Badge tone="success">{set.affectedRows} 行受影响</Badge> : null}
      <code
        title={set.statement}
        className="min-w-0 max-w-full flex-1 truncate rounded bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] text-[var(--muted)]"
      >
        {statementSummary(set.statement)}
      </code>
    </div>
  );
}

function SetView({ set, index }: { set: ResultSet; index: number }) {
  if (set.kind === 'rows') {
    return (
      <div className="space-y-2">
        <SetHeader index={index} set={set} />
        <DataTable columns={set.columns} rows={set.rows} caption={`结果集 ${index + 1}`} />
      </div>
    );
  }

  if (set.kind === 'affected') {
    return (
      <div className="space-y-2">
        <SetHeader index={index} set={set} />
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)]/70 px-3 py-2.5 text-xs">
          <span className="text-[var(--muted)]">
            影响行数 <strong className="ml-1 font-mono text-sm font-semibold text-[var(--fg)]">{set.affectedRows}</strong>
          </span>
          <span className="text-[var(--muted)]">
            变更行数 <strong className="ml-1 font-mono text-sm font-semibold text-[var(--fg)]">{set.changedRows}</strong>
          </span>
          {set.insertId > 0 && (
            <span className="text-[var(--muted)]">
              自增 ID <strong className="ml-1 font-mono text-sm font-semibold text-[var(--fg)]">{set.insertId}</strong>
            </span>
          )}
          {set.info ? <span className="font-mono text-[10px] text-[var(--faint)]">{set.info}</span> : null}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <SetHeader index={index} set={set} />
      <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)]/70 px-3 py-2.5 text-xs text-[var(--muted)]">
        <Icon name="info" size={14} />
        {set.message}
      </div>
    </div>
  );
}

export function ResultPanel({
  state,
  result,
  mode,
  snapshotAt,
}: {
  state: 'idle' | 'running';
  result: DemoResult | null;
  mode: 'live' | 'snapshot';
  snapshotAt?: string;
}) {
  if (state === 'running') {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4" role="status" aria-live="polite">
        <div className="mb-3 flex items-center gap-2 text-xs text-[var(--muted)]">
          <Icon name="refresh" size={14} className="animate-spin" />
          {mode === 'live' ? '正在连接 MySQL 执行…' : '正在读取项目快照…'}
        </div>
        <div className="space-y-1.5">
          <div className="loading-bar h-6 rounded" />
          <div className="loading-bar h-6 rounded opacity-70" />
          <div className="loading-bar h-6 rounded opacity-40" />
        </div>
      </div>
    );
  }

  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface)]/50 px-4 py-8 text-center">
        <span className="grid h-9 w-9 place-items-center rounded-full border border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]">
          <Icon name="play" size={15} />
        </span>
        <p className="text-sm font-medium text-[var(--muted)]">点击「执行 SQL」查看结果</p>
        <p className="max-w-md text-xs text-[var(--faint)]">
          {mode === 'live'
            ? '语句会发送到本机 MySQL 实时执行，返回的结果集会显示在这里。'
            : '快照模式会回放上次同步时捕获的真实执行结果，不会改动数据库。'}
        </p>
      </div>
    );
  }

  const sets = result.sets || [];
  const rowsCount = totalRows(sets);
  const isSnapshot = mode === 'snapshot';

  return (
    <div className="animate-fade-up space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
        {result.ok ? (
          <span className="flex items-center gap-1.5 font-medium text-[var(--success)]">
            <Dot tone="success" />
            执行成功
          </span>
        ) : (
          <span className="flex items-center gap-1.5 font-medium text-[var(--danger)]">
            <Dot tone="danger" />
            执行失败
          </span>
        )}
        <span className="text-[var(--faint)]">用时 {formatMs(result.durationMs)}</span>
        <span className="text-[var(--faint)]">{sets.length} 个结果</span>
        {rowsCount > 0 && <span className="text-[var(--faint)]">共 {rowsCount} 行</span>}
        <span className="ml-auto flex items-center gap-2">
          {isSnapshot ? (
            <Badge tone="warning" title="快照结果由同步按钮写入项目">
              快照回放 · {formatDateTime(result.executedAt || snapshotAt)}
            </Badge>
          ) : (
            <Badge tone="accent">实时执行</Badge>
          )}
        </span>
      </div>

      {result.error && (
        <div className={cn('rounded-xl border p-4', 'border-[var(--danger)]/35 bg-[var(--danger-soft)]')}>
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 text-[var(--danger)]">
              <Icon name="alert" size={16} />
            </span>
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--danger)]">
                  {result.error.code === 'SNAPSHOT_MISSING'
                    ? '快照中没有这条结果'
                    : result.error.code === 'VERSION_REQUIRED'
                      ? '当前 MySQL 版本不支持'
                      : result.error.code === 'DB_OFFLINE'
                        ? '数据库未连接'
                        : 'MySQL 返回错误'}
                </span>
                {result.error.errno ? <Badge tone="danger">errno {result.error.errno}</Badge> : null}
                {result.error.sqlState ? <Badge tone="outline">{result.error.sqlState}</Badge> : null}
                {result.error.code ? <Badge tone="outline">{result.error.code}</Badge> : null}
              </div>
              <p className="break-words font-mono text-[12px] leading-6 text-[var(--fg)]">{result.error.message}</p>
              {result.error.code === 'SNAPSHOT_MISSING' ? (
                <p className="text-xs text-[var(--muted)]">
                  切换到实时模式执行一次，或点击右上角「同步到项目」把最新的执行结果写入快照。
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {sets.length > 0 ? (
        <div className="space-y-4">
          {sets.map((set, index) => (
            <SetView key={index} set={set} index={index} />
          ))}
        </div>
      ) : !result.error ? (
        <p className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--muted)]">
          语句执行完成，但没有返回结果集或影响行数。
        </p>
      ) : null}
    </div>
  );
}
