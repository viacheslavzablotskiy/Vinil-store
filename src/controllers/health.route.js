const express = require('express');
const packageJsonObject = require('../../package.json');
const logger = require('../services/logger');
const router = express.Router();

router.get('/health', (req, res) => {
    logger.info(`Health check: ${req.method} ${req.url}`);
    res.status(200).send({ version: `${packageJsonObject.version}` });
});

module.exports = router;
