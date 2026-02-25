const express = require('express');
const authMiddware = require('../../services/auth-services/auth.middleware');
const logger = require('../../services/logger');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../repository/file.function');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    updatePostDTO,
} = require('../../validators/post-validators/update.post.validator');
const router = express.Router();

router.put(
    '/v1/update_post/:id',
    authMiddware,
    updatePostDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { id } = req.params;
        const { title, description } = req.body;

        if (!title && !description) {
            const error = new Error(
                'One of these fields are suppose to be filled'
            );
            error.status = 400;
            return nextFunction(error);
        }
        try {
            const database = await readDataFromFile();
            const currentPost = database.posts.find((post) => post.id === id);
            const currentUser = database.users.find(
                (user) => user.id === req.user.id
            );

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
                return nextFunction(403);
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
            error.status = 500;
            return nextFunction(500);
        }
    }
);

module.exports = router;
