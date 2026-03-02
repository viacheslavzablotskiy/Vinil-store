import { HttpError } from '../utils/error.instance';
import { login, registration } from './auth.service';
import logger from '../utils/logger';
import { verifyRefreshToken } from '../utils/token.functions';
import { type NextFunction, type Request, type Response } from 'express';
import {
    LoginDataType,
    RegisterDataType,
    User,
} from '../shared/types/user.types';
import { generateAccessToken } from '../utils/token.functions';
import { InnerTokenData } from 'src/shared/types/token.types';
const refreshTokenName = process.env.REFRESH_TOKEN_NAME || 'refreshToken';

export const loginUser = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    const { email, password } = req.body as LoginDataType;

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
export const registerUser = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    const { firstname, lastname, email, password } =
        req.body as RegisterDataType;
    try {
        const registeredUser: User = await registration(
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

export const logoutUser = function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): void {
    try {
        if (!req.user) {
            throw new HttpError('You are not authorizated', 401);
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

export const newToken = function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): void {
    try {
        const refreshToken = req.cookies[refreshTokenName];
        if (!refreshToken) {
            throw new HttpError('Refresh token is missing', 400);
        }
        const refreshTokenData =
            verifyRefreshToken<InnerTokenData>(refreshToken);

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
