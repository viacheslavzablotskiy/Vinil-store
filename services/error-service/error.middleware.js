const logger = require('../logger');

module.exports = function errorHandler(err, req, res, nextFunction) {
    logger.error(err.message || 'Server error');

    const status = err.status || 500;
    const message = err.message || 'Server error';

    res.status(status).json({
        message: message,
    });
};
