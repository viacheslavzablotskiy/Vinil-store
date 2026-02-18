const { createServer } = require('http');
const packageJsonObject = require('./package.json');
const logger = require('./logger');
const { config } = require('dotenv');
config();

const port = process.env.PORT || 3000;

const server = createServer((req, res) => {
    try {
        logger.info(`Incoming request: ${req.method} ${req.url}`);

        if (req.method === 'GET' && req.url === '/health') {
            logger.info(`Health check: ${req.method} ${req.url}`);

            res.writeHead(200, {
                'content-type': 'text/plain',
                'X-Powered-By': 'Node.js',
                'cache-control': 'no-strove',
                connection: 'keep-alive',
                date: new Date().toUTCString(),
            });
            return res.end(
                JSON.stringify({ version: packageJsonObject.version })
            );
        }

        logger.error(`Not Found: ${req.method} ${req.url}`);

        res.writeHead(404, { 'content-type': 'application/json' });

        res.end(JSON.stringify({ error: 'Not found' }));
    } catch (error) {
        logger.error(`Unhandled error: ${error.message}`);

        res.writeHead(500, { 'content-type': 'applocation/json' });
        res.end(JSON.stringify({ error: 'Internal server error' }));
    }
});

server.on('error', (err) => {
    logger.error(`Server error: ${err.message}`);
});

server.listen(port, () => {
    logger.info(`Server running on port: ${port}`);
});
