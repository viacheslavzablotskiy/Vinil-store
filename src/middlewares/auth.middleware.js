const HttpError = require('../utils/error.instance');
const { verifyToken } = require('../utils/token.functions');

module.exports = function authMiddlware(req, res, nextFunction) {
    try {
        const authHeaders = req.headers.authorization;
        if (!authHeaders || !authHeaders.startsWith('Bearer ')) {
            throw new HttpError('Not authorized', 401);
        }

        const token = authHeaders.split(' ')[1];
        const tokenData = verifyToken(token);
        req.user = {
            id: tokenData.id,
            email: tokenData.email,
        };

        nextFunction();
    } catch (error) {
        nextFunction(new HttpError(error.message, error.status));
    }
};
