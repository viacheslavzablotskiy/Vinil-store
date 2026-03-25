import {
    GetObjectCommand,
    PutObjectCommand,
    S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { BadRequestException, Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';

@Injectable()
export class S3Service implements OnModuleInit {
    private s3: S3Client;
    constructor(private readonly config: ConfigService) {}

    onModuleInit() {
        this.s3 = new S3Client({
            region: this.config.get<string>('S3_REGION', ''),
            credentials: {
                accessKeyId: this.config.get<string>('S3_ACCESS_KEY', ''),
                secretAccessKey: this.config.get<string>('S3_SECRET_KEY', ''),
            },
        });
    }

    async uploadFile(file: Express.Multer.File): Promise<string> {
        const key = `vinyl_record/${Date.now()}:${file.originalname}`;

        const command = new PutObjectCommand({
            Bucket: this.config.get<string>('S3_BUCKET', ''),
            Key: key,
            Body: file.buffer,
            ContentType: file.mimetype,
        });

        await this.s3.send(command);

        // return `https://${this.config.get<string>('S3_BUCKET', '')}.s3.${this.config.get<string>('S3_REGION')}.amazonaws.com/${key}`;
        // we use this approach if we have public bucket, i imply that i am using private one.
        return key;
    }

    async uploadFileFromUrl(
        url: string,
        keyPrefix: string = 'avatars'
    ): Promise<string> {
        const response = await axios.get<ArrayBuffer>(url, {
            responseType: 'arraybuffer',
        });
        const buffer = Buffer.from(response.data);
        const key = `${keyPrefix}/${Date.now()}.jpg`;

        const command = new PutObjectCommand({
            Bucket: this.config.get<string>('S3_BUCKET', ''),
            Key: key,
            Body: buffer,
            ContentType: 'image/jpeg',
        });

        await this.s3.send(command);
        return key;
    }

    async getSignUrl(key: string): Promise<string> {
        const command = new GetObjectCommand({
            Bucket: this.config.get<string>('S3_BUCKET', ''),
            Key: key,
        });

        return await getSignedUrl(this.s3, command, { expiresIn: 36000 });
    }
}
