import * as jwtToken from 'jsonwebtoken';
import { User } from '../shared/types/user.types';
import { config } from 'dotenv';
import { StringValue } from 'ms';
config();

const jwtSecretAccessToken: string = process.env.JWT_ACCESS_SECRET || '';
const jwtSecretRefreshToken: string = process.env.JWT_REFRESH_SECRET || '';
const jwtAccessExpircesIn: StringValue = (process.env.JWT_EXPIRES_IN ||
    '1d') as StringValue;
const refreshJwtExpiresIn: StringValue = (process.env.JWT_REFRESH_EXPIRES_IN ||
    '7d') as StringValue;

export function generateAccessToken(user: Pick<User, 'id' | 'email'>): string {
    const token = jwtToken.sign(
        { id: user.id, email: user.email },
        jwtSecretAccessToken,
        {
            expiresIn: jwtAccessExpircesIn,
        }
    );
    return token;
}

export function generateRefreshToken(user: Pick<User, 'id' | 'email'>): string {
    const token = jwtToken.sign(
        { id: user.id, email: user.email },
        jwtSecretRefreshToken,
        {
            expiresIn: refreshJwtExpiresIn,
        }
    );
    return token;
}

export function verifyRefreshToken<T>(refreshToken: string): T {
    const userData = jwtToken.verify(refreshToken, jwtSecretRefreshToken) as T;
    return userData;
}

export function verifyAccessToken<T>(accessToken: string): T {
    const userData = jwtToken.verify(accessToken, jwtSecretAccessToken) as T;
    return userData;
}
