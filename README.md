# MySQL 操作示例库

一个可交互的 MySQL 学习站点：每条 SQL 都带「执行」按钮，结果直接以表格展开。前端 React + Vite，后端 Express + mysql2，默认连接本机 MySQL（`root` / `1234`），同时把同一份数据打包进项目，断网或没装数据库时也能按快照回放结果。

## 快速开始

```bash
npm install
npm run dev        # 同时启动前端 127.0.0.1:5173 与 API 127.0.0.1:5178
npm run db:init    # 可选：创建 mysql_example 库并写入演示数据
npm run db:sync    # 可选：把数据库与示例结果同步到项目 JSON
```

打开 <http://127.0.0.1:5173>。

> `db:init` 会重建 `mysql_example` 库中的演示表，请勿指向正式库。连接信息可通过环境变量覆盖：
> `MYSQL_HOST`、`MYSQL_PORT`、`MYSQL_USER`、`MYSQL_PASSWORD`、`MYSQL_DATABASE`、`API_PORT`。

## 功能

- **108 个示例 / 11 个主题**：查询、聚合、JOIN、子查询、DML、DDL、视图与执行计划、事务、锁机制、常用函数、MySQL 8 新特性；每条示例都标注关键语法的作用。
- **两条数据路径**：在线时直接执行本机 MySQL（真实结果、影响行数与错误码）；离线时回放项目内快照，结果完全一致。
- **一键同步**：右上角「同步到项目」导出表数据到 `src/data/snapshot.json`，并在事务回滚保护下重新捕获每条示例结果写入 `src/data/demo-results.json`。
- **数据浏览**：8+ 张表的真实行数据、按列过滤、外键关系速查。
- **版本感知**：当前服务端为 5.7 时，窗口函数 / CTE 示例会被标记为需要 8.0+ 并不能执行。
- 深色 / 浅色主题、`Ctrl K` 搜索、移动端目录与响应式表格。

## 常用命令

| 命令 | 说明 |
| --- | --- |
| `npm run dev` | 并行启动 API 与 Vite（`scripts/dev.mjs`） |
| `npm run dev:web` / `npm run dev:api` | 单独启动前端 / API |
| `npm run db:init` | 重置并写入种子数据 |
| `npm run db:sync` | 数据库 → 项目快照（等同页面上的同步按钮） |
| `npm run db:status` | 查看连接状态与表数量 |
| `npm run typecheck` / `npm run build` | 类型检查 / 生产构建 |

## 目录

```
server/            Express API（/api/status、/api/execute、/api/init、/api/sync、/api/db/dump、/api/project/data）
  db.mjs           连接池、SQL 切分与执行、快照导出
  seed.mjs         建表语句与模拟数据
  sync.mjs         捕获示例结果并写回项目
src/
  content/         主题目录（demos.json）与共享类型
  data/            快照产物（由 db:sync 生成）
  lib/             API 客户端、数据库上下文、SQL 高亮、格式化
  components/      表格、SQL 代码块、结果面板、导航
  pages/           概览、主题、数据模型、数据浏览、使用指南
```

## 说明

- API 仅监听 `127.0.0.1`，数据库账号密码只在本机使用；没有任何鉴权，不要部署到公网。
- 同步采用「事务预演」：写操作执行后立即回滚，不污染演示数据；建表、建视图等 DDL 会保留并在下次快照中体现。
- 示例日期围绕 2026 年 10 月生成，便于范围查询演示。
