import express from 'express';
import { config } from './config.mjs';
import {
  compareVersion,
  ensureDatabase,
  getServerInfo,
  normalizeError,
  pool,
  runDemo,
  dumpSnapshot,
} from './db.mjs';
import { seedDatabase } from './seed.mjs';
import { loadDemos, readProjectMeta, readProjectSnapshot, syncProject } from './sync.mjs';

const app = express();
app.use(express.json({ limit: '256kb' }));
app.use('/api', (_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

let demoCache = null;

async function getDemos() {
  if (!demoCache) demoCache = await loadDemos();
  return demoCache;
}

function findDemo(demos, id) {
  return demos.demos.find((demo) => demo.id === id);
}

app.get('/api/status', async (_req, res) => {
  const info = await getServerInfo();
  const project = await readProjectMeta();
  res.json({ ...info, project });
});

app.post('/api/execute', async (req, res) => {
  const demoId = String(req.body?.demoId || '');
  if (!demoId) {
    res.status(400).json({ ok: false, error: { code: 'BAD_REQUEST', message: '缺少 demoId' } });
    return;
  }

  try {
    const demos = await getDemos();
    const demo = findDemo(demos, demoId);
    if (!demo) {
      res.status(404).json({ ok: false, error: { code: 'NOT_FOUND', message: `未找到示例 ${demoId}` } });
      return;
    }

    const info = await getServerInfo();
    if (!info.connected) {
      res.status(503).json({ ok: false, error: info.error || { code: 'DB_DOWN', message: 'MySQL 不可用' } });
      return;
    }
    if (demo.minVersion && !compareVersion(info.version, demo.minVersion)) {
      res.json({
        ok: false,
        demoId,
        error: {
          code: 'VERSION_REQUIRED',
          message: `该示例需要 MySQL ${demo.minVersion} 及以上版本，当前为 ${info.version}`,
        },
        sets: [],
        durationMs: 0,
      });
      return;
    }

    const result = await runDemo(demo);
    res.json(result);
  } catch (error) {
    res.status(500).json({ ok: false, error: normalizeError(error) });
  }
});

app.post('/api/init', async (_req, res) => {
  try {
    await ensureDatabase();
    const counts = await seedDatabase(pool);
    const info = await getServerInfo();
    res.json({ ok: true, counts, status: info });
  } catch (error) {
    res.status(500).json({ ok: false, error: normalizeError(error) });
  }
});

app.post('/api/sync', async (_req, res) => {
  try {
    const info = await getServerInfo();
    if (!info.connected) {
      res.status(503).json({ ok: false, error: info.error || { code: 'DB_DOWN', message: 'MySQL 不可用' } });
      return;
    }
    if (!info.initialized) {
      res.status(409).json({
        ok: false,
        error: { code: 'NOT_INITIALIZED', message: '示例库尚未初始化，请先执行初始化' },
      });
      return;
    }

    const result = await syncProject();
    res.json({ ok: true, ...result, project: await readProjectMeta() });
  } catch (error) {
    res.status(500).json({ ok: false, error: normalizeError(error) });
  }
});

app.get('/api/db/dump', async (_req, res) => {
  try {
    res.json({ ok: true, snapshot: await dumpSnapshot() });
  } catch (error) {
    res.status(500).json({ ok: false, error: normalizeError(error) });
  }
});

app.get('/api/project/data', async (_req, res) => {
  try {
    const data = await readProjectSnapshot();
    res.json({ ok: true, ...data, project: await readProjectMeta() });
  } catch (error) {
    res.status(500).json({ ok: false, error: normalizeError(error) });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use((_req, res) => {
  res.status(404).json({ ok: false, error: { code: 'NOT_FOUND', message: '接口不存在' } });
});

await ensureDatabase().catch((error) => {
  console.warn(`[API] 无法自动创建数据库 ${config.mysql.database}: ${error.message}`);
});

app.listen(config.apiPort, config.apiHost, () => {
  console.log(`[API] MySQL 服务已启动: http://${config.apiHost}:${config.apiPort}`);
  console.log(`[API] 目标数据库: ${config.mysql.user}@${config.mysql.host}:${config.mysql.port}/${config.mysql.database}`);
});

process.on('SIGINT', () => {
  process.exit(0);
});
process.on('SIGTERM', () => {
  process.exit(0);
});
