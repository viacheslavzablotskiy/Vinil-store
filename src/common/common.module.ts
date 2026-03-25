import { Module } from '@nestjs/common';
import { RolesGuards } from './common.guard';
import { S3Service } from './s3.service';

@Module({
    providers: [RolesGuards, S3Service],
    exports: [RolesGuards, S3Service],
})
export class CommonModule {}
