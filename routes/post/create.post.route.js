const express = require('express');
const authMiddware = require('../../utils/auth.middware');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../utils/file.function');
const { v4: uuiv4 } = require('uuid');
const logger = require('../../utils/logger');
const router = express.Router();

/**
 * @swagger
 * /create_post:
 *   post:
 *     summary: Create a new post
 *     tags:
 *       - Post
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Football"
 *               description:
 *                 type: string
 *                 example: "This story will be about a football player"
 *     responses:
 *       201:
 *         description: Post was successfully created
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 post:
 *                   type: object
 *                   properties:
 *                     title:
 *                       type: string
 *                     description:
 *                       type: string
 *                     authorName:
 *                       type: string
 *                     createdAt:
 *                       type: string
 *                       format: data-time
 *       400:
 *         description: User was not found or fields are missing
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             examples:
 *               missingFields:
 *                 value:
 *                   message: "All fields are required"
 *               userNotFound:
 *                 value:
 *                   message: "User with this id does not exist"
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
router.post('/create_post', authMiddware, async (req, res) => {
    const { title, description } = req.body;
    const { id } = req.user;

    if (!title || !description) {
        logger.error('All fields are required');
        return res.status(400).json({ message: 'All fields are required' });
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

        const newPost = {
            id: uuiv4(),
            title: title,
            description: description,
            authorId: id,
            createdAt: new Date().toISOString(),
        };

        database.posts.push(newPost);

        await writeDataInFile(database);

        logger.info(`Post '${title}' was successfully created`);
        res.status(201).json({
            post: {
                title: newPost.title,
                description: newPost.description,
                authorName: currentUser.firstname,
                createdAt: newPost.createdAt,
            },
        });
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
