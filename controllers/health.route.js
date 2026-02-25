const express = require('express');
const packageJsonObject = require('../package.json');
const logger = require('../services/logger');
const router = express.Router();

/**
 * @swagger
 * /health:
 *   get:
 *     summary: Health endpoint
 *     tags:
 *       - Health
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *              application/json:
 *                  schema:
 *                  type: object
 *                  properties:
 *                      version:
 *                          type: string
 *                          example: '1.0.0'
 */
router.get('/health', (req, res) => {
    logger.info(`Health check: ${req.method} ${req.url}`);
    res.status(200).send({ version: `${packageJsonObject.version}` });
});

module.exports = router;
