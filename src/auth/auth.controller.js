const HttpError = require('../utils/error.instance');
const { login, registration } = require('./auth.service');
const logger = require('../utils/logger');
const {
    verifyToken,
    generateAccessToken,
} = require('../utils/token.functions');
const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';

exports.loginUser = async function (req, res, nextFunction) {
    const { email, password } = req.body;

    try {
        const { refreshToken, ...otherData } = await login(email, password);

        logger.info(`${otherData.user.email} was successfully logged in`);

        res.cookie(refreshTokenName, refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/',
        });

        res.status(200).json(otherData);
    } catch (error) {
        return nextFunction(error);
    }
};

exports.registerUser = async function (req, res, nextFunction) {
    const { firstname, lastname, email, password } = req.body;
    try {
        const registeredUser = await registration(
            firstname,
            lastname,
            email,
            password
        );
        logger.info(
            `User was '${registeredUser.firstname} ${registeredUser.lastname}' successfully created `
        );
        res.status(201).json({
            message: `User was '${registeredUser.firstname} ${registeredUser.lastname}' successfully created `,
        });
    } catch (error) {
        return nextFunction(error);
    }
};

exports.logoutUser = function (req, res, nextFunction) {
    try {
        if (!req.user) {
            return nextFunction(new HttpError('You are not authorizated', 401));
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
        return nextFunction(error);
    }
};

exports.newToken = function (req, res, nextFunction) {
    try {
        const refreshToken = req.cookies[refreshTokenName];
        if (!refreshToken) {
            return nextFunction(new HttpError('Refresh token is missing', 400));
        }
        const refreshTokenData = verifyToken(refreshToken);

        const newAccessToken = generateAccessToken({
            id: refreshTokenData.id,
            email: refreshTokenData.email,
        });
        logger.info('New access token was successfully created');
        res.status(201).json({ accessToken: newAccessToken });
    } catch (error) {
        return nextFunction(error);
    }
};
