const express = require('express');
const logger = require('../../services/logger');
const { readDataFromFile } = require('../../repository/file.function');
const {
    generateRefreshToken,
    generateAccessToken,
} = require('../../services/auth-services/token.functions');
const {
    comparePasswords,
} = require('../../services/auth-services/hashed.functions');
const validateRequest = require('../../services/validate-service//validate.middleware');
const {
    loginBodyDTO,
} = require('../../validators/auth-validators/login.validator');
const { config } = require('dotenv');
const router = express.Router();
config();

const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';

router.post(
    '/v1/login',
    loginBodyDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { email, password } = req.body;

        if (!email || !password) {
            const error = new Error('All fields are required');
            error.status = 400;
            return nextFunction(error);
        }

        try {
            const database = await readDataFromFile();

            const currentUser = database.users.find(
                (user) => user.email === email
            );

            if (!currentUser) {
                const error = new Error(
                    `User with email '${email}' does not exist`
                );
                error.status = 400;
                return nextFunction(error);
            }
            const isMatch = await comparePasswords(
                password,
                currentUser.password
            );
            if (!isMatch) {
                const error = new Error(
                    `Failed login attempt for email: ${email}`
                );
                error.status = 400;
                return nextFunction(error);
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
            error.status = 500;
            return nextFunction(error);
        }
    }
);

module.exports = router;
