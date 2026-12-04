const SCHEMA_SQL = `
SET FOREIGN_KEY_CHECKS = 0;

DROP VIEW IF EXISTS v_customer_summary;
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS categories;
DROP TABLE IF EXISTS customer_archive;
DROP TABLE IF EXISTS demo_notes;
DROP TABLE IF EXISTS employees;
DROP TABLE IF EXISTS customers;
DROP TABLE IF EXISTS demo_tickets;

SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE customers (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(120) NOT NULL,
  city VARCHAR(30) NOT NULL,
  level ENUM('bronze', 'silver', 'gold') NOT NULL DEFAULT 'bronze',
  points INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  profile JSON,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_customers_email (email)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '客户表';

CREATE TABLE categories (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(40) NOT NULL,
  slug VARCHAR(40) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_categories_slug (slug)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '商品分类';

CREATE TABLE products (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(80) NOT NULL,
  category_id INT UNSIGNED NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  status ENUM('on_sale', 'off_sale') NOT NULL DEFAULT 'on_sale',
  attributes JSON,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  KEY idx_products_category (category_id),
  CONSTRAINT fk_products_category FOREIGN KEY (category_id) REFERENCES categories (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '商品表';

CREATE TABLE orders (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id INT UNSIGNED NOT NULL,
  status ENUM('pending', 'paid', 'shipped', 'completed', 'cancelled') NOT NULL DEFAULT 'pending',
  total_amount DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  ordered_at DATETIME NOT NULL,
  remark VARCHAR(200) DEFAULT NULL,
  PRIMARY KEY (id),
  KEY idx_orders_customer (customer_id),
  KEY idx_orders_ordered_at (ordered_at),
  CONSTRAINT fk_orders_customer FOREIGN KEY (customer_id) REFERENCES customers (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '订单表';

CREATE TABLE order_items (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  order_id INT UNSIGNED NOT NULL,
  product_id INT UNSIGNED NOT NULL,
  quantity INT NOT NULL,
  unit_price DECIMAL(10, 2) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_items_order (order_id),
  KEY idx_items_product (product_id),
  CONSTRAINT fk_items_order FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE,
  CONSTRAINT fk_items_product FOREIGN KEY (product_id) REFERENCES products (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '订单明细';

CREATE TABLE employees (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  name VARCHAR(40) NOT NULL,
  department VARCHAR(30) NOT NULL,
  manager_id INT UNSIGNED DEFAULT NULL,
  salary DECIMAL(10, 2) NOT NULL,
  hired_at DATE NOT NULL,
  PRIMARY KEY (id),
  KEY idx_employees_manager (manager_id),
  CONSTRAINT fk_employees_manager FOREIGN KEY (manager_id) REFERENCES employees (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '员工表（自关联）';

CREATE TABLE customer_archive (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id INT UNSIGNED NOT NULL,
  name VARCHAR(50) NOT NULL,
  level ENUM('bronze', 'silver', 'gold') NOT NULL,
  archived_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_archive_customer (customer_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = '客户归档（INSERT ... SELECT 演示）';

CREATE TABLE demo_notes (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  title VARCHAR(100) NOT NULL,
  done TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COMMENT = 'DML 练习用的便签表';
`;

const CUSTOMERS = [
  [1, '张伟', 'zhangwei@example.com', '杭州', 'gold', 1580, 1, { tags: ['数码', '咖啡'], vip: true }, '2024-01-12 09:24:00'],
  [2, '李娜', 'lina@example.com', '上海', 'silver', 860, 1, { tags: ['图书'] }, '2024-02-03 14:10:00'],
  [3, '王强', 'wangqiang@example.com', '北京', 'gold', 2210, 1, { tags: ['运动', '数码'], vip: true }, '2024-02-18 11:05:00'],
  [4, '刘洋', 'liuyang@example.com', '深圳', 'bronze', 210, 1, { tags: ['美妆'] }, '2024-03-07 16:42:00'],
  [5, '陈静', 'chenjing@example.com', '杭州', 'silver', 940, 1, { tags: ['家居'] }, '2024-04-21 10:18:00'],
  [6, '杨磊', 'yanglei@example.com', '成都', 'bronze', 120, 1, { tags: [] }, '2024-05-09 20:03:00'],
  [7, '赵敏', 'zhaomin@example.com', '上海', 'gold', 1760, 1, { tags: ['图书', '数码'], vip: true }, '2024-06-14 08:47:00'],
  [8, '孙悦', 'sunyue@example.com', '广州', 'silver', 670, 1, { tags: ['运动'] }, '2024-07-02 19:12:00'],
  [9, '周杰', 'zhoujie@example.com', '北京', 'bronze', 45, 0, { tags: [] }, '2024-08-25 13:30:00'],
  [10, '吴倩', 'wuqian@example.com', '杭州', 'gold', 1320, 1, { tags: ['家居', '美妆'], vip: true }, '2024-09-11 15:26:00'],
  [11, '郑雨', 'zhengyu@example.com', '深圳', 'silver', 830, 1, { tags: ['数码'] }, '2024-10-30 09:55:00'],
  [12, '冯雪', 'fengxue@example.com', '成都', 'bronze', 90, 0, { tags: ['图书'] }, '2024-12-08 21:08:00'],
];

