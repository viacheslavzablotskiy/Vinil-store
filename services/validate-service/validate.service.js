const { validationResult } = require('express-validator');

module.exports = function validateRequest(req, res, nextFunction) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const error = new Error(errors.array());
        error.status = 400;
        return nextFunction(error);
    }

    nextFunction();
};
