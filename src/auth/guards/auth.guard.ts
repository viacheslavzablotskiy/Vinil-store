import {
    CanActivate,
    ExecutionContext,
    Injectable,
    UnauthorizedException,
} from '@nestjs/common';
import { type Request } from 'express';
import { TokenService } from '../providers/auth.token.service';
import { InnerTokenData } from 'src/shared/types/request.user';
@Injectable()
export class JwtAuthGuard implements CanActivate {
    constructor(private readonly tokenService: TokenService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const ctx = context.switchToHttp();
        const req = ctx.getRequest<Request>();

        const authHeaders = req.headers.authorization;
        if (!authHeaders) {
            throw new UnauthorizedException('Token does not exist');
        }
        const token = authHeaders.split(' ')[1];
        if (!token) {
            throw new UnauthorizedException('Token is not valid');
        }
        try {
            const tokenData =
                await this.tokenService.getTokenDataFromAccessToken<InnerTokenData>(
                    token
                );
            req.user = tokenData;
            console.log(req.user);

            return true;
        } catch (error) {
            throw new UnauthorizedException('Token is not valid or expired');
        }
    }
}
