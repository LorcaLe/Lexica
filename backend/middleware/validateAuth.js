import { body } from 'express-validator';
import { handleValidation } from './validateVocabulary.js';

export const validateRegister = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required.')
    .isLength({ max: 80 })
    .withMessage('Name must be 80 characters or fewer.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Email is not valid.')
    .normalizeEmail(),
  body('password')
    .isString()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters.'),
  handleValidation,
];

export const validateLogin = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required.')
    .isEmail()
    .withMessage('Email is not valid.')
    .normalizeEmail(),
  body('password').notEmpty().withMessage('Password is required.'),
  handleValidation,
];