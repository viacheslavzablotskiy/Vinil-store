const logger = require('./logger');
const { verifyToken } = require('./token.functions');

module.exports = function authMiddlware(req, res, nextFunction) {
    try {
        const authHeaders = req.headers.authorization;
        if (!authHeaders || !authHeaders.startsWith('Bearer ')) {
            logger.error('Authorization header is not valid or missed');
            return res.status(401).json({ message: 'Not authorized' });
        }

        const token = authHeaders.split(' ')[1];
        const tokenData = verifyToken(token);
        req.user = {
            id: tokenData.id,
            email: tokenData.email,
        };

        nextFunction();
    } catch (error) {
        logger.error(error);
        res.status(401).json({ message: 'Invalid token' });
    }
};
