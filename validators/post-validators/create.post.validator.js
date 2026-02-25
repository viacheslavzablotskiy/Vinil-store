const { body } = require('express-validator');

exports.createPostDTO = [
    body('title').trim().notEmpty().withMessage('Title is requred'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Description is required'),
];
