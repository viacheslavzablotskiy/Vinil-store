import { Injectable } from '@nestjs/common';
import fs from 'fs';
import path from 'path';

@Injectable()
export class LogsService {
    async getSystemLogs(): Promise<string[]> {
        const filePath = path.join(process.cwd(), 'project.log');
        const content = await fs.promises.readFile(filePath, 'utf-8');
        return content.split('\n').filter((line) => line.trim() !== '');
    }
}
