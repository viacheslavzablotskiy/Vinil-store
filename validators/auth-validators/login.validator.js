const { body } = require('express-validator');

exports.loginBodyDTO = [
    body('email').isEmail().withMessage('Invalid format of the email'),
    body('password')
        .isLength({ min: 8 })
        .withMessage('Password must contain more than 8 letters'),
];
