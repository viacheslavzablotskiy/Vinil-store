const express = require('express');
const logger = require('../../services/logger');
const { readDataFromFile } = require('../../repository/file.function');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();

router.get('/v1/profile', authMiddleware, async (req, res, nextFunction) => {
    const { id } = req.user;

    try {
        const database = await readDataFromFile();
        const currentUser = database.users.find((user) => user.id === id);

        if (!currentUser) {
            return nextFunction(
                new HttpError(`User with id '${id}' does not exist`)
            );
        }

        logger.info(`You successfuly got ${currentUser.email} profile`);
        res.status(200).json({
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
        });
    } catch (error) {
        return nextFunction(new HttpError(error.message, 500));
    }
});

module.exports = router;
