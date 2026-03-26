import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Strategy, StrategyOptions, Profile } from 'passport-google-oauth20';
import { InnerUser } from 'src/shared/types/request.user';

@Injectable()
export class GoogleStrategy extends PassportStrategy(Strategy, 'google') {
    constructor(private readonly configureService: ConfigService) {
        super({
            clientID: configureService.get<string>('CLIENT_ID'),
            clientSecret: configureService.get<string>('CLIENT_SECRET'),
            callbackURL: configureService.get<string>('GOOGLE_CALLBACK_URL'),
            scope: ['email', 'profile'],
        } as StrategyOptions);
    }

    async validate(
        _: string,
        __: string,
        profile: Profile
    ): Promise<InnerUser> {
        return {
            googleId: profile.id,
            email: profile.emails?.[0]?.value ?? null,
            firstname: profile.name?.givenName ?? null,
            lastname: profile.name?.familyName ?? null,
            avatar: profile.photos?.[0]?.value ?? null,
        };
    }
}
