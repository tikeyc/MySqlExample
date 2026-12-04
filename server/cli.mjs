import { ensureDatabase, getServerInfo, pool } from './db.mjs';
import { seedDatabase } from './seed.mjs';
import { syncProject } from './sync.mjs';

const command = process.argv[2] || 'status';

try {
  if (command !== 'status') await ensureDatabase();

  if (command === 'init') {
    const counts = await seedDatabase(pool);
    console.log('[db] 示例库已重置:', counts);
  } else if (command === 'sync') {
    const info = await getServerInfo();
    if (!info.connected) throw new Error(info.error?.message || 'MySQL 连接失败');
    if (!info.initialized) throw new Error('示例库尚未初始化，请先执行 npm run db:init');
    const result = await syncProject();
    console.log('[db] 同步完成:');
    console.log(`  数据快照: ${result.snapshot.tables.length} 张表`);
    console.log(`  示例结果: 捕获 ${result.summary.captured} 条，失败 ${result.summary.failed} 条，跳过 ${result.summary.skipped} 条`);
    if (result.summary.failedIds.length > 0) {
      console.log('  失败的示例:', result.summary.failedIds.join(', '));
    }
  } else if (command === 'status') {
    const info = await getServerInfo();
    console.log('[db] 连接状态:', info.connected ? '已连接' : '未连接');
    console.log(`  版本: ${info.version || '-'}`);
    console.log(`  数据库: ${info.database}`);
    console.log(`  表数量: ${info.tableCount}`);
    if (info.error) console.log('  错误:', info.error.message);
  } else {
    console.error(`未知命令: ${command}（可用: init | sync | status）`);
    process.exitCode = 1;
  }
} catch (error) {
  console.error('[db] 执行失败:', error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
