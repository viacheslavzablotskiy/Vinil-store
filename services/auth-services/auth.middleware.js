const { verifyToken } = require('./token.functions');

module.exports = function authMiddlware(req, res, nextFunction) {
    try {
        const authHeaders = req.headers.authorization;
        if (!authHeaders || !authHeaders.startsWith('Bearer ')) {
            const error = new Error('Not authorized');
            error.status = 401;
            return nextFunction(error);
        }

        const token = authHeaders.split(' ')[1];
        const tokenData = verifyToken(token);
        req.user = {
            id: tokenData.id,
            email: tokenData.email,
        };

        nextFunction();
    } catch (error) {
        error.status = 401;
        nextFunction(error);
    }
};
