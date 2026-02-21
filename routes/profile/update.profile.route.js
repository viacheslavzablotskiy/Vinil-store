const express = require('express');
const logger = require('../../utils/logger');
const authMiddware = require('../../utils/auth.middware');
const emitter = require('../../utils/event.email');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../utils/file.function');
const { config } = require('dotenv');
const router = express.Router();
config();

const emailChannelName = process.env.EMAIL_CHANNEL_NAME || 'profileUpdated';

/**
 * @swagger
 * /profile:
 *   put:
 *     summary: Update authenticated user's profile
 *     tags:
 *       - Profile
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               firstname:
 *                 type: string
 *                 example: "John"
 *               lastname:
 *                 type: string
 *                 example: "Clark"
 *             description: You can update firstname, lastname, or both
 *     responses:
 *       200:
 *         description: Profile was successfully updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   type: object
 *                   properties:
 *                     firstname:
 *                       type: string
 *                     lastname:
 *                       type: string
 *                     email:
 *                       type: string
 *       400:
 *         description: User was not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               missingFields:
 *                 message: "One of these fields are suppose to be filled"
 *               userNotFound:
 *                 message: "User with this id does not exist"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             example:
 *               message: "Server error"
 */
router.put('/profile', authMiddware, async (req, res) => {
    const { firstname, lastname } = req.body;
    const { id } = req.user;

    if (!firstname && !lastname) {
        logger.error('One of these fields are suppose to be filled');
        res.status(400).json({
            message: 'One of these fields are suppose to be filled',
        });
    }

    try {
        const database = await readDataFromFile();
        const currentUser = database.users.find((user) => user.id === id);

        if (!currentUser) {
            logger.error(`User with id '${id}' does not exist`);
            return res
                .status(400)
                .json({ message: `User with id '${id}' does not exist` });
        }

        if (firstname) currentUser.firstname = firstname;
        if (lastname) currentUser.lastname = lastname;

        await writeDataInFile(database);

        emitter.emit(emailChannelName, currentUser);

        logger.info(`Profile '${currentUser.email}' was successfully updated`);
        res.status(200).json({
            user: {
                firstname: currentUser.firstname,
                lastname: currentUser.lastname,
                email: currentUser.email,
            },
        });
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
