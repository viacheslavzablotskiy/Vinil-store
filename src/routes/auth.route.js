const express = require('express');
const {
    loginUser,
    logoutUser,
    registerUser,
    newToken,
} = require('../controllers/auth.controller');
const authMiddleware = require('../services/auth-services/auth.middleware');
const validateRequest = require('../services/validate.middleware');
const {
    loginBodyDTO,
    registerBodyDTO,
} = require('../validators/auth.validation');
const router = express.Router();

router.post('/login', loginBodyDTO, validateRequest, loginUser);
router.post('/register', registerBodyDTO, validateRequest, registerUser);
router.post('/logout', authMiddleware, logoutUser);
router.post('/new_token', newToken);

module.exports = router;
