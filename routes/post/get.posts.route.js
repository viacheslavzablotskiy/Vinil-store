const express = require('express');
const authMiddware = require('../../utils/auth.middware');
const { readDataFromFile } = require('../../utils/file.function');
const logger = require('../../utils/logger');
const router = express.Router();

/**
 * @swagger
 * /posts:
 *   get:
 *     summary: Get all posts created by the authenticated user
 *     tags:
 *       - Post
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Posts created by the current user were successfully received
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 posts:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       title:
 *                         type: string
 *                         example: "Football"
 *                       description:
 *                         type: string
 *                         example: "This story will be about a football player"
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                         example: "2026-02-21T18:12:45.123Z"
 *                       authorName:
 *                         type: string
 *                         example: "John"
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
 *               message: "User with this id does not exist"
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
router.get('/posts', authMiddware, async (req, res) => {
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

        const postsCreatedByCurrentUser = database.posts.reduce(
            (acc, currentPost) => {
                if (currentPost.authorId === id) {
                    acc.push({
                        title: currentPost.title,
                        description: currentPost.description,
                        createdAt: currentPost.createdAt,
                        authorName: currentUser.firstname,
                    });
                }
                return acc;
            },
            []
        );
        logger.info('Posts created by current user was successfully received');
        res.status(200).json({ posts: postsCreatedByCurrentUser });
    } catch (error) {
        logger.error(error);
        res.status(400).json({ message: 'Server error' });
    }
});

module.exports = router;
