import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { VinylRecordEntity } from './record.entity';
import { VinylRecordController } from './record.controller';
import { VinylRecordService } from './record.service';
import { CommonModule } from 'src/common/common.module';
import { UserEntity } from 'src/user/user.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([VinylRecordEntity, UserEntity]),
        CommonModule,
        AuthModule,
    ],
    controllers: [VinylRecordController],
    providers: [VinylRecordService],
    exports: [],
})
export class RecordModule {}
