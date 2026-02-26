const HttpError = require('../services/error-service/error.instance');
const {
    createOne,
    updateOne,
    getMany,
    findById,
    deleteOne,
    getMyMany,
} = require('../providers/post.provider');
const logger = require('../services/logger');

exports.createNewPost = async function (req, res, nextFunction) {
    try {
        const { title, description } = req.body;
        const { id } = req.user;

        const { post, authorName } = await createOne(title, description, id);

        logger.info(`Post '${title}' was successfully created`);
        res.status(201).json({
            post: {
                title: post.title,
                description: post.description,
                authorName: authorName,
                createdAt: post.createdAt,
            },
        });
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};

exports.updatedPost = async function (req, res, nextFunction) {
    const { postId } = req.params;
    const { title, description } = req.body;
    const { id } = req.user;
    try {
        const { post, user } = await updateOne(title, description, postId, id);
        logger.info(`Post '${title}' was succesfully updated`);
        res.status(200).json({
            post: {
                title: post.title,
                description: post.description,
                createdAt: post.createdAt,
                authorName: user.firstname,
            },
        });
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};

exports.getAllPosts = async function (req, res, nextFunction) {
    try {
        const allPosts = await getMany();
        logger.info('You successfully recieved all posts');
        res.status(200).json({
            posts: allPosts,
        });
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};

exports.getPostById = async function (req, res, nextFunction) {
    const { postId } = req.params;

    try {
        const { post, author } = await findById(postId);

        logger.info(`Post '${post.title}' was successfully recieved`);
        res.status(200).json({
            post: {
                title: post.title,
                description: post.description,
                createdAt: post.createdAt,
                authorName: author.firstname,
            },
        });
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};

exports.getMyPosts = async function (req, res, nextFunction) {
    const { id } = req.user;

    try {
        const myPosts = await getMyMany(id);

        logger.info('Posts created by current user was successfully received');
        res.status(200).json({ posts: myPosts });
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};

exports.deletePosts = async function (req, res, nextFunction) {
    const { postId } = req.params;
    const { id } = req.user;

    try {
        await deleteOne(id, postId);
        logger.info(`Post '${id}' was successfully deleted`);
        return res
            .status(200)
            .json({ message: 'Post was successfully deleted' });
    } catch (error) {
        if (error instanceof HttpError) {
            return nextFunction(new HttpError(error.message, error.status));
        }
        return nextFunction(new HttpError(String(error), 500));
    }
};
