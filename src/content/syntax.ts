import type { Demo } from './types';

/**
 * 语法/函数作用词表。键是示例标签，值是它在 SQL 中承担的作用。
 * 展示时按标签顺序输出，保证每条示例都能看到关键语法的说明。
 */
export const SQL_SYNTAX: Record<string, string> = {
  // 查询骨架
  SELECT: '指定要返回的列、表达式或聚合结果，是查询的投影列表。',
  '全表查询': '不限定列或条件的查询，通常用于快速查看数据。',
  'AS 别名': '给列或表起别名，便于阅读、排序或多次引用。',
  WHERE: '过滤行，只保留条件为 TRUE 的记录；NULL 比较结果为 NULL。',
  AND: '所有条件同时为真才保留该行；OR 则是任一为真即可。',
  'ORDER BY': '按一个或多个列排序，ASC 升序、DESC 降序。',
  LIMIT: '限制返回行数；配合 OFFSET 可实现分页。',
  OFFSET: '跳过指定行数后再取数据，常与 LIMIT 一起分页。',
  DISTINCT: '对结果行去重，作用于整行所有列的组合。',
  BETWEEN: '判断值是否落在闭区间 [a, b] 内，包含两端。',
  LIKE: '按通配符匹配文本：% 匹配任意长度，_ 匹配单个字符。',
  '%': 'LIKE 通配符，匹配任意长度（包括 0 个）字符。',
  _: 'LIKE 通配符，匹配任意单个字符。',
  REGEXP: '用正则表达式匹配文本，适合邮箱、编号等多规则校验。',
  IN: '判断值是否属于给定集合，等价于多个 OR 条件。',
  'IS NULL': '判断空值；NULL 不能使用 = 比较，必须用 IS NULL。',
  '三值逻辑': 'SQL 的 TRUE / FALSE / NULL 三值逻辑，NULL 参与比较仍得到 NULL。',

  // 聚合
  COUNT: '统计行数；COUNT(*) 包含 NULL 行，COUNT(列) 忽略 NULL。',
  SUM: '对数值列求和，自动忽略 NULL。',
  AVG: '计算平均值，自动忽略 NULL。',
  MIN: '返回一组值中的最小值。',
  MAX: '返回一组值中的最大值。',
  'GROUP BY': '把相同取值的行分成一组，聚合函数按组计算。',
  HAVING: '对分组后的聚合结果过滤；WHERE 发生在分组之前。',
  GROUP_CONCAT: '把组内值连接成一个字符串，可指定排序与分隔符。',
  ROLLUP: '在分组结果后追加小计/总计行，分组列显示为 NULL。',
  '布尔聚合': '用 SUM(条件) 或 AVG(条件) 统计满足条件的行数，实现条件统计。',
  '去重统计': 'COUNT(DISTINCT 列) 只统计不同的取值。',

  // 连接
  JOIN: '连接两张表，返回连接条件匹配的行（INNER JOIN 的简写）。',
  'INNER JOIN': '只返回两张表连接键都匹配的行，是最常见的连接方式。',
  'LEFT JOIN': '保留左表全部行，右表没有匹配时补 NULL。',
  'RIGHT JOIN': '保留右表全部行，左表没有匹配时补 NULL。',
  'SELF JOIN': '同一张表与自身连接，常用于员工-经理等层级或行间比较。',
  'CROSS JOIN': '返回两表的笛卡尔积，即所有可能的组合。',
  '多表': '在 FROM / JOIN 中把多张表按关联键组合在一起查询。',
  UNION: '合并多个查询结果并去除重复行。',
  'UNION ALL': '合并结果但保留重复行，通常比 UNION 更快。',
  '反连接': 'LEFT JOIN 后判断右表主键 IS NULL，找出没有匹配的行。',
  '并集': 'UNION 把两个结果集合并成一个结果集。',
  '笛卡尔积': '两表所有行的两两组合，缺少连接条件时容易误产生。',

  // 子查询
  '子查询': '嵌套在另一条语句中的查询，用结果驱动外层查询。',
  '标量子查询': '只返回一行一列的子查询，可以像普通值一样使用。',
  '关联子查询': '引用外层查询列的子查询，会随外层每一行重新计算。',
  EXISTS: '子查询返回至少一行时为真，常用于存在性判断。',
  'NOT EXISTS': '子查询没有返回任何行时为真，常用于反连接。',
  ANY: '与子查询中的任意一个值比较为真即可，配合 > < 等运算符。',
  ALL: '必须与子查询中的所有值比较都为真才成立。',
  '派生表': '写在 FROM 中的子查询，必须给它起别名后才能引用。',
  '层级查询': '用递归 CTE 展开父子层级，例如组织架构。',

  // DML
  INSERT: '向表中插入一行或多行数据。',
  'INSERT ... SELECT': '把另一条查询的结果直接插入目标表。',
  'INSERT IGNORE': '插入时忽略重复键等可忽略错误，而不是中断语句。',
  REPLACE: '有两种用法：REPLACE INTO 覆盖插入；REPLACE(文本, 旧, 新) 替换子串。',
  'ON DUPLICATE KEY': '唯一键冲突时改为执行 UPDATE，实现存在则更新。',
  UPSERT: '插入或更新二合一，常由 ON DUPLICATE KEY UPDATE 实现。',
  UPDATE: '修改满足 WHERE 条件的行。',
  'UPDATE ... JOIN': '连接其他表后，按关联到的值更新目标表。',
  DELETE: '删除满足 WHERE 条件的行；没有 WHERE 会清空全表。',
  'LAST_INSERT_ID': '取得当前连接最近一次自增插入生成的 ID。',

  // DDL / 结构
  'CREATE TABLE': '新建表，同时定义列、主键、索引与外键约束。',
  'ALTER TABLE': '修改已有表结构，例如加列、改类型、加索引。',
  'ADD INDEX': '为表添加索引，加速过滤、排序与连接。',
  'CREATE INDEX': '创建普通索引；写入时也要维护索引，因此不是越多越好。',
  'DROP INDEX': '删除索引，释放写入开销，但相关查询可能变慢。',
  INDEX: '索引像书的目录，加速定位行，但会增加写入与存储成本。',
  UNIQUE: '唯一约束，保证该列（组合）不出现重复值。',
  'FOREIGN KEY': '外键约束，保证引用值必须存在于父表，防止脏数据。',
  DESCRIBE: '查看表的列定义，等价于 SHOW COLUMNS。',
  'SHOW TABLES': '列出当前数据库中的表。',
  'SHOW INDEX': '查看表的索引名称、列顺序与基数等信息。',
  'SHOW CREATE TABLE': '输出可直接重建该表的完整建表语句。',
  'RENAME TABLE': '原子地重命名一张或多张表。',
  '错误演示': '故意触发数据库错误，用来观察约束保护与真实错误码。',

  // 视图 / 执行计划
  VIEW: '视图是保存下来的查询，可以像表一样被查询。',
  'CREATE OR REPLACE': '不存在则创建，存在则替换定义。',
  'SHOW CREATE VIEW': '查看视图背后的 SELECT 定义，便于排查统计口径。',
  EXPLAIN: '显示优化器选择的执行计划：访问方式、索引、估算行数。',
  '调优': '结合执行计划与索引，判断查询慢在哪里并优化。',

  // 事务
  'START TRANSACTION': '开启显式事务，之后的修改在提交前都可回滚。',
  COMMIT: '提交事务，把修改持久化到数据库。',
  ROLLBACK: '回滚事务，撤销本次事务内尚未提交的修改。',
  SAVEPOINT: '在事务内部设置保存点，可只回滚到某个中间状态。',
  'ROLLBACK TO': '回滚到指定保存点，保存点之前的修改仍然保留。',
  'FOR UPDATE': '对读取的行加排他锁，防止其他事务并发修改。',

  // 锁
  'SHOW VARIABLES': '查看系统变量；锁相关变量决定隔离级别、自增锁模式与锁等待超时。',
  '隔离级别': '隔离级别越低锁范围越小：RR 默认用临键锁防幻读，RC 基本不加间隙锁。',
  'innodb_autoinc_lock_mode': '自增锁模式：0 传统表锁、1 连续（默认 5.7）、2 交错（默认 8.0，并发最好）。',
  'FLUSH TABLES WITH READ LOCK': '全局读锁：阻塞所有写入与 DDL，逻辑备份时用来获得一致快照。',
  'UNLOCK TABLES': '释放当前会话持有的全局锁或表锁；不释放事务里的行锁。',
  'metadata_locks': 'performance_schema 表，查看 MDL 元数据锁的持有与等待情况。',
  'LOCK TABLES': '显式给表加读锁或写锁，属于 Server 层表级锁，会自动提交当前事务。',
  'SHOW OPEN TABLES': '查看表缓存状态，In_use 大于 0 说明表正被加锁或使用。',
  'MDL': '元数据锁，保护表结构：查询持共享 MDL，DDL 需要排他 MDL，二者互斥。',
  'LOCK IN SHARE MODE': '对读取的行加共享锁（S 锁），其他事务可同时读，但写入要等待。',
  'INNODB_TRX': 'information_schema 表，查看运行中的事务、锁住的行数与修改行数。',
  '记录锁': '锁定某一条索引记录；只有命中索引的等值条件才会只锁一行。',
  '意向锁': '表级标记，表示事务打算在某行加 S/X 锁，用来快速判断表锁是否冲突。',
  '间隙锁': '锁定索引记录之间的空隙，阻止其他事务在区间内插入，防止幻读。',
  '临键锁': '记录锁 + 间隙锁的组合，是 RR 隔离级别范围查询的默认加锁方式。',
  '插入意向锁': 'INSERT 前申请的意向锁，多个插入意向锁不冲突，只与间隙锁冲突。',
  '自增锁': '为自增列分配值时加的锁，模式由 innodb_autoinc_lock_mode 控制。',
  'GET_LOCK': '申请一个命名锁，成功返回 1，超时返回 0，可做跨会话的应用层互斥。',
  'RELEASE_LOCK': '释放 GET_LOCK 申请的命名锁，成功返回 1。',
  'IS_USED_LOCK': '返回当前持有该命名锁的连接 ID，没有则返回 NULL。',
  '乐观锁': '不加数据库锁，用版本值或旧值做条件更新，冲突时由应用层重试。',
  'ROW_COUNT': '返回上一条语句影响的行数，乐观锁中用它判断是否更新成功。',
  '死锁': '两个事务互相等待对方持有的锁，InnoDB 会回滚一方便另一方继续，错误码 1213。',
  'SHOW ENGINE INNODB STATUS': '查看 InnoDB 运行状态，包含最近的死锁现场与锁等待信息。',
  'data_locks': 'MySQL 8.0 性能模式表，列出当前持有的表锁、记录锁、间隙锁与意向锁。',

  // 窗口 / CTE
  CTE: '公用表表达式，用 WITH 给临时结果集命名后复用。',
  WITH: '声明 CTE 的关键字，让复杂查询分段表达。',
  RECURSIVE: '递归 CTE，用初始行不断迭代产生层级或序列。',
  OVER: '定义窗口函数的计算范围（PARTITION BY / ORDER BY）。',
  ROW_NUMBER: '为窗口内的行连续编号，即使值相同也不重复。',
  RANK: '窗口内排名，并列后跳号（1、1、3）。',
  DENSE_RANK: '窗口内密集排名，并列不跳号（1、1、2）。',
  LAG: '读取窗口内上一行的值，常用于环比。',
  LEAD: '读取窗口内下一行的值，常用于同比或下一条记录。',
  'SUM OVER': '窗口函数求和，可得到逐行累计值。',
  '累计值': '按排序逐行累加，得到运行总计。',

  // 字符串
  CONCAT: '拼接字符串；任一参数为 NULL，结果就是 NULL。',
  CONCAT_WS: '用指定分隔符拼接，并自动跳过 NULL 参数。',
  SUBSTRING_INDEX: '按分隔符截取第 n 段，n 为负数时从右侧数。',
  LPAD: '在左侧填充字符到指定长度，常用于编号补零。',
  RPAD: '在右侧填充字符到指定长度。',
  TRIM: '去掉字符串首尾的空格或指定字符。',
  LENGTH: '返回字节长度；utf8mb4 下中文通常占 3 字节。',
  CHAR_LENGTH: '返回字符个数，而不是字节数。',
  LEFT: '取字符串左侧指定长度的子串。',
  RIGHT: '取字符串右侧指定长度的子串。',
  INSTR: '返回子串首次出现的位置（从 1 开始），找不到返回 0。',
  LOCATE: '返回子串首次出现的位置，可指定开始搜索的位置。',
  SUBSTRING: '按起始位置和长度截取子串。',
  UPPER: '把字母全部转为大写。',
  LOWER: '把字母全部转为小写。',
  REVERSE: '把字符串顺序反转。',

  // 日期
  DATE_ADD: '给日期时间加上一个间隔，例如 INTERVAL 7 DAY。',
  DATE_SUB: '从日期时间减去一个间隔。',
  DATEDIFF: '计算两个日期相差的天数（只比较日期部分）。',
  TIMESTAMPDIFF: '按指定单位计算两个时间的差值，如 DAY / HOUR / MINUTE。',
  DATE_FORMAT: '按格式串把日期输出为文本，%Y-%m-%d 等。',
  STR_TO_DATE: '按格式串把字符串解析成日期时间。',
  LAST_DAY: '返回给定日期所在月份的最后一天。',
  DAYOFWEEK: '返回星期索引，1 表示周日、7 表示周六。',
  WEEKDAY: '返回工作日索引，0 表示周一、6 表示周日。',
  EXTRACT: '从日期时间中抽取年、月、日、小时等单位。',
  UNIX_TIMESTAMP: '把日期时间转换为 Unix 秒级时间戳。',
  FROM_UNIXTIME: '把 Unix 时间戳转换回日期时间。',
  CURDATE: '返回当前日期（不含时间）。',
  NOW: '返回语句开始执行时的当前日期时间。',
  YEAR: '取出日期中的年份。',
  MONTH: '取出日期中的月份。',
  DATETIME: '日期时间类型，保存年月日时分秒。',

  // 数值
  ROUND: '四舍五入到指定小数位。',
  CEIL: '向上取整到最近的整数。',
  FLOOR: '向下取整到最近的整数。',
  ABS: '返回绝对值。',
  MOD: '返回两数相除的余数。',
  POWER: '返回幂运算结果，POWER(2, 10) 即 2 的 10 次方。',
  SQRT: '返回平方根。',
  TRUNCATE: '按小数位截断，不做四舍五入。',
  GREATEST: '返回参数列表中的最大值。',
  LEAST: '返回参数列表中的最小值。',

  // 条件 / 空值
  IF: '条件为真返回第二个参数，否则返回第三个参数。',
  IFNULL: '第一个参数为 NULL 时返回第二个参数。',
  NULLIF: '两个参数相等时返回 NULL，否则返回第一个参数。',
  COALESCE: '返回参数列表中第一个非 NULL 的值。',
  CASE: '多分支条件表达式，相当于 SQL 里的 if / else。',
  'ENUM 排序': 'ENUM 按定义顺序比较，可用于自定义业务排序。',
  '条件分类': '用 CASE 或 IF 把连续数值映射成离散的业务分组。',

  // JSON
  JSON: 'JSON 列类型，MySQL 5.7 起原生支持。',
  'JSON_EXTRACT': '按 JSON Path 从文档中提取值。',
  '->>': '等价于 JSON_UNQUOTE(JSON_EXTRACT(...))，返回去引号的文本。',
  '->': '按 JSON Path 提取值并保留 JSON 类型。',
  'JSON_VALID': '判断字符串是否是合法 JSON，返回 1 或 0。',
  'JSON_TYPE': '返回 JSON 值的类型，如 OBJECT、ARRAY、STRING。',
  'JSON_KEYS': '返回 JSON 对象第一层的所有键。',
  'JSON_CONTAINS': '判断 JSON 文档是否包含指定值或子文档。',
  'JSON_SEARCH': '在 JSON 文档中查找字符串并返回路径。',
  'JSON_SET': '设置 JSON 中的键值：存在则覆盖，不存在则新增。',
  'JSON_REPLACE': '只替换已存在的键，不存在则忽略。',
  'JSON_REMOVE': '删除 JSON 中指定路径的键。',
  'JSON_ARRAY_APPEND': '向 JSON 数组末尾追加一个值。',
  'JSON_LENGTH': '返回 JSON 文档第一层的元素个数。',

  // 类型转换 / 格式化
  CAST: '显式转换类型，如 CAST(... AS DATE / CHAR / SIGNED)。',
  CONVERT: '转换类型或字符集，CONVERT(值, 类型) 等价于 CAST。',
  FORMAT: '把数字格式化为带千分位的字符串，可指定小数位。',
};

const normalize = (value: string) => value.trim().replace(/\s+/g, ' ').toUpperCase();

const index = new Map(
  Object.entries(SQL_SYNTAX).map(([term, effect]) => [normalize(term), { term, effect }]),
);

export interface SyntaxNote {
  term: string;
  effect: string;
}

export function syntaxNotes(demo: Demo): SyntaxNote[] {
  const notes: SyntaxNote[] = [];
  const seen = new Set<string>();
  for (const tag of demo.tags ?? []) {
    const hit = index.get(normalize(tag));
    if (!hit || seen.has(hit.term)) continue;
    seen.add(hit.term);
    notes.push(hit);
  }
  return notes;
}

