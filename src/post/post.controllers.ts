import {
    createOne,
    updateOne,
    deleteOne,
    getMany,
    getMyMany,
    findById,
} from './post.service';
import logger from '../utils/logger';
import { type Request, type Response, type NextFunction } from 'express';
import { UpdatePostDataType } from '../shared/types/post.types';

export const createNewPost = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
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
        return nextFunction(error);
    }
};

export const updatedPost = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    const { postId } = req.params;
    const { title, description } = req.body as UpdatePostDataType;
    const { id } = req.user;
    try {
        const { post, user } = await updateOne(
            String(postId),
            id,
            title,
            description
        );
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
        return nextFunction(error);
    }
};

export const getAllPosts = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    try {
        const allPosts = await getMany();
        logger.info('You successfully recieved all posts');
        res.status(200).json({
            posts: allPosts,
        });
    } catch (error) {
        return nextFunction(error);
    }
};

export const getPostById = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    const { postId } = req.params;

    try {
        const { post, author } = await findById(String(postId));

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
        return nextFunction(error);
    }
};

export const getMyPosts = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    const { id } = req.user;

    try {
        const myPosts = await getMyMany(id);

        logger.info('You  successfully recieved all your posts');
        res.status(200).json({ posts: myPosts });
    } catch (error) {
        return nextFunction(error);
    }
};

export const deletePosts = async function (
    req: Request,
    res: Response,
    nextFunction: NextFunction
): Promise<void> {
    const { postId } = req.params;
    const { id } = req.user;

    try {
        await deleteOne(id, String(postId));
        logger.info(`Post '${postId}' was successfully deleted`);
        res.status(200).json({ message: 'Post was successfully deleted' });
    } catch (error) {
        return nextFunction(error);
    }
};
