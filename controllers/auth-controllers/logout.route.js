const express = require('express');
const logger = require('../../services/logger');
const { config } = require('dotenv');
const authMiddware = require('../../services/auth-services/auth.middleware');
const router = express.Router();
config();

const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';

router.post('/v1/logout', authMiddware, (req, res, nextFunction) => {
    try {
        if (!req.user) {
            const error = new Error('You are not authorizated');
            error.status = 400;
            return nextFunction(error);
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
        error.status = 500;
        return nextFunction(error);
    }
});

module.exports = router;
