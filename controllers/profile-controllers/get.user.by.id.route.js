const express = require('express');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const { readDataFromFile } = require('../../repository/file.function');
const logger = require('../../services/logger');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    getUserByIdDTO,
} = require('../../validators/profile-validators/get.user.by.id.validator');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();

router.get(
    '/v1/user/:userId',
    authMiddleware,
    getUserByIdDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { userId } = req.params;
        try {
            const database = await readDataFromFile();

            const currentUser = database.users.find((user) => {
                return user.id === userId;
            });

            if (!currentUser) {
                return nextFunction(
                    new HttpError(
                        `User with this ${userId} does not exist`,
                        400
                    )
                );
            }

            logger.info(`User with id '${userId}' was successfully  recieved`);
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
    }
);

module.exports = router;
