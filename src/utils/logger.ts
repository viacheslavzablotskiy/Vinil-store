import { createLogger, format, transports } from 'winston';
import { config } from 'dotenv';
config();

const logLevel: string = process.env.LOG_LEVEL || 'info';
const logFileName: string = process.env.LOG_FILENAME || 'project.log';

const logger = createLogger({
    level: logLevel,
    format: format.combine(
        format.timestamp(),
        format.printf(({ timestamp, level, message }) => {
            return `${timestamp}: ${level.toUpperCase()} ${message}`;
        })
    ),
    transports: [
        new transports.Console(),
        new transports.File({ filename: logFileName }),
    ],
});

export default logger;
