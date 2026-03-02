import { validationResult } from 'express-validator';
import { type Request, type Response, NextFunction } from 'express';
import { HttpError } from '../utils/error.instance';

export function validateRequest(
    req: Request,
    res: Response,
    nextFunction: NextFunction
): void {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const message = errors
            .array()
            .map((err) => `${err.type}: ${err.msg}`)
            .join(', ');
        return nextFunction(new HttpError(message, 400));
    }

    nextFunction();
}
