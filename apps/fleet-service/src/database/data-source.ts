import { DataSource } from 'typeorm';
import { config as loadEnv } from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, resolve } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

loadEnv({
  path: resolve(__dirname, '../../../../.env'),
});

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : undefined,
  username: process.env.DB_USERNAME,
  password: process.env.DB_PASSWORD,
  database: process.env.DATABASE,
  entities: [resolve(__dirname, '../**/*.entity.{js,ts}')],
  migrations: [resolve(__dirname, './migrations/*.{js,ts}')],
  synchronize: false,
});
