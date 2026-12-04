import { readFile, writeFile, mkdir, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { captureDemo, compareVersion, dumpSnapshot, getServerInfo } from './db.mjs';
import { config } from './config.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export async function loadDemos() {
  const raw = await readFile(path.join(root, 'src/content/demos.json'), 'utf8');
  return JSON.parse(raw);
}

async function readJsonIfExists(relativePath) {
  try {
    const raw = await readFile(path.join(root, relativePath), 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function readProjectSnapshot() {
  const [snapshot, demoResults] = await Promise.all([
    readJsonIfExists(config.syncTargets.snapshot),
    readJsonIfExists(config.syncTargets.demoResults),
  ]);
  return { snapshot, demoResults };
}

export async function readProjectMeta() {
  const targets = [config.syncTargets.snapshot, config.syncTargets.demoResults];
  const meta = {};
  for (const target of targets) {
    try {
      const info = await stat(path.join(root, target));
      meta[path.basename(target)] = { mtime: info.mtime.toISOString(), size: info.size };
    } catch {
      meta[path.basename(target)] = null;
    }
  }
  return meta;
}

export async function syncProject() {
  const data = await loadDemos();
  const info = await getServerInfo();
  if (info.error) {
    throw new Error(info.error.message);
  }
  const results = {};
  const summary = {
    captured: 0,
    failed: 0,
    skipped: 0,
    failedIds: [],
    skippedDemos: [],
    total: data.demos.length,
  };

  for (const demo of data.demos) {
    if (demo.capture === 'none') {
      summary.skipped += 1;
      summary.skippedDemos.push({ id: demo.id, reason: '该示例会写入数据或依赖 MySQL 8，请连接数据库实时执行' });
      continue;
    }
    if (demo.minVersion && !compareVersion(info.version, demo.minVersion)) {
      summary.skipped += 1;
      summary.skippedDemos.push({ id: demo.id, reason: `需要 MySQL ${demo.minVersion}+` });
      continue;
    }

    const result = await captureDemo(demo);
    results[demo.id] = result;
    if (result.ok || (demo.expectError && !result.ok)) {
      summary.captured += 1;
    } else {
      summary.failed += 1;
      summary.failedIds.push(demo.id);
    }
  }

  // 先跑完可重放的 DDL 演示（建表、建视图），再导出快照，这样演示过程中创建的对象也能进入项目数据。
  const snapshot = await dumpSnapshot();

  const generatedAt = new Date().toISOString();
  const demoResults = {
    generatedAt,
    serverVersion: snapshot.serverVersion,
    database: snapshot.database,
    results,
  };

  await mkdir(path.join(root, 'src/data'), { recursive: true });
  await Promise.all([
    writeFile(
      path.join(root, config.syncTargets.snapshot),
      `${JSON.stringify(snapshot, null, 2)}\n`,
      'utf8',
    ),
    writeFile(
      path.join(root, config.syncTargets.demoResults),
      `${JSON.stringify(demoResults, null, 2)}\n`,
      'utf8',
    ),
  ]);

  return { snapshot, demoResults, summary };
}
