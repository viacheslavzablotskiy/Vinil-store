import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import {
    createPostDTO,
    updatePostDTO,
    deletePostDTO,
    getPostByIdDTO,
} from './validators/post..validators';
import {
    createNewPost,
    updatedPost,
    deletePosts,
    getMyPosts,
    getPostById,
    getAllPosts,
} from './post.controllers';

const router = express.Router();

router.post(
    '/create',
    createPostDTO,
    validateRequest,
    authMiddleware,
    createNewPost
);
router.patch(
    '/update/:postId',
    updatePostDTO,
    validateRequest,
    authMiddleware,
    updatedPost
);
router.delete(
    '/delete/:postId',
    deletePostDTO,
    validateRequest,
    authMiddleware,
    deletePosts
);
router.get('/all_posts', authMiddleware, getAllPosts);
router.get('/my_posts', authMiddleware, getMyPosts);
router.get(
    '/:postId',
    getPostByIdDTO,
    validateRequest,
    authMiddleware,
    getPostById
);

export default router;
