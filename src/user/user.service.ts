import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { GetProfileResponseDto } from './validators/get.profile.dto';
import {
    UpdateProfilBodyDto,
    UpdateProfileResponseDto,
} from './validators/update.profile.dto';
import { myEmitter } from 'src/shared/utils/event.email';
import { ConfigService } from '@nestjs/config';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './user.entity';
import { DataSource, Repository } from 'typeorm';

export type CustomEndpointDataType = {
    firstname: string;
    lastname: string;
    email: string;

    title: string | null;
    description: string | null;
    createdAt: Date | null;

    likeCount: number;
};

@Injectable()
export class UserService {
    constructor(
        private readonly configService: ConfigService,
        @InjectRepository(UserEntity)
        private readonly repositoryUser: Repository<UserEntity>,
        private readonly dataSource: DataSource
    ) {}

    async getUserById(userId: string): Promise<GetProfileResponseDto> {
        const currentUser = await this.repositoryUser.findOneBy({
            id: userId,
        });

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
        const { userId, ...otherData } = data;

        const currentUser = await this.repositoryUser.preload({
            id: userId,
            ...otherData,
        });

        if (!currentUser) {
            throw new BadRequestException('Invalid data');
        }

        myEmitter.emit(
            this.configService.get<string>('EMAIL_CHANNEL_NAME', ''),
            currentUser
        );
        await this.repositoryUser.save(currentUser);

        return {
            firstname: currentUser.firstname,
            lastname: currentUser.lastname,
            email: currentUser.email,
        };
    }

    async getUserWithHisFirstPost(): Promise<CustomEndpointDataType[]> {
        const sqlRequest = `SELECT u.firstname, u.lastname, u.email, p.title, p.description, p.createdAt, COUNT(l.id) as likeCount FROM
        user_entity u LEFT JOIN post_entity p ON p.id = (
        SELECT p2.id FROM post_entity p2 WHERE p2.userId = u.id ORDER BY p2.createdAt DESC   LIMIT 1)
        LEFT JOIN like_entity l ON l.postId = p.id GROUP BY p.id, u.id`;

        const data: CustomEndpointDataType[] =
            await this.dataSource.query(sqlRequest);

        return data;
    }
}