const CATEGORIES = [
  [1, '数码', 'digital'],
  [2, '家居', 'home'],
  [3, '图书', 'books'],
  [4, '运动', 'sports'],
  [5, '美妆', 'beauty'],
];

const PRODUCTS = [
  [1, '无线降噪耳机', 1, 899.0, 42, 'on_sale', { color: '石墨黑', weight: '254g', tags: ['蓝牙5.3', '主动降噪'] }, '2025-03-01 10:00:00'],
  [2, '机械键盘', 1, 499.0, 65, 'on_sale', { switch: '红轴', layout: '87键' }, '2025-03-01 10:05:00'],
  [3, '便携显示器', 1, 1299.0, 0, 'on_sale', { size: '15.6英寸', panel: 'OLED' }, '2025-03-02 09:30:00'],
  [4, '智能手环', 1, 259.0, 120, 'on_sale', { color: '曜石黑', waterproof: '5ATM' }, '2025-03-02 09:35:00'],
  [5, '移动电源', 1, 159.0, 88, 'on_sale', { capacity: '20000mAh' }, '2025-03-02 09:40:00'],
  [6, '香薰加湿器', 2, 199.0, 36, 'on_sale', { capacity: '300ml' }, '2025-03-05 14:20:00'],
  [7, '记忆棉枕头', 2, 129.0, 54, 'on_sale', { height: '10cm' }, '2025-03-05 14:22:00'],
  [8, '折叠收纳箱', 2, 79.0, 210, 'on_sale', { size: '45L' }, '2025-03-05 14:25:00'],
  [9, '北欧台灯', 2, 249.0, 8, 'off_sale', { color: '暖白' }, '2025-03-06 11:00:00'],
  [10, 'MySQL 必知必会', 3, 59.0, 150, 'on_sale', { author: 'Ben Forta' }, '2025-03-10 08:00:00'],
  [11, '深入理解计算机系统', 3, 139.0, 40, 'on_sale', { edition: '第3版' }, '2025-03-10 08:02:00'],
  [12, '设计数据密集型应用', 3, 99.0, 24, 'on_sale', { author: 'Martin Kleppmann' }, '2025-03-10 08:04:00'],
  [13, '瑜伽垫', 4, 89.0, 96, 'on_sale', { thickness: '8mm' }, '2025-03-12 16:00:00'],
  [14, '跑步机', 4, 2499.0, 2, 'on_sale', { maxSpeed: '12km/h' }, '2025-03-12 16:05:00'],
  [15, '运动水壶', 4, 49.0, 0, 'on_sale', { capacity: '750ml' }, '2025-03-12 16:08:00'],
  [16, '氨基酸洁面', 5, 69.0, 72, 'on_sale', { skin: '敏感肌' }, '2025-03-15 10:30:00'],
  [17, '防晒霜', 5, 119.0, 30, 'off_sale', { spf: 'SPF50+' }, '2025-03-15 10:32:00'],
];

const EMPLOYEES = [
  [1, '陈磊', '技术部', null, 32000.0, '2019-03-11'],
  [2, '林峰', '技术部', 1, 24000.0, '2020-07-01'],
  [3, '何雨', '技术部', 1, 21000.0, '2021-09-15'],
  [4, '王芳', '销售部', null, 26000.0, '2019-06-24'],
  [5, '孙浩', '销售部', 4, 15000.0, '2022-02-08'],
  [6, '李婷', '销售部', 4, 14200.0, '2022-08-19'],
  [7, '张敏', '运营部', null, 23000.0, '2020-01-06'],
  [8, '周航', '运营部', 7, 12000.0, '2023-03-13'],
  [9, '许诺', '运营部', 7, 11800.0, '2023-11-27'],
];

const NOTES = [
  [1, '学习 SELECT 基础', 1, '2026-09-01 09:00:00'],
  [2, '练习 JOIN 查询', 0, '2026-09-03 09:30:00'],
  [3, '测试删除我', 0, '2026-09-05 10:00:00'],
  [4, '测试删除我 2', 0, '2026-09-05 10:05:00'],
  [5, '阅读执行计划', 1, '2026-09-08 11:00:00'],
];

