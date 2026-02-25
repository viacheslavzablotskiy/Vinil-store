const express = require('express');
const logger = require('../../services/logger');
const { readDataFromFile } = require('../../repository/file.function');
const authMiddware = require('../../services/auth-services/auth.middleware');
const router = express.Router();

router.get('/v1/profile', authMiddware, async (req, res, nextFunction) => {
    const { id } = req.user;

    try {
        const database = await readDataFromFile();
        const currentUser = database.users.find((user) => user.id === id);

        if (!currentUser) {
            const error = new Error(`User with id '${id}' does not exist`);
            error.status = 400;
            return nextFunction(error);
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
        error.status = 500;
        return nextFunction(error);
    }
});

module.exports = router;
