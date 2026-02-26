const express = require('express');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const { readDataFromFile } = require('../../repository/file.function');
const logger = require('../../services/logger');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();

router.get('/v1/posts', authMiddleware, async (req, res, nextFunction) => {
    const { id } = req.user;

    try {
        const database = await readDataFromFile();
        const currentUser = database.users.find((user) => user.id === id);

        if (!currentUser) {
            return nextFunction(
                new HttpError(`User with id '${id}' does not exist`, 400)
            );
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
        return nextFunction(new HttpError(error.message, 500));
    }
});

module.exports = router;
