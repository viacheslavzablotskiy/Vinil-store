const { param } = require('express-validator');

exports.getPostByIdDTO = [
    param('postId').isUUID().withMessage('Invalid format of PostID'),
];
