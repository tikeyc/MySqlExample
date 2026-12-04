import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useDatabase } from '../lib/db-context';
import { formatDateTime } from '../lib/format';
import { Badge } from '../components/ui/Badge';
import { Icon } from '../components/ui/Icon';

function Step({ index, title, children }: { index: string; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] font-mono text-[10px] text-[var(--accent)]">
        {index}
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-[12.5px] font-semibold">{title}</h3>
        <div className="mt-1 space-y-1.5 text-[12px] leading-6 text-[var(--muted)]">{children}</div>
      </div>
    </li>
  );
}

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="rounded border border-[var(--border)] bg-[var(--surface-2)] px-1 py-0.5 font-mono text-[11px] text-[var(--fg)]">
      {children}
    </code>
  );
}

function Pre({ children }: { children: string }) {
  return (
    <pre className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--code-bg)] px-3 py-2 font-mono text-[11px] leading-5 text-[var(--fg)]">
      {children}
    </pre>
  );
}

export function GuidePage() {
  const { mode, connection, info, snapshot, snapshotOrigin, serverVersion } = useDatabase();
  const statusLabel =
    connection === 'online'
      ? `已连接 MySQL ${(serverVersion || info?.version || '').split('-')[0]}`
      : connection === 'checking'
        ? '正在检测数据库…'
        : '未连接数据库，仅快照可用';

  return (
    <div className="space-y-8">
      <header className="border-b border-[var(--border)] pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-[1.9rem]">使用指南</h1>
          <Badge tone={connection === 'online' ? 'success' : 'warning'}>{statusLabel}</Badge>
        </div>
        <p className="mt-2 max-w-3xl text-[13px] leading-6 text-[var(--muted)]">
          这个站点把 MySQL 的常用语法做成可执行的演示例。所有示例都跑在本机的
          <Code>mysql_example</Code> 演示库上，同时把同一份数据打包进项目，断网、没装数据库时也能浏览。
        </p>
      </header>

      <section className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Icon name="terminal" size={15} className="text-[var(--accent)]" />
            五步跑起来
          </h2>
          <ol className="mt-4 space-y-4">
            <Step index="1" title="准备环境">
              <p>
                Node.js ≥ 18、MySQL ≥ 5.7（默认连接 <Code>127.0.0.1:3306</Code>，账号{' '}
                <Code>root</Code> / <Code>1234</Code>）。连接信息可用环境变量
                <Code>MYSQL_HOST</Code>、<Code>MYSQL_PORT</Code>、<Code>MYSQL_USER</Code>、
                <Code>MYSQL_PASSWORD</Code> 覆盖。
              </p>
            </Step>
            <Step index="2" title="安装依赖并启动">
              <Pre>{`npm install
npm run dev`}</Pre>
              <p>
                会同时启动 Vite 前端（<Code>127.0.0.1:5173</Code>）和本地 API（
                <Code>127.0.0.1:5178</Code>），页面通过 <Code>/api</Code> 代理访问数据库。
              </p>
            </Step>
            <Step index="3" title="初始化演示库">
              <Pre>npm run db:init</Pre>
              <p>
                创建 <Code>mysql_example</Code> 库、重建 8 张表并写入模拟数据（客户、商品、订单、员工等）。
                已存在的同名库中的这些表会被重建，请勿指向正式库。
              </p>
            </Step>
            <Step index="4" title="把数据库同步进项目">
              <Pre>npm run db:sync</Pre>
              <p>
                导出表结构与数据到 <Code>src/data/snapshot.json</Code>，并逐条预演示例 SQL，把结果写入{' '}
                <Code>src/data/demo-results.json</Code>。之后即使数据库离线，也能按快照回放结果。
                页面顶栏的「同步到项目」按钮执行同一件事。
              </p>
            </Step>
            <Step index="5" title="点按钮看结果">
              <p>
                进入任意主题，每条 SQL 下都有一个执行按钮。结果以表格、影响行数或事务信息呈现，
                与真实执行完全一致。也可以用 <Code>Ctrl K</Code> 搜索示例。
              </p>
            </Step>
          </ol>
        </div>

        <div className="space-y-4">
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Icon name="plug" size={15} className="text-[var(--accent)]" />
              两种数据源
            </h2>
            <div className="mt-3 space-y-3 text-[12px] leading-6 text-[var(--muted)]">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="success">实时执行</Badge>
                  <span className="text-[var(--fg)]">默认</span>
                </div>
                <p className="mt-1">
                  每条 SQL 直接发到本地 MySQL，结果、影响行数、错误码都是真的。连接断开时自动回落到快照，
                  恢复后重新检测。
                </p>
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="warning">快照回放</Badge>
                  <span className="text-[var(--fg)]">离线可用</span>
                </div>
                <p className="mt-1">
                  读取项目内 JSON 里预存的结果，不访问数据库。适合演示、截图、没有 MySQL 的环境。
                </p>
              </div>
              <p className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2">
                当前模式：<strong className="text-[var(--fg)]">{mode === 'live' ? '实时执行' : '快照回放'}</strong>
                <br />
                快照生成于 {formatDateTime(snapshot.generatedAt)} · {snapshot.tables.length} 张表 ·{' '}
                {snapshotOrigin === 'synced' ? '已从数据库同步' : '随项目打包'}
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Icon name="sync" size={15} className="text-[var(--accent)]" />
              同步与重置
            </h2>
            <ul className="mt-3 space-y-2 text-[12px] leading-6 text-[var(--muted)]">
              <li>
                <strong className="text-[var(--fg)]">同步到项目</strong>：重新导出数据与演示结果，
                覆盖项目里的两个 JSON 文件。
              </li>
              <li>
                <strong className="text-[var(--fg)]">重置示例库</strong>：删表重建并重新灌入种子数据，
                适合练习过 INSERT / UPDATE / DELETE 之后恢复原样。
              </li>
              <li>
                同步采用「事务预演」：写操作在事务里执行后立即回滚，不会污染演示数据；
                建表、建视图等 DDL 会保留。
              </li>
            </ul>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Icon name="info" size={15} className="text-[var(--accent)]" />
          版本说明
        </h2>
        <div className="mt-3 grid gap-3 text-[12px] leading-6 text-[var(--muted)] sm:grid-cols-2">
          <p>
            「MySQL 8 新特性」主题使用窗口函数与 CTE，「锁机制」中的 <Code>data_locks</Code> 锁观测示例，
            都需要 <Code>8.0.0</Code> 及以上版本。
            当前服务端版本 <Code>{serverVersion || info?.version || '未知'}</Code>
            {serverVersion && !serverVersion.startsWith('8') ? '，这些示例会被标记为不可执行，也不会写入快照。' : '。'}
          </p>
          <p>
            其余示例兼容 5.7：JSON 列、<Code>GROUP_CONCAT</Code>、
            <Code>INSERT … ON DUPLICATE KEY UPDATE</Code>、SAVEPOINT、自连接等。错误示例（如违反外键）会以
            <Badge tone="danger">预期报错</Badge> 标注。
          </p>
        </div>
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <h2 className="flex items-center gap-2 text-sm font-semibold">
          <Icon name="book" size={15} className="text-[var(--accent)]" />
          项目结构
        </h2>
        <Pre>{`server/            Express API + mysql2 连接池
  index.mjs        /api/status /api/execute /api/init /api/sync
  db.mjs           执行、切分 SQL、快照导出
  seed.mjs         建表语句与模拟数据
  sync.mjs         把数据库写回项目 JSON
src/
  content/         主题目录 demos.json 与类型
  data/            snapshot.json / demo-results.json（同步产物）
  lib/             API 客户端、数据库上下文、格式化
  components/      表格、SQL 代码块、结果面板等
  pages/           概览 / 主题 / 数据模型 / 数据浏览 / 指南`}</Pre>
        <p className="mt-3 text-[12px] text-[var(--muted)]">
          也可以直接读快照文件：
          <Link to="/api/project/data" className="mx-1 text-[var(--accent)] hover:underline">
            /api/project/data
          </Link>
          返回数据与元信息；<Link to="/api/db/dump" className="mx-1 text-[var(--accent)] hover:underline">/api/db/dump</Link>
          返回实时导出的同一结构。
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Link
          to="/topics/basics"
          className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3 py-2 text-xs font-medium text-[var(--accent-fg)]"
        >
          开始第一条查询 <Icon name="arrowRight" size={12} />
        </Link>
        <Link
          to="/schema"
          className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs text-[var(--muted)] hover:text-[var(--fg)]"
        >
          看看数据模型 <Icon name="key" size={12} />
        </Link>
      </div>
    </div>
  );
}
