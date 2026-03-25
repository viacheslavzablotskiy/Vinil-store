import { Module } from '@nestjs/common';
import { LogsService } from './logs.service';
import { LogsController } from './logs.controller';
import { AuthModule } from 'src/auth/auth.module';
import { CommonModule } from 'src/common/common.module';

@Module({
    imports: [AuthModule, CommonModule],
    providers: [LogsService],
    controllers: [LogsController],
})
export class LogsModule {}
