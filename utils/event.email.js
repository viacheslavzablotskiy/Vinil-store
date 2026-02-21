const EventEmitter = require('events');
const { config } = require('dotenv');
const logger = require('./logger');
config();

const emailChannelName = process.env.EMAIL_CHANNEL_NAME || 'profileUpdated';
const myEmitter = new EventEmitter();

myEmitter.on(emailChannelName, (userData) => {
    logger.info(`Email notification sent to ${userData.email}`);
});

module.exports = myEmitter;
