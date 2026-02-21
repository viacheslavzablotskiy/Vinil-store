const express = require('express');
const logger = require('../../utils/logger');
const { readDataFromFile } = require('../../utils/file.function');
const authMiddware = require('../../utils/auth.middware');
const router = express.Router();

/**
 * @swagger
 * /profile:
 *   get:
 *     summary: Get authenticated user's profile
 *     tags:
 *       - Profile
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved authenticated user's profile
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
 *                       example: "John"
 *                     lastname:
 *                       type: string
 *                       example: "Clark"
 *                     email:
 *                       type: string
 *                       format: email
 *                       example: "zlava.mag@gmail.com"
 *
 *       400:
 *         description: User was not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             example:
 *               message: "User with id '123' does not exist"
 *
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
router.get('/profile', authMiddware, async (req, res) => {
    const { id } = req.user;

    try {
        const database = await readDataFromFile();
        const currentUser = database.users.find((user) => user.id === id);

        if (!currentUser) {
            logger.error(`User with id '${id}' does not exist`);
            return res
                .status(400)
                .json({ message: `User with id '${id}' does not exist` });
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
        logger.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
