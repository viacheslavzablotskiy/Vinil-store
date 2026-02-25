const { body, param } = require('express-validator');

exports.updatePostDTO = [
    param('id').isUUID().withMessage('Invalid format of ID'),
    body('title').optional({ values: 'falsy' }),
    body('description').optional({ values: 'falsy' }),
];
