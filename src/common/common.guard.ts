import {
    CanActivate,
    ExecutionContext,
    ForbiddenException,
    Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { Roles } from './common.decorator';
import { type Request } from 'express';
import { InnerTokenData } from 'src/shared/types/request.user';

@Injectable()
export class RolesGuards implements CanActivate {
    constructor(private readonly reflector: Reflector) {}

    canActivate(
        context: ExecutionContext
    ): boolean | Promise<boolean> | Observable<boolean> {
        const roles = this.reflector.getAllAndOverride(Roles, [
            context.getHandler(),
            context.getClass(),
        ]);
        console.log(roles);

        if (!roles) return true;

        const req = context.switchToHttp().getRequest<Request>();
        const userData = req.user as InnerTokenData;
        console.log(userData);

        if (!userData || !roles.includes(userData.role)) {
            throw new ForbiddenException(
                'You dont have permission to make this action'
            );
        }
        return true;
    }
}
