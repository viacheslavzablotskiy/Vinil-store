import { InnerTokenData, InnerUser } from './request.user';

declare module 'express-serve-static-core' {
    interface Request {
        user: InnerTokenData | InnerUser;
    }
}
