const express = require('express');
const logger = require('../../services/logger');
const authMiddware = require('../../services/auth-services/auth.middleware');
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
const router = express.Router();
config();

const emailChannelName = process.env.EMAIL_CHANNEL_NAME || 'profileUpdated';

router.put(
    '/v1/profile/update',
    authMiddware,
    updateProfileDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { firstname, lastname } = req.body;
        const { id } = req.user;

        if (!firstname && !lastname) {
            const error = new Error(
                'One of these fields are suppose to be filled'
            );
            error.status = 400;
            return nextFunction(error);
        }

        try {
            const database = await readDataFromFile();
            const currentUser = database.users.find((user) => user.id === id);

            if (!currentUser) {
                const error = new Error(`User with id '${id}' does not exist`);
                error.status = 400;
                return nextFunction(error);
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
            error.status = 500;
            return nextFunction(error);
        }
    }
);

module.exports = router;
