const express = require('express');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const logger = require('../../services/logger');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../repository/file.function');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    deletePostDTO,
} = require('../../validators/post-validators/delete.post.validator');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();

router.delete(
    '/v1/delete_post/:id',
    authMiddleware,
    deletePostDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { id } = req.params;

        try {
            const database = await readDataFromFile();
            const currentPost = database.posts.find((post) => post.id === id);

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

            database.posts = database.posts.filter(
                (post) => post.id !== currentPost.id
            );

            await writeDataInFile(database);

            logger.info(`Post '${id}' was successfully deleted`);
            return res
                .status(200)
                .json({ message: 'Post was successfully deleted' });
        } catch (error) {
            return nextFunction(new HttpError(error.message, 500));
        }
    }
);

module.exports = router;
