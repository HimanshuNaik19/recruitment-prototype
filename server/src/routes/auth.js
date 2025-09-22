import { Router } from 'express';
import { body } from 'express-validator';
import { register, login } from '../controllers/authController.js';

const router = Router();

const emailValidator = body('email')
  .isEmail().withMessage('Valid email is required')
  .normalizeEmail();
const passwordValidator = body('password')
  .isLength({ min: 8 }).withMessage('Password must be at least 8 characters');

router.post('/register', [
  emailValidator,
  passwordValidator,
  body('first_name').optional().isLength({ max: 100 }).withMessage('first_name too long'),
  body('last_name').optional().isLength({ max: 100 }).withMessage('last_name too long'),
], register);

router.post('/login', [
  emailValidator,
  passwordValidator,
], login);

export default router;
