import express from 'express';
import {
    loginUser,
    registerUser,
    logoutUser,
    newToken,
} from './auth.controllers';
import { authMiddleware } from '../middlewares/auth.middleware';
import { validateRequest } from '../middlewares/validate.middleware';
import { loginBodyDTO, registerBodyDTO } from './validators/auth.validators';
const router = express.Router();

router.post('/login', loginBodyDTO, validateRequest, loginUser);
router.post('/register', registerBodyDTO, validateRequest, registerUser);
router.post('/logout', authMiddleware, logoutUser);
router.post('/new_token', newToken);

export default router;
