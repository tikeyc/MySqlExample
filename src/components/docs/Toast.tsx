import { useDatabase } from '../../lib/db-context';
import { cn } from '../../lib/cn';
import { Icon } from '../ui/Icon';

export function Toast() {
  const { notice, dismissNotice } = useDatabase();
  if (!notice) return null;

  const tone =
    notice.kind === 'success'
      ? { border: 'border-[var(--success)]/35', bg: 'bg-[var(--surface)]', text: 'text-[var(--success)]', icon: 'check' }
      : notice.kind === 'error'
        ? { border: 'border-[var(--danger)]/40', bg: 'bg-[var(--surface)]', text: 'text-[var(--danger)]', icon: 'alert' }
        : { border: 'border-[var(--border-strong)]', bg: 'bg-[var(--surface)]', text: 'text-[var(--accent)]', icon: 'info' };

  return (
    <div
      role={notice.kind === 'error' ? 'alert' : 'status'}
      aria-live="polite"
      className={cn(
        'fixed bottom-5 right-4 z-[65] w-[min(22rem,calc(100vw-2rem))] animate-fade-up rounded-xl border bg-[var(--surface)] p-3.5 shadow-2xl sm:right-6',
        tone.border,
      )}
    >
      <div className="flex items-start gap-2.5">
        <span className={cn('mt-0.5 shrink-0', tone.text)}>
          <Icon name={tone.icon} size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold">{notice.title}</p>
          {notice.detail ? <p className="mt-1 text-[11px] leading-5 text-[var(--muted)]">{notice.detail}</p> : null}
        </div>
        <button
          type="button"
          onClick={dismissNotice}
          aria-label="关闭提示"
          className="shrink-0 text-[var(--faint)] hover:text-[var(--fg)]"
        >
          <Icon name="x" size={13} />
        </button>
      </div>
    </div>
  );
}
