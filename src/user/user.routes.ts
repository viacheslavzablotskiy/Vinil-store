import express from 'express';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { getUserByIdDTO, updateProfileDTO } from './validators/user.validators';
import { getProfile, getProfileById, updateProfile } from './user.controllers';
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

export default router;
