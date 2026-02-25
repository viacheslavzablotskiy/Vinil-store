const { validationResult } = require('express-validator');
const HttpError = require('../error-service/error.instance');
module.exports = function validateRequest(req, res, nextFunction) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const message = errors
            .array()
            .map((err) => `${err.param}: ${err.msg}`)
            .join(', ');
        const error = new HttpError(message, 400);
        return nextFunction(error);
    }

    nextFunction();
};
