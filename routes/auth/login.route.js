const express = require('express');
const logger = require('../../utils/logger');
const { readDataFromFile } = require('../../utils/file.function');
const {
    generateRefreshToken,
    generateAccessToken,
} = require('../../utils/token.functions');
const { comaprePasswords } = require('../../utils/hashed.functions');
const { config } = require('dotenv');
const router = express.Router();
config();

const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';

/**
 * @swagger
 * /login:
 *   post:
 *     summary: Login user
 *     tags:
 *       - Auth
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "zlava.mag@gmail.com"
 *               password:
 *                 type: string
 *                 format: password
 *                 example: "11111111"
 *     responses:
 *       200:
 *         description: User has successfully logged in
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     firstname:
 *                       type: string
 *                       example: "Zlava"
 *                     lastname:
 *                       type: string
 *                       example: "Zablotski"
 *                     email:
 *                       type: string
 *                       format: email
 *                       example: "zlava.mag@gmail.com"
 *                 accessToken:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *
 *       400:
 *         description: Invalid credentials or missing fields
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               missingFields:
 *                 value:
 *                   message: "All fields are required"
 *               missingUser:
 *                 value:
 *                   message: "User with email 'zlava.mag@gmail.com' does not exist"
 *               invalidPassword:
 *                 value:
 *                   message: "Incorrect password or email"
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
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        logger.error('All fields are required');
        return res.status(400).json({ message: 'All fields are required' });
    }

    try {
        const database = await readDataFromFile();
        const currentUser = database.users.find((user) => user.email === email);

        if (!currentUser) {
            logger.error(`User with email '${email}' does not exist`);
            return res.status(400).json({
                message: `User with email '${email}' does not exist`,
            });
        }
        const isMatch = await comaprePasswords(password, currentUser.password);
        if (!isMatch) {
            logger.warn(`Failed login attempt for email: ${email}`);
            return res
                .status(400)
                .json({ message: 'Incorrect password or email' });
        }

        const [accessToken, refreshToken] = await Promise.all([
            generateAccessToken({
                id: currentUser.id,
                email: currentUser.email,
            }),
            generateRefreshToken({
                id: currentUser.id,
                email: currentUser.email,
            }),
        ]);

        logger.info(`${currentUser.email} was successfully logged in`);

        res.cookie(refreshTokenName, refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/',
        });

        res.status(200).json({
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
            accessToken: accessToken,
        });
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
