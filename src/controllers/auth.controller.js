const HttpError = require('../services/error-service/error.instance');
const { login, registration } = require('../providers/auth.provider');
const logger = require('../services/logger');
const {
    verifyToken,
    generateAccessToken,
} = require('../services/auth-services/token.functions');
const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';

exports.loginUser = async function (req, res, nextFunction) {
    const { email, password } = req.body;

    try {
        const { refreshToken, ...otherData } = await login(email, password);

        logger.info(`${otherData.email} was successfully logged in`);

        res.cookie(refreshTokenName, refreshToken, {
            httpOnly: true,
            secure: true,
            sameSite: 'strict',
            path: '/',
        });

        res.status(200).json(otherData);
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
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
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error)));
    }
};

exports.logoutUser = function (req, res, nextFunction) {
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
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};

exports.newToken = function (req, res, nextFunction) {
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
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};
