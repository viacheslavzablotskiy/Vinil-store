import { Test } from '@nestjs/testing';
import assert from 'node:assert';
import fs from 'fs';
import test from 'node:test';
import { LogsService } from '../logs.service';
import sinon from 'sinon';

test('Logs service', async (t) => {
    let logsService: LogsService;

    const app = await Test.createTestingModule({
        providers: [LogsService],
    }).compile();

    logsService = app.get(LogsService);

    t.afterEach(() => {
        sinon.restore();
    });

    await t.test('getSystemLogs', async (t) => {
        await t.test('getSystemLogs', async () => {
            const fakeContent = 'line1\nline2\nlin';
            sinon.stub(fs.promises, 'readFile').resolves(fakeContent);

            const result = await logsService.getSystemLogs();
            assert.deepStrictEqual(result, ['line1', 'line2', 'lin']);
        });

        await t.test('getSystemLogs: empty', async () => {
            sinon.stub(fs.promises, 'readFile').resolves('');

            const result = await logsService.getSystemLogs();

            assert.deepStrictEqual(result, []);
        });

        await t.test('getSystemLogs: inly empty strings', async () => {
            sinon.stub(fs.promises, 'readFile').resolves('\n\n   \n');

            const result = await logsService.getSystemLogs();

            assert.deepStrictEqual(result, []);
        });
    });
});
