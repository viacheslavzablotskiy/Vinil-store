import fs from 'fs';
import path from 'path';
import logger from '../utils/logger';
import { config } from 'dotenv';

config();

const databaseFile: string = process.env.DATABASE_FILE || 'database.json';
const reserveDatabaseFile: string =
    process.env.RESERVE_DATABASE_FILE || 'reserve.database.json';

function bacUpScript(): void {
    const readStream: fs.ReadStream = fs.createReadStream(
        path.resolve(process.cwd(), 'repository', databaseFile),
        { encoding: 'utf-8' }
    );
    const writeStream: fs.WriteStream = fs.createWriteStream(
        path.resolve(process.cwd(), 'repository', reserveDatabaseFile)
    );

    readStream.pipe(writeStream);

    writeStream.on('finish', () => {
        logger.info('User data back up successfully completed');
    });

    writeStream.on('error', (error) => {
        logger.error(`Backup failed: ${error}`);
    });

    readStream.on('error', (error) => {
        logger.error(`Read stream error: ${error}`);
    });
}

bacUpScript();
