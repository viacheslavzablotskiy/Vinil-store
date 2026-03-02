import {
    BadRequestException,
    Injectable,
    NotFoundException,
    UnauthorizedException,
} from '@nestjs/common';
import { TokenService } from './auth.token.service';
import { LoginBodyDto, LoginResponseDto } from '../validators/login.dto';
import {
    RegisterBodyDto,
    RegisterResponseDto,
} from '../validators/register.dto';
import { NewTokenResponseDto } from '../validators/new_token.dto';
import { Database } from 'src/shared/types/database.types';
import {
    readDataFromFile,
    writeDataInFile,
} from 'src/shared/repository/file.function';
import { User } from 'src/shared/types/user.types';
import {
    comparePasswords,
    getHashedPassword,
} from 'src/shared/utils/hashed.functions';
import { v4 as uuidv4 } from 'uuid';
import { InnerTokenData } from 'src/shared/types/token.types';

@Injectable()
export class AuthService {
    constructor(private readonly tokenService: TokenService) {}

    async login(
        data: LoginBodyDto
    ): Promise<LoginResponseDto & { refreshToken: string }> {
        const database: Database = await readDataFromFile();

        const currentUser: User | undefined = database.users.find(
            (user) => user.email === data.email
        );
        if (!currentUser)
            throw new NotFoundException(
                `User with this email'${data.email}' does not exist`
            );

        const isMatch = await comparePasswords(
            data.password,
            currentUser.password
        );
        if (!isMatch)
            throw new BadRequestException('Invalid password or email');

        const [accessToken, refreshToken] = await Promise.all([
            this.tokenService.generateAccessToken({
                id: currentUser.id,
                email: currentUser.email,
            }),
            this.tokenService.generateRefreshToken({
                id: currentUser.id,
                email: currentUser.email,
            }),
        ]);

        return {
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
            refreshToken: refreshToken,
            accessToken: accessToken,
        };
    }

    async register(data: RegisterBodyDto): Promise<RegisterResponseDto> {
        const database: Database = await readDataFromFile();

        if (database.users.some((user) => user.email === data.email)) {
            throw new BadRequestException(
                `User with this email '${data.email}' already exists`
            );
        }

        const hashedPassword: string = await getHashedPassword(data.password);
        const newUser: User = {
            id: uuidv4(),
            firstname: data.firstname,
            lastname: data.lastname,
            email: data.email,
            password: hashedPassword,
        };
        database.users.push(newUser);
        await writeDataInFile(database);
        return {
            firstname: newUser.firstname,
            lastname: newUser.lastname,
            email: newUser.email,
        };
    }

    async newToken(refreshToken: string): Promise<NewTokenResponseDto> {
        if (!refreshToken)
            throw new UnauthorizedException('Refresh token missing');
        const tokenData =
            await this.tokenService.getTokenDataFromRefreshToken<InnerTokenData>(
                refreshToken
            );
        const newAccessToken =
            await this.tokenService.generateAccessToken(tokenData);
        return {
            accessToken: newAccessToken,
        };
    }
}
