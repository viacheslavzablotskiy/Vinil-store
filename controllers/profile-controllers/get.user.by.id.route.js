const express = require('express');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const { readDataFromFile } = require('../../repository/file.function');
const logger = require('../../services/logger');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    getUserByIdDTO,
} = require('../../validators/profile-validators/get.user.by.id.validator');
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
                const error = new Error(
                    `User with this ${userId} does not exist`
                );
                error.status = 400;
                return nextFunction(error);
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
            error.status = 500;
            return nextFunction(error);
        }
    }
);

module.exports = router;
