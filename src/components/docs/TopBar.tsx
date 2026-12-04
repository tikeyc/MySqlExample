import { Link } from 'react-router-dom';
import { useDatabase } from '../../lib/db-context';
import { cn } from '../../lib/cn';
import { Icon } from '../ui/Icon';
import { ConnectionMenu } from './ConnectionMenu';
import { ThemeToggle } from './ThemeToggle';

export function TopBar({ onOpenSearch, onOpenMenu }: { onOpenSearch: () => void; onOpenMenu: () => void }) {
  const { busy, connection, syncToProject } = useDatabase();

  return (
    <header className="sticky top-0 z-40 h-14 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--bg)_86%,transparent)] backdrop-blur-md">
      <div className="mx-auto flex h-full max-w-[1480px] items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          aria-label="打开目录"
          onClick={onOpenMenu}
          className="grid h-8 w-8 place-items-center rounded-lg text-[var(--muted)] hover:text-[var(--fg)] md:hidden"
        >
          <Icon name="menu" size={18} />
        </button>

        <Link to="/" className="flex shrink-0 items-center gap-2.5">
          <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-[#0b1f24] text-[#4cc2d9] shadow-[inset_0_0_0_1px_rgba(76,194,217,0.25)]">
            <Icon name="database" size={17} />
            <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[var(--cta)]" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[13.5px] font-semibold tracking-tight">MySQL 示例库</span>
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--faint)]">
              SQL Playground
            </span>
          </span>
        </Link>

        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex h-8 items-center gap-2 rounded-lg border border-[var(--border)] px-2.5 text-[11px] text-[var(--muted)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--fg)]"
            aria-label="搜索 SQL 示例"
          >
            <Icon name="search" size={14} />
            <span className="hidden md:inline">搜索示例</span>
            <kbd className="hidden rounded border border-[var(--border)] bg-[var(--surface-2)] px-1 py-0.5 font-mono text-[9px] md:inline">
              Ctrl K
            </kbd>
          </button>

          <ConnectionMenu />

          <button
            type="button"
            onClick={() => void syncToProject()}
            disabled={connection !== 'online' || busy !== 'idle'}
            title={connection === 'online' ? '把数据库中的数据与示例结果同步到项目' : '需要本地 MySQL 连接'}
            className={cn(
              'hidden h-8 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition-colors sm:flex',
              connection === 'online'
                ? 'border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent)] hover:border-[var(--accent)]/60'
                : 'cursor-not-allowed border-[var(--border)] text-[var(--faint)]',
            )}
          >
            <Icon name={busy === 'syncing' ? 'refresh' : 'sync'} size={13} className={busy === 'syncing' ? 'animate-spin' : ''} />
            <span className="hidden lg:inline">{busy === 'syncing' ? '同步中…' : '同步到项目'}</span>
          </button>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
