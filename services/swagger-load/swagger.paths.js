const fs = require('fs');
const path = require('path');

const swaggerRootFoolder = path.resolve(process.cwd(), 'swagger-docs');

function loadJsonRecursively(folder) {
    const entries = fs.readdirSync(folder, { withFileTypes: true });
    let docs = [];

    for (const document of entries) {
        const fullPath = path.join(folder, document.name);
        if (document.isDirectory()) {
            docs = docs.concat(loadJsonRecursively(fullPath));
        } else if (document.isFile() && document.name.endsWith('.json')) {
            const json = JSON.parse(
                fs.readFileSync(fullPath, { encoding: 'utf-8' })
            );
            docs.push(json);
        }
    }

    return docs;
}

function getPathsAndComponents() {
    const docs = loadJsonRecursively(swaggerRootFoolder);

    const sawggerDocs = {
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
        if (doc.paths) {
            Object.assign(sawggerDocs.paths, doc.paths);
        }
        if (doc.components) {
            Object.keys(doc.components).forEach((key) => {
                sawggerDocs.components[key] = {
                    ...(sawggerDocs.components[key] || {}),
                    ...doc.components[key],
                };
            });
        }
    });
    return sawggerDocs;
}

module.exports = getPathsAndComponents();
