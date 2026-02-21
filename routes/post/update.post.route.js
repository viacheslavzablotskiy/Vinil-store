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
 * /update_post/{id}:
 *   put:
 *     summary: Update a post created by the authenticated user
 *     tags:
 *       - Post
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the post to update
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Football"
 *               description:
 *                 type: string
 *                 example: "Updated story about a football player"
 *             description: You can update title, description, or both
 *     responses:
 *       200:
 *         description: Post was successfully updated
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
 *                     createdAt:
 *                       type: string
 *                       format: date-time
 *                     authorName:
 *                       type: string
 *       400:
 *         description: Missing fields or post not found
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
 *                   message: "One of these fields is supposed to be filled"
 *               postNotFound:
 *                 value:
 *                   message: "Post with this id does not exist"
 *       403:
 *         description: User does not have permission to update this post
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "You dont have permission to change this post"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Server error"
 */
router.put('/update_post/:id', authMiddware, async (req, res) => {
    const { id } = req.params;
    const { title, description } = req.body;

    if (!title && !description) {
        logger.error('One of these fields are suppose to be filled');
        return res
            .status(400)
            .json({ message: 'One of these fields are suppose to be filled' });
    }
    try {
        const database = await readDataFromFile();
        const currentPost = database.posts.find((post) => post.id === id);
        const currentUser = database.users.find(
            (user) => user.id === req.user.id
        );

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

        if (title) currentPost.title = title;
        if (description) currentPost.description = description;

        await writeDataInFile(database);

        logger.info(`Post '${title}' was succesfully updated`);
        res.status(200).json({
            post: {
                title: currentPost.title,
                description: currentPost.description,
                createdAt: currentPost.createdAt,
                authorName: currentUser.firstname,
            },
        });
    } catch (error) {
        logger.error(error);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
