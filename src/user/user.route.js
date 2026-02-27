const express = require('express');
const {
    getProfile,
    getProfileById,
    updateProfile,
} = require('./user.controller');
const authMiddleware = require('../middlewares/auth.middleware');
const {
    getUserByIdDTO,
    updateProfileDTO,
} = require('./validators/user.valiation');
const validateRequest = require('../middlewares/validate.middleware');
const router = express.Router();

router.get('/my_profile', authMiddleware, getProfile);
router.get(
    '/profile/:userId',
    getUserByIdDTO,
    validateRequest,
    authMiddleware,
    getProfileById
);
router.patch(
    '/update_profile',
    updateProfileDTO,
    validateRequest,
    authMiddleware,
    updateProfile
);

module.exports = router;
