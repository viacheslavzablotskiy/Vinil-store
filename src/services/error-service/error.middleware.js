const logger = require('../logger');
const HttpError = require('./error.instance');

module.exports = function errorHandler(err, req, res, nextFunction) {
    if (err instanceof HttpError) {
        return res.status(err.status).json({ message: err.message });
    }

    logger.error(err.message || 'Server error');

    const status = err.status || 500;
    const message = err.message || 'Server error';

    res.status(status).json({
        message: message,
    });
};
