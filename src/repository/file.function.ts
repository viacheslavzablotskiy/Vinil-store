import fs from 'fs';
import path from 'path';
import { config } from 'dotenv';
import { Database } from '../shared/types/database.types';
import logger from '../utils/logger';
config();

const databaseFile: string = process.env.DATABASE_FILE || 'database.json';

export async function readDataFromFile(): Promise<Database> {
    return new Promise((resolve, reject) => {
        let data = '';

        const readStream = fs.createReadStream(
            path.resolve(process.cwd(), databaseFile),
            {
                encoding: 'utf-8',
            }
        );

        readStream.on('data', (chunk) => {
            data += chunk;
        });

        readStream.on('end', () => {
            try {
                resolve(JSON.parse(data));
            } catch (error) {
                reject(error);
            }
        });

        readStream.on('error', (error) => {
            reject(error);
        });
    });
}

export async function writeDataInFile(data: Database): Promise<void> {
    return new Promise((resolve, reject) => {
        const writeStream = fs.createWriteStream(
            path.resolve(process.cwd(), databaseFile),
            {
                encoding: 'utf-8',
            }
        );

        const parsedData = JSON.stringify(data, null, 2);

        writeStream.write(parsedData, (error) => {
            if (error) {
                reject(error);
                return;
            }
            writeStream.end();
        });

        writeStream.on('finish', () => {
            logger.info('Database was successfully updated');
            resolve();
        });
        writeStream.on('error', (error: Error) => reject(error));
    });
}
