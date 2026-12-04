import { NavLink } from 'react-router-dom';
import { topics, demosOfTopic, demos } from '../../content/catalog';
import { useDatabase } from '../../lib/db-context';
import { cn } from '../../lib/cn';
import { Dot } from '../ui/Badge';
import { Icon } from '../ui/Icon';

const WORKBENCH = [
  { to: '/', label: '概览', icon: 'grid', end: true },
  { to: '/schema', label: '数据模型', icon: 'table', end: false },
  { to: '/data', label: '数据浏览', icon: 'database', end: false },
  { to: '/guide', label: '使用指南', icon: 'book', end: false },
];

export function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const { connection, info, mode, busy, syncToProject } = useDatabase();

  return (
    <nav aria-label="站点目录" className="flex h-full w-full flex-col overflow-hidden">
      <div className="px-3 pb-2 pt-5">
        <p className="mb-2 px-2 font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--faint)]">
          工作台
        </p>
        <ul className="space-y-0.5">
          {WORKBENCH.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors',
                    isActive
                      ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]',
                  )
                }
              >
                <Icon name={item.icon} size={15} />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4 pt-4">
        <p className="mb-2 flex items-center justify-between px-2">
          <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] text-[var(--faint)]">
            SQL 主题
          </span>
          <span className="font-mono text-[9px] text-[var(--faint)]">{demos.length} 条示例</span>
        </p>
        <ul className="space-y-0.5">
          {topics.map((topic) => (
            <li key={topic.slug}>
              <NavLink
                to={`/topics/${topic.slug}`}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-[13px] transition-colors',
                    isActive
                      ? 'bg-[var(--accent-soft)] font-medium text-[var(--accent)]'
                      : 'text-[var(--muted)] hover:bg-[var(--surface-2)] hover:text-[var(--fg)]',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={cn('shrink-0', isActive ? 'text-[var(--accent)]' : 'text-[var(--faint)]')}>
                      <Icon name={topic.icon} size={15} />
                    </span>
                    <span className="min-w-0 flex-1 truncate">{topic.title}</span>
                    <span
                      className={cn(
                        'rounded border px-1 font-mono text-[9px]',
                        isActive
                          ? 'border-[var(--accent)]/30 text-[var(--accent)]'
                          : 'border-[var(--border)] text-[var(--faint)]',
                      )}
                    >
                      {demosOfTopic(topic.slug).length}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-[var(--border)] p-3">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
          <div className="flex items-center gap-2">
            <Dot
              tone={connection === 'online' && mode === 'live' ? 'success' : connection === 'checking' ? 'neutral' : 'warning'}
              pulse={connection === 'checking'}
            />
            <span className="text-[11px] font-semibold">
              {connection === 'online' && mode === 'live'
                ? '本机 MySQL 实时'
                : connection === 'online'
                  ? '快照回放'
                  : '快照回放 · 离线'}
            </span>
          </div>
          <p className="mt-1.5 font-mono text-[10px] leading-4 text-[var(--faint)]">
            {connection === 'online' ? `${info?.version?.split('-')[0] ?? ''} · ${info?.database ?? ''}` : '启动 npm run dev 后可实时执行'}
          </p>
          <button
            type="button"
            disabled={connection !== 'online' || busy !== 'idle'}
            onClick={() => void syncToProject()}
            className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-[var(--border)] py-1.5 text-[10px] font-medium text-[var(--muted)] hover:border-[var(--accent)]/40 hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Icon name={busy === 'syncing' ? 'refresh' : 'download'} size={11} className={busy === 'syncing' ? 'animate-spin' : ''} />
            {busy === 'syncing' ? '同步中…' : '同步数据库到项目'}
          </button>
        </div>
      </div>
    </nav>
  );
}
