const express = require('express');
const {
    createNewPost,
    updatedPost,
    getAllPosts,
    getMyPosts,
    getPostById,
    deletePosts,
} = require('../controllers/post.controller');
const authMiddleware = require('../services/auth-services/auth.middleware');
const {
    getPostByIdDTO,
    deletePostDTO,
    updatePostDTO,
    createPostDTO,
} = require('../validators/post.validation');
const validateRequest = require('../services/validate.middleware');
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

module.exports = router;
