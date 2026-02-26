const express = require('express');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const logger = require('../../services/logger');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../repository/file.function');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    updatePostDTO,
} = require('../../validators/post-validators/update.post.validator');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();

router.put(
    '/v1/update_post/:id',
    authMiddleware,
    updatePostDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { id } = req.params;
        const { title, description } = req.body;

        if (!title && !description) {
            return nextFunction(
                new HttpError(
                    'One of these fields are suppose to be filled',
                    400
                )
            );
        }
        try {
            const database = await readDataFromFile();
            const currentPost = database.posts.find((post) => post.id === id);
            const currentUser = database.users.find(
                (user) => user.id === req.user.id
            );

            if (!currentPost) {
                return nextFunction(
                    new HttpError(`Post with id '${id}' does not exist`, 400)
                );
            }

            if (currentPost.authorId !== req.user.id) {
                return nextFunction(
                    new HttpError(
                        'You dont have permission to change this post',
                        403
                    )
                );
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
            return nextFunction(new HttpError(error.message, 500));
        }
    }
);

module.exports = router;
