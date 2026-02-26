const express = require('express');
const logger = require('../../services/logger');
const { config } = require('dotenv');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();
config();

const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';

router.post('/v1/logout', authMiddleware, (req, res, nextFunction) => {
    try {
        if (!req.user) {
            return nextFunction(new HttpError('You are not authorizated'));
        }

        res.clearCookie(refreshTokenName, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/',
        });
        logger.info('You has successfully logged out');
        res.status(200).json({ message: 'You has successfully logged out' });
    } catch (error) {
        return nextFunction(new HttpError(error.message, 500));
    }
});

module.exports = router;
