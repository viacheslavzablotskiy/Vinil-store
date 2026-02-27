const logger = require('../utils/logger');
const HttpError = require('../utils/error.instance');

module.exports = function errorHandler(err, req, res, nextFunction) {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ message: err.message });
    }

    const status = err.status || 500;
    const message = err.message || 'Server error';

    logger.error(message);

    res.status(status).json({
        message: message,
    });
};
