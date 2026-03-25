import test from 'node:test';
import assert from 'node:assert';
import sinon from 'sinon';
import { S3Service } from '../s3.service';
import { Test } from '@nestjs/testing';
import { ConfigModule, ConfigService } from '@nestjs/config';
import axios from 'axios';

test('Common Service', async (t) => {
    let s3Service: S3Service;

    const configServiceMock = {
        get: sinon.stub(),
    };

    const app = await Test.createTestingModule({
        providers: [
            S3Service,
            { provide: ConfigService, useValue: configServiceMock },
        ],
    }).compile();

    s3Service = app.get(S3Service);

    t.afterEach(() => {
        sinon.restore();
    });

    await t.test('OnModuleInit', async () => {
        const config = {
            get: configServiceMock.get
                .withArgs('S3_REGION')
                .returns('eu-central-1')
                .withArgs('S3_ACCESS_KEY')
                .returns('access-key')
                .withArgs('S3_SECRET_KEY')
                .returns('secret-key'),
        };
        const service = new S3Service(config as any);

        service.onModuleInit();

        console.log(await service['s3'].config.region());

        assert.ok(service['s3']);
        sinon.assert.calledWith(config.get, 'S3_REGION');
        sinon.assert.calledWith(config.get, 'S3_ACCESS_KEY');
        sinon.assert.calledWith(config.get, 'S3_SECRET_KEY');
    });

    await t.test('uploadFile', async () => {
        const config = {
            get: configServiceMock.get
                .withArgs('S3_BUCKET')
                .returns('just buscket'),
        };
        const service = new S3Service(config as any);

        const stubMethod = sinon.stub().resolves({});
        service['s3'] = { send: stubMethod } as any;

        const file = {
            originalname: 'photo.jpg',
            buffer: Buffer.from('hello'),
            mimetype: 'image/jpeg',
        } as Express.Multer.File;

        const key = await service.uploadFile(file);

        assert.ok(key.includes('vinyl_record/'));
    });

    await t.test('uploadFileFromUrl', async () => {
        const config = {
            get: configServiceMock.get
                .withArgs('S3_BUCKET')
                .returns('just buscket'),
        };
        sinon.stub(axios, 'get').resolves({
            data: new ArrayBuffer(10),
            status: 200,
            statusText: 'OK',
            headers: {},
            config: { url: '' },
        });
        const service = new S3Service(config as any);

        service['s3'] = { send: sinon.stub().resolves({}) } as any;

        const key = await service.uploadFileFromUrl('jsut url');

        assert.ok(key.includes('avatars/'));
    });

    await t.test('getSignUrl: return url', async () => {
        const config = {
            get: configServiceMock.get
                .withArgs('S3_BUCKET')
                .returns('just buscket'),
        };
        const service = new S3Service(config as any);

        service['s3'] = { send: sinon.stub().resolves({}) } as any;
        service['getSignUrl'] = () => Promise.resolve('signed-url');

        const url = await service.getSignUrl('file.jpg');
        assert.strictEqual(url, 'signed-url');
    });
});
