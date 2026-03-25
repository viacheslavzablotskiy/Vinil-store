import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import * as express from 'express';
import cookieParser from 'cookie-parser';
import { ValidationPipe } from './shared/custom-tools/custom.pipe';
import { HttpExceptionFilter } from './shared/custom-tools/custom.exception';
async function bootstrap() {
    const app = await NestFactory.create(AppModule);

    const swaggerSetUp = new DocumentBuilder()
        .setTitle('Api Documentation')
        .setDescription('Api Documentation that discribes my final project')
        .setVersion('1.0.0')
        .addBearerAuth(
            {
                type: 'http',
                scheme: 'Bearer',
                bearerFormat: 'JWT',
            },
            'auth-jwt'
        )
        .addGlobalResponse(
            {
                status: 500,
                description: 'Server error',
            },
            {
                status: 403,
                description: 'Forbiden',
            }
        )
        .build();
    const swaggerInstance = SwaggerModule.createDocument(app, swaggerSetUp);
    SwaggerModule.setup('docs', app, swaggerInstance);

    app.use(cookieParser());
    app.useGlobalPipes(new ValidationPipe());
    app.useGlobalFilters(new HttpExceptionFilter());
    app.enableCors();
    app.use('/stripe/webhook', express.raw({ type: 'application/json' }));

    const conf = app.get(ConfigService);
    const port = conf.get<number>('PORT', 3000);
    await app.listen(port);
}
bootstrap();
