import fs from 'fs';
import path from 'path';
import { OpenAPIV3 } from 'openapi-types';

const swaggerRootFoolder: string = path.resolve(process.cwd(), 'swagger-docs');

type LoadJsonType = (
    | Pick<OpenAPIV3.Document, 'paths'>
    | Pick<OpenAPIV3.Document, 'components'>
)[];

function loadJsonRecursively(folder: string): LoadJsonType {
    const entries = fs.readdirSync(folder, { withFileTypes: true });
    let docs: LoadJsonType = [];

    for (const document of entries) {
        const fullPath = path.join(folder, document.name);
        if (document.isDirectory()) {
            docs = docs.concat(loadJsonRecursively(fullPath));
        } else if (document.isFile() && document.name.endsWith('.json')) {
            const json = JSON.parse(
                fs.readFileSync(fullPath, { encoding: 'utf-8' })
            ) as
                | Pick<OpenAPIV3.Document, 'paths'>
                | Pick<OpenAPIV3.Document, 'components'>;
            docs.push(json);
        }
    }

    return docs;
}

export function getPathsAndComponents(): OpenAPIV3.Document {
    const docs = loadJsonRecursively(swaggerRootFoolder);

    const sawggerDocs: OpenAPIV3.Document = {
        openapi: '3.0.0',
        info: {
            title: 'My API',
            version: '1.0',
            description: 'API Documentation using Swagger to describe HomeWork',
        },
        paths: {},
        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT',
                },
            },
        },
        security: [
            {
                bearerAuth: [],
            },
        ],
    };

    docs.forEach((doc) => {
        if ('paths' in doc) {
            Object.assign(sawggerDocs.paths, doc.paths);
        }
        if ('components' in doc) {
            if (doc.components !== undefined) {
                if (sawggerDocs.components === undefined)
                    sawggerDocs.components = {};
                for (const key of Object.keys(doc.components) as Array<
                    keyof OpenAPIV3.ComponentsObject
                >) {
                    const section = doc.components[key];
                    if (!section) continue;

                    if (!sawggerDocs.components[key]) {
                        sawggerDocs.components[key] = {} as any; // we forced because key = union => {} = union and we have union[union] => any
                    }
                    Object.assign(sawggerDocs.components[key]!, section);
                }
            }
        }
    });
    return sawggerDocs;
}
