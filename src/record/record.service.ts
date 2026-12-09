import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { VinylRecordEntity } from './record.entity';
import { Like, Repository } from 'typeorm';
import { DataSource } from 'typeorm';
import {
    GetRecordsQuery,
    ResponseGetRecordDto,
} from './validators/get.records.dto';
import { S3Service } from 'src/common/s3.service';
import {
    CreateRecordDto,
    ResponseCreateRecordDto,
} from './validators/create.record.dto';
import { UserEntity } from 'src/user/user.entity';
import {
    ResponseUpdateRecordDto,
    UpdateRecordDto,
} from './validators/update.record.dto';

export type SQLRecordData = {
    price: number;
    image: string | null;
    name: string;
    description: string;
    recordAuthorName: string;

    comment: string;
    score: number;
    reviewAuthorName: string;

    avgScore: number;
};

export type SQLRecordsData = SQLRecordData[];

@Injectable()
export class VinylRecordService {
    constructor(
        @InjectRepository(VinylRecordEntity)
        private readonly repositoryRecord: Repository<VinylRecordEntity>,
        @InjectRepository(UserEntity)
        private readonly repositoryUser: Repository<UserEntity>,
        private readonly dataSource: DataSource,
        private readonly s3Service: S3Service
    ) {}

    async getVinylRecords(
        query: GetRecordsQuery
    ): Promise<ResponseGetRecordDto[]> {
        const offset = (query.page - 1) * query.limit;

        const sortColumnMap: Record<string, string> = {
            price: 'v.price',
            name: 'v.name',
            authorName: 'u.firstname',
        };
        const orderBy = sortColumnMap[query.sortColumn ?? 'price'];
        const orderDeriction = `${query.sortOrder ?? 'DESC'}`;

        const sql = `SELECT 
        v.id,
        v.price, 
        v.name,
        v.description,
        v.image,
        u.firstname as recordAuthorName,

        r.comment,
        r.score,
        ru.firstname AS reviewAuthorName,

        COALESCE(avgScores.avgScore, 0) AS avqScore

        FROM vinyl_record_entity v
        LEFT JOIN user_entity u ON u.id = v.userId
        LEFT JOIN LATERAL (SELECT r2.* FROM review_entity r2 WHERE r2.vinylId = v.id ORDER BY r2.createdAt LIMIT 1) r ON TRUE
        LEFT JOIN user_entity ru ON ru.id = r.userId    
        LEFT JOIN (SELECT vinylId, AVG(score) as avgScore FROM review_entity GROUP BY vinylId) avgScores ON avgScores.vinylId = v.id 
        WHERE (? IS NULL OR v.name LIKE CONCAT('%', ? ,'%')) AND (? IS NULL OR u.firstname LIKE CONCAT('%', ? ,'%'))
        ORDER BY ${orderBy} ${orderDeriction}
        LIMIT ? OFFSET ?
        `;

        const records: SQLRecordsData = await this.dataSource.query(sql, [
            query.name,
            query.name,
            query.authorName,
            query.authorName,
            Number(query.limit),
            offset,
        ]);

        const response = await Promise.all(
            records.map(async (record) => {
                const data: ResponseGetRecordDto = {
                    ...record,
                    image: record.image
                        ? await this.s3Service.getSignUrl(record.image)
                        : null,
                };
                return data;
            })
        );

        return response;
    }

    async getRecrodById(vinylId: string): Promise<ResponseGetRecordDto> {
        const sql = `SELECT 
        v.price, 
        v.name,
        v.description,
        v.image,
        vu.firstname AS recordAuthorName,

        r.comment,
        r.score,
        ru.firstname AS reviewAuthorName,

        COALESCE(AVG(r3.score)) AS avgScore

        FROM vinyl_record_entity v
        LEFT JOIN LATERAL (SELECT r2.* FROM review_entity r2 WHERE r2.vinylId = v.id ORDER BY r2.createdAt LIMIT 1) r ON TRUE
        
        LEFT JOIN user_entity vu ON vu.id = v.userId 
        LEFT JOIN user_entity ru ON ru.id = r.userId
        LEFT JOIN review_entity r3 ON r3.vinylId = v.id
        WHERE v.id = ?
        GROUP BY r.id, v.id
        `;

        const record: SQLRecordsData = await this.dataSource.query(sql, [
            vinylId,
        ]);

        if (!record[0]) {
            throw new NotFoundException(
                `Record with id '${vinylId}' does not exist`
            );
        }

        record[0].image = record[0].image
            ? await this.s3Service.getSignUrl(record[0].image)
            : null;

        return record[0];
    }

    async createVinylRecord(
        data: CreateRecordDto & {
            userId: string;
            image?: Express.Multer.File;
        }
    ): Promise<ResponseCreateRecordDto> {
        const { userId, image, ...otherData } = data;

        const key = data.image
            ? await this.s3Service.uploadFile(data.image)
            : undefined;
        const currentUser = await this.repositoryUser.findOne({
            where: { id: userId },
        });

        if (!currentUser)
            throw new NotFoundException(
                `User with this id '${data.userId}' does not exist`
            );

        const newVinylRecord = this.repositoryRecord.create({
            ...otherData,
            image: key,
            user: { id: userId },
        });

        const response = await this.repositoryRecord.save(newVinylRecord);

        return {
            authorName: currentUser.firstname,
            name: response.name,
            image: response.image,
            description: response.description,
            price: response.price,
        };
    }

    async updateVinylRecord(
        data: UpdateRecordDto & {
            image?: Express.Multer.File;
            userId: string;
            vinylRecordId: string;
        }
    ): Promise<ResponseUpdateRecordDto> {
        const { userId, vinylRecordId, image, ...otherData } = data;
        const key = image ? await this.s3Service.uploadFile(image) : undefined;
        const currentUser = await this.repositoryUser.findOneBy({
            id: userId,
        });

        if (!currentUser) {
            throw new NotFoundException(
                `User with id '${data.userId}' does not exist`
            );
        }

        const updateData: any = {
            id: vinylRecordId,
        };
        if (key) updateData.image = key;
        if (otherData.description)
            updateData.description = otherData.description;
        if (otherData.name) updateData.name = otherData.name;
        if (otherData.price) updateData.price = otherData.price;

        const vinylRecord = await this.repositoryRecord.preload(updateData);

        if (!vinylRecord) {
            throw new BadRequestException('Input data is not valid');
        }

        await this.repositoryRecord.save(vinylRecord);

        return {
            authorName: currentUser.firstname,
            name: vinylRecord.name,
            price: vinylRecord.price,
            description: vinylRecord.description,
            image: vinylRecord.image,
        };
    }

    async deleteVinylRecord(vinylId: string): Promise<void> {
        const deleteRecord = await this.repositoryRecord.delete({
            id: vinylId,
        });
        if (deleteRecord.affected === 0) {
            throw new BadRequestException(
                `Record with id '${vinylId}' does not exist`
            );
        }
    }
}
