const { body, param } = require('express-validator');

exports.createPostDTO = [
    body('title').trim().notEmpty().withMessage('Title is requred'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Description is required'),
];

exports.deletePostDTO = [
    param('postId').isUUID().withMessage('Invalid format of the ID'),
];

exports.getPostByIdDTO = [
    param('postId').isUUID().withMessage('Invalid format of PostID'),
];

exports.updatePostDTO = [
    param('postId').isUUID().withMessage('Invalid format of ID'),
    body('title').optional({ values: 'falsy' }),
    body('description').optional({ values: 'falsy' }),
];