// [orderId, customerId, status, orderedAt, remark, [[productId, quantity], ...]]
const ORDERS = [
  [1, 1, 'paid', '2026-08-03 10:12:00', null, [[1, 1], [5, 1]]],
  [2, 3, 'completed', '2026-08-05 15:40:00', '加急发货', [[2, 1], [4, 1]]],
  [3, 2, 'completed', '2026-08-09 09:18:00', '周末送达', [[10, 2], [12, 1]]],
  [4, 5, 'shipped', '2026-08-12 20:05:00', null, [[6, 1], [8, 2]]],
  [5, 7, 'completed', '2026-08-18 11:26:00', 'VIP 客户', [[3, 1], [5, 1]]],
  [6, 4, 'cancelled', '2026-08-22 14:33:00', '客户取消', [[17, 1]]],
  [7, 1, 'completed', '2026-09-02 08:55:00', null, [[10, 1], [11, 1]]],
  [8, 8, 'paid', '2026-09-06 17:21:00', '工作日送达', [[13, 1], [15, 1]]],
  [9, 9, 'pending', '2026-09-10 12:02:00', null, [[14, 1]]],
  [10, 3, 'shipped', '2026-09-15 19:47:00', null, [[1, 1], [4, 2]]],
  [11, 10, 'completed', '2026-09-19 10:38:00', 'VIP 客户', [[6, 1], [7, 1], [8, 1]]],
  [12, 2, 'completed', '2026-09-23 21:11:00', null, [[10, 3]]],
  [13, 5, 'completed', '2026-10-01 09:09:00', '国庆订单', [[9, 1]]],
  [14, 7, 'pending', '2026-10-06 13:45:00', null, [[3, 1]]],
  [15, 1, 'completed', '2026-10-12 16:30:00', null, [[12, 1], [11, 1]]],
  [16, 6, 'cancelled', '2026-10-18 18:22:00', null, [[16, 1]]],
  [17, 10, 'paid', '2026-10-25 11:56:00', null, [[2, 1]]],
  [18, 3, 'completed', '2026-11-02 14:14:00', '例行补货', [[1, 1], [13, 1], [4, 1]]],
  [19, 8, 'pending', '2026-11-09 20:40:00', null, [[14, 1], [13, 1]]],
  [20, 6, 'paid', '2026-11-15 10:25:00', null, [[16, 2], [17, 1]]],
  [21, 1, 'shipped', '2026-11-20 09:36:00', 'VIP 客户', [[6, 1]]],
];

function placeholders(rows, width) {
  return rows.map(() => `(${Array.from({ length: width }, () => '?').join(', ')})`).join(', ');
}

/**
 * 重建示例库。会删除 mysql_example 库内本项目的全部表与视图，请勿指向业务库。
 */
export async function seedDatabase(pool) {
  for (const statement of SCHEMA_SQL.split(';')) {
    const sql = statement.trim();
    if (sql) await pool.query(sql);
  }

  const insert = async (sql, rows) => {
    if (rows.length > 0) await pool.query(sql, rows.flat());
  };

  await insert(
    'INSERT INTO customers (id, name, email, city, level, points, is_active, profile, created_at) VALUES ' +
      placeholders(CUSTOMERS, 9),
    CUSTOMERS.map((row) =>
      row.map((value, index) => (index === 7 && value != null ? JSON.stringify(value) : value)),
    ),
  );

  await insert('INSERT INTO categories (id, name, slug) VALUES ' + placeholders(CATEGORIES, 3), CATEGORIES);

  await insert(
    'INSERT INTO products (id, name, category_id, price, stock, status, attributes, created_at) VALUES ' +
      placeholders(PRODUCTS, 8),
    PRODUCTS.map((row) => row.map((value, index) => (index === 6 && value != null ? JSON.stringify(value) : value))),
  );

  await insert(
    'INSERT INTO employees (id, name, department, manager_id, salary, hired_at) VALUES ' + placeholders(EMPLOYEES, 6),
    EMPLOYEES,
  );

  await insert('INSERT INTO demo_notes (id, title, done, created_at) VALUES ' + placeholders(NOTES, 4), NOTES);

  const orderRows = [];
  const itemRows = [];
  let itemId = 1;
  for (const [orderId, customerId, status, orderedAt, remark, items] of ORDERS) {
    const total = items.reduce((sum, [productId, quantity]) => {
      const product = PRODUCTS.find((entry) => entry[0] === productId);
      return sum + (product ? product[3] * quantity : 0);
    }, 0);
    orderRows.push([orderId, customerId, status, Number(total.toFixed(2)), orderedAt, remark]);
    for (const [productId, quantity] of items) {
      const product = PRODUCTS.find((entry) => entry[0] === productId);
      itemRows.push([itemId++, orderId, productId, quantity, product[3]]);
    }
  }

  await insert(
    'INSERT INTO orders (id, customer_id, status, total_amount, ordered_at, remark) VALUES ' +
      placeholders(orderRows, 6),
    orderRows,
  );

  await insert(
    'INSERT INTO order_items (id, order_id, product_id, quantity, unit_price) VALUES ' + placeholders(itemRows, 5),
    itemRows,
  );

  return {
    customers: CUSTOMERS.length,
    categories: CATEGORIES.length,
    products: PRODUCTS.length,
    employees: EMPLOYEES.length,
    orders: orderRows.length,
    orderItems: itemRows.length,
    notes: NOTES.length,
  };
}
