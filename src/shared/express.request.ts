import { InnerTokenData } from './types/token.types';

declare module 'express-serve-static-core' {
    interface Request {
        user: InnerTokenData;
    } // to type req.user
}
