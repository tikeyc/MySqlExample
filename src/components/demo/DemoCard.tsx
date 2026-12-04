import { useEffect, useState } from 'react';
import type { Demo, DemoResult } from '../../content/types';
import { displaySql } from '../../content/catalog';
import { syntaxNotes } from '../../content/syntax';
import { useDatabase } from '../../lib/db-context';
import { compareVersions, formatRelative } from '../../lib/format';
import { cn } from '../../lib/cn';
import { Badge } from '../ui/Badge';
import { Icon } from '../ui/Icon';
import { ResultPanel } from './ResultPanel';
import { SqlBlock } from './SqlBlock';

export function DemoCard({ demo, index }: { demo: Demo; index: number }) {
  const { mode, connection, runDemo, serverVersion, demoResults } = useDatabase();
  const [phase, setPhase] = useState<'idle' | 'running'>('idle');
  const [result, setResult] = useState<DemoResult | null>(null);

  useEffect(() => {
    setPhase('idle');
    setResult(null);
  }, [mode]);

  const captured = demoResults.results[demo.id];
  const versionOk = !demo.minVersion || compareVersions(serverVersion, demo.minVersion);
  const liveReady = mode === 'live' && connection === 'online';
  const snapshotReady = mode === 'snapshot' && Boolean(captured);
  const canRun = versionOk && (liveReady || snapshotReady);
  const sql = displaySql(demo);
  const notes = syntaxNotes(demo);

  let hint: string;
  if (!versionOk) {
    hint = `需要 MySQL ${demo.minVersion}+，当前 ${serverVersion || '未知版本'}`;
  } else if (mode === 'live' && connection !== 'online') {
    hint = '本地 API 未连接，请先运行 npm run dev';
  } else if (mode === 'snapshot' && !captured) {
    hint = '快照中没有这条结果，连接 MySQL 实时执行后再同步';
  } else if (mode === 'snapshot' && captured) {
    hint = `回放 ${formatRelative(captured.executedAt)} 捕获的结果，不访问数据库`;
  } else {
    hint = demo.capture === 'rollback'
      ? `发送到 ${serverVersion || '本机 MySQL'} 实时执行`
      : '真实执行，会写入或修改数据库';
  }

  async function handleRun() {
    if (!canRun || phase === 'running') return;
    setPhase('running');
    const next = await runDemo(demo);
    setResult(next);
    setPhase('idle');
  }

  return (
    <article
      id={`demo-${demo.id}`}
      className="scroll-mt-24 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[var(--shadow-soft)] transition-colors hover:border-[var(--border-strong)] sm:p-5"
    >
      <div className="mb-3 flex flex-wrap items-start gap-x-3 gap-y-2">
        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--border)] bg-[var(--surface-2)] font-mono text-[10px] font-semibold text-[var(--muted)]">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-[15px] font-semibold tracking-tight">{demo.title}</h3>
            {demo.minVersion ? (
              <Badge tone="warning" title={`需要 MySQL ${demo.minVersion} 及以上`}>
                <Icon name="spark" size={10} />
                MySQL {demo.minVersion}+
              </Badge>
            ) : null}
            {demo.capture === 'none' ? <Badge tone="outline">仅实时</Badge> : null}
          </div>
          <p className="mt-1 text-[13px] leading-6 text-[var(--muted)]">{demo.description}</p>
        </div>
      </div>

      {demo.note ? (
        <div className="mb-3 flex items-start gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-2)]/60 px-3 py-2 text-[11.5px] leading-5 text-[var(--muted)]">
          <span className="mt-0.5 shrink-0 text-[var(--accent)]">
            <Icon name="info" size={13} />
          </span>
          {demo.note}
        </div>
      ) : null}

      {demo.tags && demo.tags.length > 0 ? (
        <div className="mb-3 flex flex-wrap gap-1.5">
          {demo.tags.map((tag) => (
            <span
              key={tag}
              className="rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--faint)]"
            >
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <SqlBlock code={sql} statements={demo.statements.length} />

      {notes.length > 0 ? (
        <div className="mt-3 rounded-xl border border-[var(--border)] bg-[var(--surface-2)]/40 px-3 py-2.5">
          <div className="mb-1.5 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--faint)]">
            <Icon name="info" size={11} className="text-[var(--accent)]" />
            语法作用
          </div>
          <ul className="grid gap-x-5 gap-y-1.5 sm:grid-cols-2">
            {notes.map((item) => (
              <li key={item.term} className="flex items-start gap-2">
                <code
                  title={item.term}
                  className="mt-px max-w-[8.5rem] shrink-0 truncate rounded border border-[var(--border)] bg-[var(--bg)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent)]"
                >
                  {item.term}
                </code>
                <span className="min-w-0 text-[11px] leading-5 text-[var(--muted)]">{item.effect}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleRun}
          disabled={!canRun || phase === 'running'}
          aria-busy={phase === 'running'}
          className={cn(
            'group inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition-all',
            canRun
              ? 'bg-[var(--cta)] text-[#241503] hover:bg-[var(--cta-strong)] hover:shadow-[0_6px_20px_-8px_var(--cta)]'
              : 'cursor-not-allowed border border-[var(--border)] bg-[var(--surface-2)] text-[var(--faint)]',
            phase === 'running' && 'opacity-80',
          )}
        >
          <Icon
            name={phase === 'running' ? 'refresh' : 'play'}
            size={13}
            className={phase === 'running' ? 'animate-spin' : 'transition-transform group-hover:translate-x-0.5'}
          />
          {phase === 'running'
            ? mode === 'live'
              ? '执行中…'
              : '读取快照…'
            : mode === 'live'
              ? '执行 SQL'
              : captured
                ? '回放快照结果'
                : '执行 SQL'}
        </button>

        {result && phase === 'idle' ? (
          <button
            type="button"
            onClick={() => setResult(null)}
            className="text-xs text-[var(--faint)] hover:text-[var(--muted)]"
          >
            清空结果
          </button>
        ) : null}

        <span className="flex items-center gap-1.5 text-[11px] text-[var(--faint)]">
          <Icon name={mode === 'live' ? 'plug' : 'clock'} size={12} />
          {hint}
        </span>
      </div>

      <div className="mt-4">
        <ResultPanel
          state={phase}
          result={result}
          mode={mode}
          snapshotAt={demoResults.generatedAt}
        />
      </div>
    </article>
  );
}
