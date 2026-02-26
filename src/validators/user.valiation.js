const { body, param } = require('express-validator');

exports.updateProfileDTO = [
    body('firstname').optional({ values: 'falsy' }),
    body('lastname').optional({ values: 'falsy' }),
];

exports.getUserByIdDTO = [
    param('userId').isUUID().withMessage('Invalid format of ID'),
];
