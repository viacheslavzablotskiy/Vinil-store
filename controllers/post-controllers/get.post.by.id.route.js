const express = require('express');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const { readDataFromFile } = require('../../repository/file.function');
const logger = require('../../services/logger');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    getPostByIdDTO,
} = require('../../validators/post-validators/get.post.by.id.validator');
const router = express.Router();

router.get(
    '/v1/posts/:postId',
    authMiddleware,
    getPostByIdDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { postId } = req.params;
        try {
            const database = await readDataFromFile();
            const currentPost = database.posts.find(
                (post) => post.id === postId
            );

            if (!currentPost) {
                const error = new Error(
                    `Post with this id '${postId}' does not exist`
                );
                error.status = 400;
                return nextFunction(error);
            }

            const authorUser = database.users.find(
                (user) => user.id === currentPost.authorId
            );

            logger.info(
                `Post '${currentPost.title}' was successfully recieved`
            );
            res.status(200).json({
                post: {
                    title: currentPost.title,
                    description: currentPost.description,
                    createdAt: currentPost.createdAt,
                    authorName: authorUser.firstname,
                },
            });
        } catch (error) {
            error.status = 500;
            return nextFunction(error);
        }
    }
);

module.exports = router;
