const express = require('express');
const logger = require('../../utils/logger');
const { config } = require('dotenv');
const authMiddware = require('../../utils/auth.middware');
const router = express.Router();
config();

const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';

/**
 * @swagger
 * /logout:
 *   post:
 *     summary: Logout user and clear refresh token cookie
 *     tags:
 *       - Auth
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User has successfully logged out
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You have successfully logged out"
 *
 *       400:
 *         description: User is not authorized
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             example:
 *               message: "You are not authorized"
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
router.post('/logout', authMiddware, (req, res) => {
    try {
        if (!req.user) {
            logger.error('You are not authorizated');
            return res
                .status(400)
                .json({ message: 'You are not authorizated' });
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
        logger.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
