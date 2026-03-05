import { config } from 'dotenv';
import { DataSource } from 'typeorm';
config();

export default new DataSource({
    type: 'mysql',
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    entities: ['dist/src/**/*.entity.js'],
    migrations: ['dist/src/database/migrations/*.{js,ts}'],
    migrationsTableName: 'migrationsApp',
});
