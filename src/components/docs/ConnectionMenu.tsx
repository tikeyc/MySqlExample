import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDatabase } from '../../lib/db-context';
import { formatRelative } from '../../lib/format';
import { cn } from '../../lib/cn';
import { Dot } from '../ui/Badge';
import { ConfirmDialog } from '../ui/ConfirmDialog';
import { Icon } from '../ui/Icon';

function shortVersion(version: string | null | undefined): string {
  if (!version) return 'MySQL';
  return `MySQL ${version.split('-')[0]}`;
}

export function ConnectionMenu() {
  const {
    connection,
    info,
    mode,
    setMode,
    busy,
    refreshStatus,
    syncToProject,
    initializeDatabase,
    demoResults,
  } = useDatabase();
  const [open, setOpen] = useState(false);
  const [confirmInit, setConfirmInit] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const isLive = mode === 'live' && connection === 'online';
  const triggerTone = isLive ? 'success' : connection === 'checking' ? 'neutral' : 'warning';
  const triggerLabel =
    connection === 'checking'
      ? '连接中'
      : isLive
        ? shortVersion(info?.version)
        : '快照模式';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="flex h-8 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--border)] px-2.5 text-[11px] font-medium text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
        title="数据源与连接状态"
      >
        <Dot tone={triggerTone} pulse={connection === 'checking'} />
        <span className="hidden sm:inline">{triggerLabel}</span>
        <span className="sm:hidden">{isLive ? '实时' : '快照'}</span>
        <Icon name="chevronDown" size={11} className={cn('transition-transform', open && 'rotate-180')} />
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="数据源设置"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-[min(23rem,calc(100vw-1.5rem))] overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[var(--border)] px-3 py-2.5">
            <span className="text-xs font-semibold">数据源</span>
            <button
              type="button"
              onClick={() => void refreshStatus()}
              className="flex items-center gap-1 text-[11px] text-[var(--muted)] hover:text-[var(--fg)]"
            >
              <Icon name="refresh" size={12} className={connection === 'checking' ? 'animate-spin' : ''} />
              刷新状态
            </button>
          </div>

          <div className="space-y-1.5 p-2">
            <button
              type="button"
              onClick={() => {
                setMode('live');
                setOpen(false);
              }}
              disabled={connection !== 'online'}
              className={cn(
                'w-full rounded-lg border p-2.5 text-left transition-colors',
                mode === 'live'
                  ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)]'
                  : 'border-transparent hover:bg-[var(--surface-2)]',
                connection !== 'online' && 'cursor-not-allowed opacity-60',
              )}
            >
              <div className="flex items-center gap-2">
                <Dot tone={connection === 'online' ? 'success' : 'danger'} />
                <span className="text-xs font-semibold">实时执行</span>
                <span className="ml-auto font-mono text-[10px] text-[var(--faint)]">
                  {connection === 'online' ? shortVersion(info?.version) : '离线'}
                </span>
              </div>
              <p className="mt-1 pl-4 text-[11px] leading-5 text-[var(--muted)]">
                {connection === 'online'
                  ? `连接 ${info?.database} · 执行语句会真实读写数据库`
                  : '未检测到本地 API，请先运行 npm run dev 并保持 MySQL 服务开启'}
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('snapshot');
                setOpen(false);
              }}
              className={cn(
                'w-full rounded-lg border p-2.5 text-left transition-colors',
                mode === 'snapshot'
                  ? 'border-[var(--accent)]/50 bg-[var(--accent-soft)]'
                  : 'border-transparent hover:bg-[var(--surface-2)]',
              )}
            >
              <div className="flex items-center gap-2">
                <Dot tone="warning" />
                <span className="text-xs font-semibold">快照回放</span>
                <span className="ml-auto font-mono text-[10px] text-[var(--faint)]">
                  {demoResults.generatedAt ? formatRelative(demoResults.generatedAt) : '未生成'}
                </span>
              </div>
              <p className="mt-1 pl-4 text-[11px] leading-5 text-[var(--muted)]">
                读取项目内 snapshot.json 与演示结果，不连接数据库，适合离线阅读。
              </p>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 border-t border-[var(--border)] p-2">
            <button
              type="button"
              disabled={connection !== 'online' || busy !== 'idle'}
              onClick={() => {
                setOpen(false);
                void syncToProject();
              }}
              className="flex items-center justify-center gap-1.5 rounded-lg bg-[var(--accent)] px-2 py-2 text-[11px] font-semibold text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name={busy === 'syncing' ? 'refresh' : 'sync'} size={13} className={busy === 'syncing' ? 'animate-spin' : ''} />
              同步到项目
            </button>
            <button
              type="button"
              disabled={connection !== 'online' || busy !== 'idle'}
              onClick={() => setConfirmInit(true)}
              className="flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] px-2 py-2 text-[11px] font-medium text-[var(--danger)] hover:border-[var(--danger)]/40 hover:bg-[var(--danger-soft)] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Icon name="reset" size={13} />
              重置示例库
            </button>
          </div>

          <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface-2)]/60 px-3 py-2">
            <span className="truncate font-mono text-[10px] text-[var(--faint)]">
              {info?.connected ? `${info.database} · ${info.tableCount} 张表` : '开发服务：127.0.0.1:5178'}
            </span>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                navigate('/guide');
              }}
              className="flex items-center gap-1 text-[10px] text-[var(--muted)] hover:text-[var(--accent)]"
            >
              使用指南
              <Icon name="arrowUpRight" size={10} />
            </button>
          </div>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirmInit}
        title="重置示例库？"
        description="会在 mysql_example 库中删除并重建本项目的所有演示表与视图，写入初始种子数据。项目内的快照不会自动更新，需要重新点击“同步到项目”。"
        confirmLabel="重置并写入种子数据"
        tone="danger"
        busy={busy === 'initializing'}
        onCancel={() => setConfirmInit(false)}
        onConfirm={async () => {
          const ok = await initializeDatabase();
          if (ok) setConfirmInit(false);
        }}
      />
    </div>
  );
}
