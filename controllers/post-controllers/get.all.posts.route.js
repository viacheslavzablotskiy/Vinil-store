const express = require('express');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const { readDataFromFile } = require('../../repository/file.function');
const logger = require('../../services/logger');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();

router.get('/v1/feed/posts', authMiddleware, async (req, res, nextFunction) => {
    try {
        const database = await readDataFromFile();
        const userStore = new Map(
            database.users.map((user) => {
                return [user.id, user];
            })
        );

        for (const post of database.posts) {
            if (!userStore.has(post.authorId)) {
                return nextFunction(new HttpError('Server error', 500));
            }
        }

        const resultsPosts = database.posts.map((post) => {
            const author = userStore.get(post.authorId);

            return {
                title: post.title,
                description: post.description,
                createdAt: post.createdAt,
                authorName: author.firstname,
            };
        });

        logger.info('You successfully recieved all posts');
        res.status(200).json({
            posts: resultsPosts,
        });
    } catch (error) {
        return nextFunction(new HttpError(error.message, 500));
    }
});

module.exports = router;
