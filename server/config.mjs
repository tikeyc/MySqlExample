export const config = {
  mysql: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '123456',
    database: process.env.MYSQL_DATABASE || 'mysql_example',
  },
  apiPort: Number(process.env.API_PORT || 5178),
  apiHost: process.env.API_HOST || '127.0.0.1',
  syncTargets: {
    snapshot: 'src/data/snapshot.json',
    demoResults: 'src/data/demo-results.json',
  },
};
