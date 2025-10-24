const express = require('express');
const { signup, login, me, logout } = require('../controllers/authController');
const { signupValidation, loginValidation } = require('../validators/authValidators');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/signup', signupValidation, validate, signup);
router.post('/login', loginValidation, validate, login);
router.get('/me', authenticate, me);
router.post('/logout', authenticate, logout);

module.exports = router;
