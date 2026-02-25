const HttpError = require('../error-service/error.instance');
const { verifyToken } = require('./token.functions');

module.exports = function authMiddlware(req, res, nextFunction) {
    try {
        const authHeaders = req.headers.authorization;
        if (!authHeaders || !authHeaders.startsWith('Bearer ')) {
            return nextFunction(new HttpError('Not authorized', 401));
        }

        const token = authHeaders.split(' ')[1];
        const tokenData = verifyToken(token);
        req.user = {
            id: tokenData.id,
            email: tokenData.email,
        };

        nextFunction();
    } catch (error) {
        nextFunction(new HttpError(error.message, 401));
    }
};
