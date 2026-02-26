const express = require('express');
const {
    getProfile,
    getProfileById,
    updateProfile,
} = require('../controllers/user.controller');
const authMiddleware = require('../services/auth-services/auth.middleware');
const {
    getUserByIdDTO,
    updateProfileDTO,
} = require('../validators/user.valiation');
const validateRequest = require('../services/validate.middleware');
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
