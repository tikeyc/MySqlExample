import { useEffect, useRef, useState } from 'react';
import { copyText } from '../../lib/clipboard';
import { cn } from '../../lib/cn';
import { highlightSql } from '../../lib/highlight';
import { useTheme } from '../../lib/theme';
import { Icon } from '../ui/Icon';

export function SqlBlock({ code, statements }: { code: string; statements: number }) {
  const { theme } = useTheme();
  const [html, setHtml] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const areaRef = useRef<HTMLDivElement>(null);

  const lineCount = code.split('\n').length;
  const collapsible = lineCount > 24;

  useEffect(() => {
    let alive = true;
    highlightSql(code, theme)
      .then((result) => {
        if (alive) setHtml(result);
      })
      .catch(() => {
        if (alive) setHtml(null);
      });
    return () => {
      alive = false;
    };
  }, [code, theme]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function handleCopy() {
    const ok = await copyText(code);
    if (ok) {
      setCopied(true);
      setCopyFailed(false);
      return;
    }
    setCopyFailed(true);
    const area = areaRef.current;
    if (area) {
      const range = document.createRange();
      range.selectNodeContents(area);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
    }
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--code-bg)]">
      <div className="flex items-center gap-2 border-b border-[var(--border)] bg-[var(--surface-2)]/70 px-3 py-2">
        <span className="flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)]">
          <Icon name="terminal" size={13} />
          SQL
        </span>
        <span className="font-mono text-[10px] text-[var(--faint)]">{statements} 条语句</span>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className={cn(
              'flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 font-mono text-[10px] transition-colors',
              copied
                ? 'border-[var(--success)]/40 text-[var(--success)]'
                : 'text-[var(--muted)] hover:border-[var(--border-strong)] hover:text-[var(--fg)]',
            )}
          >
            <Icon name={copied ? 'check' : 'copy'} size={12} />
            {copied ? '已复制' : '复制'}
          </button>
        </div>
      </div>

      {copyFailed && (
        <p role="status" className="border-b border-[var(--danger)]/30 bg-[var(--danger-soft)] px-3 py-2 text-xs text-[var(--danger)]">
          复制失败，请手动选择代码。
        </p>
      )}

      <div
        className={cn('relative overflow-auto', collapsible && !expanded && 'max-h-[25rem]')}
      >
        <div ref={areaRef}>
          {html ? (
            <div dangerouslySetInnerHTML={{ __html: html }} />
          ) : (
            <pre className="shiki">
              <code>{code}</code>
            </pre>
          )}
        </div>
        {collapsible && !expanded && (
          <div className="pointer-events-none sticky bottom-0 h-16 w-full bg-gradient-to-t from-[var(--code-bg)] to-transparent" />
        )}
      </div>

      {collapsible && (
        <button
          type="button"
          onClick={() => setExpanded((value) => !value)}
          className="flex w-full items-center justify-center gap-1 border-t border-[var(--border)] bg-[var(--surface-2)]/50 py-1.5 font-mono text-[10px] text-[var(--muted)] hover:text-[var(--fg)]"
        >
          <Icon name={expanded ? 'chevronDown' : 'chevronRight'} size={12} />
          {expanded ? '收起 SQL' : `展开全部 ${lineCount} 行`}
        </button>
      )}

      <span aria-live="polite" className="sr-only">
        {copied ? 'SQL 已复制到剪贴板' : ''}
      </span>
    </div>
  );
}
