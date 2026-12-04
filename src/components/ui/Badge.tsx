import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

type BadgeTone = 'neutral' | 'accent' | 'success' | 'warning' | 'danger' | 'cta' | 'outline';

const TONES: Record<BadgeTone, string> = {
  neutral: 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--muted)]',
  accent: 'border-transparent bg-[var(--accent-soft)] text-[var(--accent)]',
  success: 'border-transparent bg-[var(--success-soft)] text-[var(--success)]',
  warning: 'border-transparent bg-[var(--cta-soft)] text-[var(--warning)]',
  danger: 'border-transparent bg-[var(--danger-soft)] text-[var(--danger)]',
  cta: 'border-transparent bg-[var(--cta)] text-[#241503]',
  outline: 'border-[var(--border-strong)] bg-transparent text-[var(--muted)]',
};

export function Badge({
  children,
  tone = 'neutral',
  className,
  title,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  title?: string;
}) {
  return (
    <span
      title={title}
      className={cn(
        'inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-5',
        TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Dot({ tone = 'neutral', pulse = false }: { tone?: 'success' | 'warning' | 'danger' | 'neutral'; pulse?: boolean }) {
  const color =
    tone === 'success'
      ? 'bg-[var(--success)]'
      : tone === 'warning'
        ? 'bg-[var(--cta)]'
        : tone === 'danger'
          ? 'bg-[var(--danger)]'
          : 'bg-[var(--faint)]';
  return (
    <span
      className={cn('inline-block h-1.5 w-1.5 rounded-full', color)}
      style={pulse ? { animation: 'pulse-dot 1.8s ease-in-out infinite' } : undefined}
      aria-hidden="true"
    />
  );
}
