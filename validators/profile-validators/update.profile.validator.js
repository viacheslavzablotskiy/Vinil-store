const { body } = require('express-validator');

exports.updateProfileDTO = [
    body('firstname').optional({ values: 'falsy' }),
    body('lastname').optional({ values: 'falsy' }),
];
