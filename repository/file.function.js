const fs = require('fs');
const path = require('path');
const { config } = require('dotenv');
config();

const databaseFile = process.env.DATABASE_FILE || 'database.json';

async function readDataFromFile() {
    return new Promise((resolve, reject) => {
        let data = '';

        const readStream = fs.createReadStream(
            path.resolve(process.cwd(), 'repository', databaseFile),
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

async function writeDataInFile(data) {
    return new Promise((resolve, reject) => {
        const writeStream = fs.createWriteStream(
            path.resolve(process.cwd(), 'repository', databaseFile),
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

        writeStream.on('finish', () => resolve());
        writeStream.on('error', (error) => reject(error));
    });
}

module.exports = { readDataFromFile, writeDataInFile };
