const { param } = require('express-validator');

exports.deletePostDTO = [
    param('id').isUUID().withMessage('Invalid format of the ID'),
];
