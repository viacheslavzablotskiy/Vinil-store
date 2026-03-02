import { Injectable, NotFoundException } from '@nestjs/common';
import { GetProfileResponseDto } from './validators/get.profile.dto';
import { Database } from 'src/shared/types/database.types';
import {
    readDataFromFile,
    writeDataInFile,
} from 'src/shared/repository/file.function';
import { User } from 'src/shared/types/user.types';
import {
    UpdateProfilBodyDto,
    UpdateProfileResponseDto,
} from './validators/update.profile.dto';
import myEmitter from 'src/shared/utils/event.email';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class UserService {
    constructor(private readonly configService: ConfigService) {}

    async getUserById(userId: string): Promise<GetProfileResponseDto> {
        const database: Database = await readDataFromFile();
        const currentUser: User | undefined = database.users.find(
            (user) => user.id === userId
        );
        if (!currentUser) {
            throw new NotFoundException(
                `User with id '${userId}' does not exist`
            );
        }

        return {
            firstname: currentUser.firstname,
            lastname: currentUser.lastname,
            email: currentUser.email,
        };
    }

    async updateMyProfile(
        data: UpdateProfilBodyDto & { userId: string }
    ): Promise<UpdateProfileResponseDto> {
        const database: Database = await readDataFromFile();
        const currentUser: User | undefined = database.users.find(
            (user) => user.id === data.userId
        );

        if (!currentUser)
            throw new NotFoundException(
                `User with id '${data.userId}' does not exist`
            );
        if (data.firstname) currentUser.firstname = data.firstname;
        if (data.lastname) currentUser.lastname = data.lastname;

        await writeDataInFile(database);

        myEmitter.emit(
            this.configService.get<string>('EMAIL_CHANNEL_NAME', ''),
            currentUser
        );

        return {
            firstname: currentUser.firstname,
            lastname: currentUser.lastname,
            email: currentUser.email,
        };
    }
}
