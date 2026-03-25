import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { type Request, type Response } from 'express';
import logger from '../utils/logger';
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
    catch(exception: unknown, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const req = ctx.getRequest<Request>();
        const res = ctx.getResponse<Response>();
        if (exception instanceof HttpException) {
            const getResponse = exception.getResponse();
            const status = exception.getStatus();
            const normalizedResponse =
                typeof getResponse === 'string'
                    ? { message: getResponse }
                    : (getResponse as Record<string, any>);
            logger.error(
                `${exception.message} : ${normalizedResponse.message}`
            );
            return res.status(status).json({
                status: status,
                timestamp: new Date().toISOString(),
                path: req.path,
                ...normalizedResponse,
            });
        }
        logger.error(exception);
        res.status(HttpStatus.INTERNAL_SERVER_ERROR).json({
            status: HttpStatus.INTERNAL_SERVER_ERROR,
            path: req.path,
            message: 'Internal Server Error',
            timestamp: new Date().toISOString(),
        });
    }
}
