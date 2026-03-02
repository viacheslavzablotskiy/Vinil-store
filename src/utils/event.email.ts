import EventEmitter from 'node:events';
import { config } from 'dotenv';
import logger from './logger';
import nodemailer, { Transporter } from 'nodemailer';
import SMTPTransport from 'nodemailer/lib/smtp-transport';
import { type User } from '../shared/types/user.types';
config();

const emailChannelName: string =
    process.env.EMAIL_CHANNEL_NAME || 'profileUpdated';
const user = process.env.SMTP_USER;
const pass = process.env.SMTP_PASS;
if (!user || !pass)
    throw new Error('You dont provide the email or app password');
const myEmitter = new EventEmitter();

const transporter: Transporter<SMTPTransport.SentMessageInfo> =
    nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || '587',
        secure: false,
        auth: {
            user: user,
            pass: pass,
        },
    } as SMTPTransport.Options);

myEmitter.on(emailChannelName, async (userData: User) => {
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
        if (error instanceof Error) {
            logger.error(`Email sending failed: ${error.message}`);
        } else {
            logger.error(`Email sending failed: ${String(error)}`);
        }
    }
});

export default myEmitter;
