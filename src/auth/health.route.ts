import express, { NextFunction, type Request, type Response } from 'express';
import packageJsonObject from '../../package.json';
import logger from '../utils/logger';
const router = express.Router();

router.get(
    '/health',
    (req: Request, res: Response, nextFunction: NextFunction) => {
        logger.info(`Health check: ${req.method} ${req.url}`);
        res.status(200).send({ version: `${packageJsonObject.version}` });
    }
);

export default router;
