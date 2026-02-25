const EventEmitter = require('events');
const { config } = require('dotenv');
const logger = require('../logger');
const nodemailer = require('nodemailer');
config();

const emailChannelName = process.env.EMAIL_CHANNEL_NAME || 'profileUpdated';
const myEmitter = new EventEmitter();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: process.env.SMTP_PORT || '587',
    secure: false,
    auth: {
        user: process.env.SMTP_USER || 'zlava.mag@gmail.com',
        pass: process.env.SMTP_PASS || '',
    },
});

myEmitter.on(emailChannelName, async (userData) => {
    try {
        logger.info(`Email notification sent to ${userData.email}`);
        await transporter.sendMail({
            from: `${process.env.SMTP_USER || 'zlava.mag@gmail.com'}`,
            to: userData.email,
            subject: `Hello ${userData.email}`,
            html: `<h1>${userData.email}'s profile was successfully updated</h1>`,
        });
        logger.info(`Email successfully sent to ${userData.email}`);
    } catch (error) {
        logger.error(`Email sending failed: ${error.message}`);
    }
});

module.exports = myEmitter;
