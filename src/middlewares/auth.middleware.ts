import { InnerTokenData } from '../shared/types/token.types';
import { HttpError } from '../utils/error.instance';
import { verifyAccessToken } from '../utils/token.functions';
import { type Request, type Response, type NextFunction } from 'express';

export function authMiddleware(
    req: Request,
    res: Response,
    nextFunction: NextFunction
): void {
    try {
        const authHeaders = req.headers.authorization;
        if (!authHeaders || !authHeaders.startsWith('Bearer ')) {
            return nextFunction(new HttpError('Not authorized', 401));
        }

        const token = authHeaders.split(' ')[1];
        const tokenData = verifyAccessToken<InnerTokenData>(token);
        req.user = {
            id: tokenData.id,
            email: tokenData.email,
        };

        nextFunction();
    } catch (error) {
        nextFunction(error);
    }
}
