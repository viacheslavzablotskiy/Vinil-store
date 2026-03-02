import logger from '../utils/logger';
import { HttpError } from '../utils/error.instance';
import { type Request, type Response, type NextFunction } from 'express';

export function errorHandler(
    err: unknown,
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Response | void {
    if (err instanceof HttpError) {
        logger.info(err);
        return res.status(err.status).json({ message: err.message });
    }

    const status = 500;
    const message = err instanceof Error ? err.message : 'Unkown server error';

    logger.error(message);

    return res.status(status).json({
        message: message,
    });
}
