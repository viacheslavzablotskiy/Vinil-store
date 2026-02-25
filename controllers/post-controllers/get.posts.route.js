const express = require('express');
const authMiddware = require('../../services/auth-services/auth.middleware');
const { readDataFromFile } = require('../../repository/file.function');
const logger = require('../../services/logger');
const router = express.Router();

router.get('/v1/posts', authMiddware, async (req, res, nextFunction) => {
    const { id } = req.user;

    try {
        const database = await readDataFromFile();
        const currentUser = database.users.find((user) => user.id === id);

        if (!currentUser) {
            const error = new Error(`User with id '${id}' does not exist`);
            error.status = 400;
            return nextFunction(error);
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
        error.status = 500;
        return nextFunction(error);
    }
});

module.exports = router;
