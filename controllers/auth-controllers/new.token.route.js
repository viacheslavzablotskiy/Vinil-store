const express = require('express');
const { config } = require('dotenv');
const logger = require('../../services/logger');
const {
    verifyToken,
    generateAccessToken,
} = require('../../services/auth-services/token.functions');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();
config();

const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';

router.post('/v1/new_token', async (req, res, nextFunction) => {
    try {
        const refreshToken = req.cookies[refreshTokenName];
        if (!refreshToken) {
            return nextFunction(new HttpError('Refresh token is missing'));
        }
        const refreshTokenData = verifyToken(refreshToken);

        const newAccessToken = generateAccessToken({
            id: refreshTokenData.id,
            email: refreshTokenData.email,
        });

        logger.info('New access token was successfully created');
        res.status(201).json({ accessToken: newAccessToken });
    } catch (error) {
        return nextFunction(new HttpError(error.message, 500));
    }
});

module.exports = router;
