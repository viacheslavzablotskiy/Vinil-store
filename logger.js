const { createLogger, format, transports } = require('winston');
const { config } = require('dotenv');
config();

const logLevel = process.env.LOG_LEVEL || 'info';
const logFileName = process.env.LOG_FILENAME || 'project.log';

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

module.exports = logger;
