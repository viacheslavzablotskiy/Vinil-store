const express = require('express');
const authMiddware = require('../../services/auth-services/auth.middleware');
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
const router = express.Router();

router.post(
    '/v1/create_post',
    authMiddware,
    createPostDTO,
    validateRequest,
    async (req, res, nextFunction) => {
        const { title, description } = req.body;
        const { id } = req.user;

        if (!title || !description) {
            const error = new Error('All fields are required');
            error.status = 400;
            return nextFunction(error);
        }

        try {
            const database = await readDataFromFile();
            const currentUser = database.users.find((user) => user.id === id);

            if (!currentUser) {
                const error = new Error(`User with id '${id}' does not exist`);
                error.status = 400;
                return nextFunction(error);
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
            error.status = 500;
            return nextFunction(error);
        }
    }
);

module.exports = router;
