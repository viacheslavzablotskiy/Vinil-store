const express = require('express');
const { v4: uuidv4 } = require('uuid');
const logger = require('../../services/logger');
const {
    getHashedPassword,
} = require('../../services/auth-services/hashed.functions');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../repository/file.function');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    registerBodyDTO,
} = require('../../validators/auth-validators/register.validator');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();

router.post(
    '/v1/register',
    registerBodyDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { firstname, lastname, email, password } = req.body;

        if (!firstname || !lastname || !email || !password) {
            return nextFunction(new HttpError('All fields are required', 400));
        }
        try {
            const database = await readDataFromFile();

            if (database.users.some((user) => user.email === email)) {
                return nextFunction(
                    new HttpError(
                        `User with this email '${email}' already exists`,
                        400
                    )
                );
            }

            const hashedPassword = await getHashedPassword(password);
            const newUser = {
                id: uuidv4(),
                firstname: firstname,
                lastname: lastname,
                email: email,
                password: hashedPassword,
            };

            database.users.push(newUser);

            await writeDataInFile(database);

            logger.info(
                `User was '${firstname} ${lastname}' successfully created `
            );
            res.status(201).json({
                message: `User was '${firstname} ${lastname}' successfully created `,
            });
        } catch (error) {
            return nextFunction(new HttpError(error.message, 500));
        }
    }
);

module.exports = router;
