const express = require('express');
const authMiddleware = require('../../services/auth-services/auth.middleware');
const {
    readDataFromFile,
    writeDataInFile,
} = require('../../repository/file.function');
const { v4: uuiv4 } = require('uuid');
const logger = require('../../services/logger');
const validateRequest = require('../../services/validate-service/validate.middleware');
const {
    createPostDTO,
} = require('../../validators/post-validators/create.post.validator');
const HttpError = require('../../services/error-service/error.instance');
const router = express.Router();

router.post(
    '/v1/create_post',
    authMiddleware,
    createPostDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { title, description } = req.body;
        const { id } = req.user;

        if (!title || !description) {
            return nextFunction(new HttpError('All fields are required', 400));
        }

        try {
            const database = await readDataFromFile();
            const currentUser = database.users.find((user) => user.id === id);

            if (!currentUser) {
                return nextFunction(
                    new HttpError(`User with id '${id}' does not exist`, 400)
                );
            }

            const newPost = {
                id: uuiv4(),
                title: title,
                description: description,
                authorId: id,
                createdAt: new Date().toISOString(),
            };

            database.posts.push(newPost);

            await writeDataInFile(database);

            logger.info(`Post '${title}' was successfully created`);
            res.status(201).json({
                post: {
                    title: newPost.title,
                    description: newPost.description,
                    authorName: currentUser.firstname,
                    createdAt: newPost.createdAt,
                },
            });
        } catch (error) {
            return nextFunction(new HttpError(error.message, 500));
        }
    }
);

module.exports = router;
