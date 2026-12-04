import { Link } from 'react-router-dom';
import { Icon } from '../components/ui/Icon';

export function NotFoundPage() {
  return (
    <div className="mx-auto max-w-lg py-16 text-center">
      <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)]">
        <Icon name="search" size={24} />
      </span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">没有找到这个页面</h1>
      <p className="mt-2 text-[13px] leading-6 text-[var(--muted)]">
        链接可能已经失效，或者这个主题还没有编写。可以回到首页，或者用 Ctrl K 搜索一条示例。
      </p>
      <div className="mt-6 flex justify-center gap-3">
        <Link
          to="/"
          className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-medium text-[var(--accent-fg)]"
        >
          <Icon name="arrowRight" size={12} className="rotate-180" />
          回到概览
        </Link>
        <Link
          to="/topics/basics"
          className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs text-[var(--muted)] hover:text-[var(--fg)]"
        >
          查看入门主题
        </Link>
      </div>
    </div>
  );
}
