import { body, param } from 'express-validator';

export const createPostDTO = [
    body('title').trim().notEmpty().withMessage('Title is requred'),
    body('description')
        .trim()
        .notEmpty()
        .withMessage('Description is required'),
];

export const deletePostDTO = [
    param('postId').isUUID().withMessage('Invalid format of the ID'),
];

export const getPostByIdDTO = [
    param('postId').isUUID().withMessage('Invalid format of PostID'),
];

export const updatePostDTO = [
    param('postId').isUUID().withMessage('Invalid format of ID'),
    body('title').optional({ values: 'falsy' }),
    body('description').optional({ values: 'falsy' }),
];
