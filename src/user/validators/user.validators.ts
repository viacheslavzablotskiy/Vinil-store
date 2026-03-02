import { body, param } from 'express-validator';

export const updateProfileDTO = [
    body('firstname').optional({ values: 'falsy' }),
    body('lastname').optional({ values: 'falsy' }),
];

export const getUserByIdDTO = [
    param('userId').isUUID().withMessage('Invalid format of ID'),
];
