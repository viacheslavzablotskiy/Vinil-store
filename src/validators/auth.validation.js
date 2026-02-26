const { body } = require('express-validator');

exports.loginBodyDTO = [
    body('email').isEmail().withMessage('Invalid format of the email'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must contain more than 8 letters'),
];

exports.registerBodyDTO = [
    body('firstname').trim().notEmpty().withMessage('First name is required'),
    body('lastname').trim().notEmpty().withMessage('Last name is required'),
    body('email').isEmail().withMessage('Invalid format of the email'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Passwors must contain more than 8 letter'),
];
