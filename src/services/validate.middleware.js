const { validationResult } = require('express-validator');
const HttpError = require('./error-service/error.instance');
module.exports = function validateRequest(req, res, nextFunction) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const message = errors
            .array()
            .map((err) => `${err.type}: ${err.msg}`)
            .join(', ');
        return nextFunction(new HttpError(message, 400));
    }

    nextFunction();
};
