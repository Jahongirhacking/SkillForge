import 'dotenv/config';
import { dirname, join } from 'path';
import { DataSource } from 'typeorm';
import { fileURLToPath } from 'url';

const currentFile = fileURLToPath(import.meta.url);
const currentDir = dirname(currentFile);

const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT || 5432),
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,

  entities: [join(currentDir, '../**/*.entity{.ts,.js}')],
  migrations: [join(currentDir, 'migrations/*{.ts,.js}')],

  synchronize: false,
  logging: true,
});

export default AppDataSource;
