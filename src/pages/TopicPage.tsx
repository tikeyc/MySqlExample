import { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { demosOfTopic, topicOf, topics } from '../content/catalog';
import { DemoCard } from '../components/demo/DemoCard';
import { Badge } from '../components/ui/Badge';
import { Icon } from '../components/ui/Icon';
import { useDatabase } from '../lib/db-context';

export function TopicPage() {
  const { slug = '' } = useParams();
  const location = useLocation();
  const { mode, connection } = useDatabase();
  const topic = topicOf(slug);
  const list = demosOfTopic(slug);

  useEffect(() => {
    if (!location.hash) return;
    const id = decodeURIComponent(location.hash.slice(1));
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [location.hash, slug]);

  if (!topic) {
    return (
      <div className="py-20 text-center">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--faint)]">404 · Topic</p>
        <h1 className="mt-2 text-2xl font-semibold">找不到这个主题</h1>
        <Link to="/" className="mt-4 inline-flex items-center gap-1 text-sm text-[var(--accent)]">
          返回概览 <Icon name="arrowRight" size={14} />
        </Link>
      </div>
    );
  }

  const topicIndex = topics.findIndex((item) => item.slug === slug);
  const next = topics[(topicIndex + 1) % topics.length];
  const statementCount = list.reduce((sum, demo) => sum + demo.statements.length, 0);

  return (
    <div>
      <nav aria-label="面包屑" className="flex items-center gap-1.5 text-[11px] text-[var(--faint)]">
        <Link to="/" className="hover:text-[var(--accent)]">
          概览
        </Link>
        <Icon name="chevronRight" size={10} />
        <span>SQL 主题</span>
        <Icon name="chevronRight" size={10} />
        <span className="text-[var(--muted)]">{topic.title}</span>
      </nav>

      <header className="mt-4 border-b border-[var(--border)] pb-6">
        <div className="flex flex-wrap items-start gap-4">
          <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] text-[var(--accent)] shadow-[var(--shadow-soft)]">
            <Icon name={topic.icon} size={22} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.9rem]">{topic.title}</h1>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--faint)]">{topic.titleEn}</span>
              <Badge tone="outline">{topic.level}</Badge>
              <Badge tone={mode === 'live' && connection === 'online' ? 'success' : 'warning'}>
                {mode === 'live' && connection === 'online' ? '实时执行' : '快照回放'}
              </Badge>
            </div>
            <p className="mt-2 max-w-3xl text-[13px] leading-6 text-[var(--muted)]">{topic.description}</p>
            <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] text-[var(--faint)]">
              <span>{list.length} 个示例</span>
              <span>{statementCount} 条语句</span>
              <span>mysql_example</span>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {list.map((demo, index) => (
            <a
              key={demo.id}
              href={`#demo-${demo.id}`}
              className="flex items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-[10.5px] text-[var(--muted)] transition-colors hover:border-[var(--accent)]/50 hover:text-[var(--accent)]"
            >
              <span className="font-mono text-[9px] text-[var(--faint)]">{String(index + 1).padStart(2, '0')}</span>
              {demo.title}
            </a>
          ))}
        </div>
      </header>

      <div className="mt-6 space-y-4">
        {list.map((demo, index) => (
          <DemoCard key={demo.id} demo={demo} index={index} />
        ))}
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        <Link
          to="/guide"
          className="group flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 transition-colors hover:border-[var(--accent)]/45"
        >
          <Icon name="book" size={16} className="text-[var(--accent)]" />
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold">实时 / 快照怎么切换？</span>
            <span className="mt-0.5 block text-[10.5px] text-[var(--muted)]">查看使用指南与数据库配置</span>
          </span>
          <Icon name="arrowRight" size={13} className="text-[var(--faint)] transition-transform group-hover:translate-x-0.5" />
        </Link>
        <Link
          to={`/topics/${next.slug}`}
          className="group flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 transition-colors hover:border-[var(--accent)]/45"
        >
          <Icon name={next.icon} size={16} className="text-[var(--faint)]" />
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-[9px] uppercase tracking-wider text-[var(--faint)]">下一个主题</span>
            <span className="mt-0.5 block text-xs font-semibold">{next.title}</span>
          </span>
          <Icon name="arrowRight" size={13} className="text-[var(--faint)] transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
