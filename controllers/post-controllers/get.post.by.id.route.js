const express = require('express');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const { readDataFromFile } = require('../../repository/file.function');
const logger = require('../../services/logger');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    getPostByIdDTO,
} = require('../../validators/post-validators/get.post.by.id.validator');
const HttpError = require('../../services/error-service/error.instance');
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
                return nextFunction(
                    new HttpError(
                        `Post with this id '${postId}' does not exist`,
                        400
                    )
                );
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
            return nextFunction(new HttpError(error.message, 500));
        }
    }
);

module.exports = router;
