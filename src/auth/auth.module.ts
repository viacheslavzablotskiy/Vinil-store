import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { type StringValue } from 'ms';
import { AuthController } from './auth.controller';
import { AuthGuard } from './auth.guard';
import { AuthService } from './providers/auth.service';
import { TokenService } from './providers/auth.token.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/user/user.entity';

@Module({
    imports: [
        JwtModule.registerAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                secret: config.get<string>('JWT_ACCESS_SECRET', ''),
                signOptions: {
                    expiresIn: config.get<StringValue>(
                        'JWT_EXPIRES_IN_ACCESS_TOKEN',
                        '15m'
                    ),
                },
            }),
        }),
        TypeOrmModule.forFeature([UserEntity]),
    ],
    providers: [AuthService, TokenService, AuthGuard],
    controllers: [AuthController],
    exports: [AuthGuard, TokenService],
})
export class AuthModule {}
