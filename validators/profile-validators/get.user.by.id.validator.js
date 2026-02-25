const { body } = require('express-validator');

exports.getUserByIdDTO = [
    body('userId').isUUID().withMessage('Invalid format of ID'),
];
