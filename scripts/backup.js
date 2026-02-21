const fs = require('fs');
const logger = require('../utils/logger');
const { config } = require('dotenv');
config();

const databaseFile = process.env.DATABASE_FILE || 'database.json';
const reserveDatabaseFile =
    process.env.RESERVE_DATABASE_FILE || 'reserve.database.json';

function bacUpScript() {
    const readStream = fs.createReadStream(databaseFile, { encoding: 'utf-8' });
    const writeStream = fs.createWriteStream(reserveDatabaseFile);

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
