const express = require('express');
const logger = require('../../services/logger');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const emitter = require('../../services/email-services/event.email');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../repository/file.function');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    updateProfileDTO,
} = require('../../validators/profile-validators/update.profile.validator');
const { config } = require('dotenv');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();
config();

const emailChannelName = process.env.EMAIL_CHANNEL_NAME || 'profileUpdated';

router.put(
    '/v1/profile/update',
    authMiddleware,
    updateProfileDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { firstname, lastname } = req.body;
        const { id } = req.user;

        if (!firstname && !lastname) {
            return nextFunction(
                new HttpError(
                    'One of these fields are suppose to be filled',
                    400
                )
            );
        }

        try {
            const database = await readDataFromFile();
            const currentUser = database.users.find((user) => user.id === id);

            if (!currentUser) {
                return nextFunction(
                    new HttpError(`User with id '${id}' does not exist`, 400)
                );
            }

            if (firstname) currentUser.firstname = firstname;
            if (lastname) currentUser.lastname = lastname;

            await writeDataInFile(database);

            emitter.emit(emailChannelName, currentUser);

            logger.info(
                `Profile '${currentUser.email}' was successfully updated`
            );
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
