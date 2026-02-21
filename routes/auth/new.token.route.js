const express = require('express');
const { config } = require('dotenv');
const logger = require('../../utils/logger');
const {
    verifyToken,
    generateAccessToken,
} = require('../../utils/token.functions');
const router = express.Router();
config();

const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';
/**
 * @swagger
 * /new_token:
 *   post:
 *     summary: Creation of a new access token using a valid refresh token
 *     tags:
 *       - Auth
 *     responses:
 *       201:
 *         description: New access token was successfully created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 accessToken:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *
 *       400:
 *         description: Missing authorization or invalid refresh token
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               noAuth:
 *                 value:
 *                   message: "Refresh token is missing"
 *
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             example:
 *               message: "Server error"
 */
router.post('/new_token', async (req, res) => {
    try {
        const refreshToken = req.cookies[refreshTokenName];
        if (!refreshToken) {
            logger.error('Refresh token is missing');
            return res
                .status(400)
                .json({ message: 'Refresh token is missing' });
        }
        const refreshTokenData = verifyToken(refreshToken);

        const newAccessToken = generateAccessToken({
            id: refreshTokenData.id,
            email: refreshTokenData.email,
        });

        logger.info('New access token was successfully created');
        res.status(201).json({ accessToken: newAccessToken });
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Server error ' });
    }
});

module.exports = router;
