import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UserEntity } from './user.entity';
import { Repository } from 'typeorm';
import { PurchaseEntity } from 'src/purchase/purchase.entity';
import { ReviewEntity } from 'src/review/review.entity';
import { UserResponseDto } from './validators/get.users.dto';
import { S3Service } from 'src/common/s3.service';
import {
    UpdateUserDto,
    UpdateUserResponseDto,
} from './validators/edit.user.dto';
import { InnerTokenData } from 'src/shared/types/request.user';

@Injectable()
export class UserService {
    constructor(
        @InjectRepository(UserEntity)
        private readonly repositoryUser: Repository<UserEntity>,
        @InjectRepository(PurchaseEntity)
        private readonly repositoryPurchase: Repository<PurchaseEntity>,
        @InjectRepository(ReviewEntity)
        private readonly repositoryReview: Repository<ReviewEntity>,
        private readonly s3Service: S3Service
    ) {}

    async getUserById(userId: string): Promise<UserResponseDto> {
        const currentUser = await this.repositoryUser.findOneBy({ id: userId });
        if (!currentUser)
            throw new NotFoundException(
                `User with this id '${userId}' does not exist`
            );
        const reviews = await this.repositoryReview.findBy({ userId: userId });
        const purchases = await this.repositoryPurchase.findBy({
            userId: userId,
        });
        return {
            lastname: currentUser.lastname,
            firstname: currentUser.firstname,
            avatar: await this.s3Service.getSignUrl(currentUser.avatar),
            birthday: currentUser.birthday,
            reviews,
            purchases,
        };
    }

    async updateUser(
        data: UpdateUserDto & { userId: string; image?: Express.Multer.File },
        currentUser: InnerTokenData
    ): Promise<UpdateUserResponseDto> {
        const { userId, image, ...otherData } = data;
        if (userId !== currentUser.id && currentUser.role === 'USER') {
            throw new BadRequestException('You cant update another profile');
        }

        const updateData: any = {
            id: userId,
        };
        if (otherData.lastname) updateData.lastname = otherData.lastname;
        if (otherData.firstname) updateData.firstname = otherData.firstname;
        if (otherData.birthday) updateData.birthday = otherData.birthday;
        if (image) updateData.avatar = await this.s3Service.uploadFile(image);
        const updatedUser = await this.repositoryUser.preload(updateData);
        if (!updatedUser) throw new BadRequestException('Data is not valid');

        await this.repositoryUser.save(updatedUser);
        return {
            ...updatedUser,
            avatar: await this.s3Service.getSignUrl(updatedUser.avatar),
            birthday: updatedUser.birthday,
        };
    }

    async deleteUser(
        userId: string,
        currentUser: InnerTokenData
    ): Promise<void> {
        if (userId !== currentUser.id && currentUser.role === 'USER') {
            throw new BadRequestException('You cant delete another profile');
        }
        await this.repositoryUser.delete({ id: userId });
    }
}
