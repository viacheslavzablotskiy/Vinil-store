import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Observable } from 'rxjs';
import { TokenService } from '../providers/auth.token.service';
import { Request } from 'express';
import { InnerTokenData } from 'src/shared/types/request.user';

@Injectable()
export class OptionalAuthGuard implements CanActivate {
    constructor(private readonly tokenService: TokenService) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const request = context.switchToHttp().getRequest<Request>();
        const authHeaders = request.headers.authorization;
        console.log(authHeaders);

        if (!authHeaders) {
            request.user = undefined as any;
            return true;
        }

        const token = authHeaders.split(' ')[1];

        try {
            const tokenData =
                await this.tokenService.getTokenDataFromAccessToken<InnerTokenData>(
                    token
                );
            request.user = tokenData;
            return true;
        } catch (error) {
            request.user = undefined as any;
            return true;
        }
    }
}
