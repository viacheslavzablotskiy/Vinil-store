const express = require('express');
const authMiddware = require('../../services/auth-services/auth.middleware');
const logger = require('../../services/logger');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../repository/file.function');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    deletePostDTO,
} = require('../../validators/post-validators/delete.post.validator');
const router = express.Router();

router.delete(
    '/v1/delete_post/:id',
    authMiddware,
    deletePostDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { id } = req.params;

        try {
            const database = await readDataFromFile();
            const currentPost = database.posts.find((post) => post.id === id);

            if (!currentPost) {
                const error = new Error(`Post with id '${id}' does not exist`);
                error.status = 400;
                return nextFunction(error);
            }

            if (currentPost.authorId !== req.user.id) {
                const error = new Error(
                    'You dont have permission to change this post'
                );
                error.status = 403;
                return nextFunction(error);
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
            error.status = 500;
            return nextFunction(error);
        }
    }
);

module.exports = router;
