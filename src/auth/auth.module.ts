import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { StringValue } from 'ms';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UserEntity } from 'src/user/user.entity';
import { AuthService } from './providers/auth.service';
import { TokenService } from './providers/auth.token.service';
import { GoogleStrategy } from './google.strategy';
import { JwtAuthGuard } from './guards/auth.guard';
import { CommonModule } from 'src/common/common.module';
import { VinylRecordEntity } from 'src/record/record.entity';
import { OptionalAuthGuard } from './guards/optional.auth.guard';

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
        TypeOrmModule.forFeature([UserEntity, VinylRecordEntity]),
        CommonModule,
    ],

    controllers: [AuthController],
    providers: [
        AuthService,
        TokenService,
        GoogleStrategy,
        JwtAuthGuard,
        OptionalAuthGuard,
    ],
    exports: [JwtAuthGuard, TokenService, OptionalAuthGuard],
})
export class AuthModule {}
