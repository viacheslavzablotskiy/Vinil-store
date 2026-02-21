const express = require('express');
const authMiddware = require('../../utils/auth.middware');
const logger = require('../../utils/logger');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../utils/file.function');
const router = express.Router();

/**
 * @swagger
 * /delete_post/{id}:
 *   delete:
 *     summary: Delete a post created by the authenticated user
 *     security:
 *       - bearerAuth: []
 *     tags:
 *       - Post
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the post to delete
 *     responses:
 *       200:
 *         description: Post was successfully deleted
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             example:
 *               message: "Post was successfully deleted"
 *       400:
 *         description: Post was not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             example:
 *               message: "Post with this id was not found"
 *       403:
 *         description: User does not have permission to delete this post
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *             example:
 *               message: "You dont have permission to change this post"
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
router.delete('/delete_post/:id', authMiddware, async (req, res) => {
    const { id } = req.params;

    try {
        const database = await readDataFromFile();
        const currentPost = database.posts.find((post) => post.id === id);

        if (!currentPost) {
            logger.error(`Post with id '${id}' does not exist`);
            return res
                .status(400)
                .json({ message: `Post with id '${id}' does not exist` });
        }

        if (currentPost.authorId !== req.user.id) {
            logger.error('You dont have permission to change this post');
            return res.status(403).json({
                message: 'You dont have permission to change this post',
            });
        }

        database.posts = database.posts.filter(
            (post) => post.id !== currentPost.id
        );

        await writeDataInFile(database);

        logger.info(`Post '${id}' was successfully deleted`);
        return res
            .status(200)
            .json({ message: 'Post was successfully deleted' });
    } catch (error) {
        logger.error(error);
        res.status(400).json({ message: 'Server error' });
    }
});

module.exports = router;
