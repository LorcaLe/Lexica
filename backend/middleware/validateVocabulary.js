import { body, param, validationResult } from 'express-validator';

// Runs after the express-validator chains below and turns any failures
// into a single 400 response with a readable message.
export function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (!result.isEmpty()) {
    return res.status(400).json({
      message: result
        .array()
        .map((e) => e.msg)
        .join(' '),
    });
  }
  next();
}

// Shared rules for the three translation fields + metadata.
// `optional` lets the same chain be reused for PUT (partial updates).
const wordField = (field, max) =>
  body(field)
    .optional()
    .trim()
    .notEmpty()
    .withMessage(`${field} cannot be empty.`)
    .isLength({ max })
    .withMessage(`${field} must be ${max} characters or fewer.`)
    .escape(); // neutralises any HTML/script the client sends, guards against stored XSS

export const validateCreate = [
  body('english')
    .trim()
    .notEmpty()
    .withMessage('English is required.')
    .isLength({ max: 100 })
    .escape(),
  body('german')
    .trim()
    .notEmpty()
    .withMessage('German is required.')
    .isLength({ max: 100 })
    .escape(),
  body('vietnamese')
    .trim()
    .notEmpty()
    .withMessage('Vietnamese is required.')
    .isLength({ max: 160 })
    .escape(),
  body('type').optional().trim().isLength({ max: 40 }).escape(),
  body('difficulty')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Difficulty must be Beginner, Intermediate or Advanced.'),
  body('favorite')
    .optional()
    .isBoolean()
    .withMessage('favorite must be true or false.')
    .toBoolean(),
  handleValidation,
];

export const validateUpdate = [
  wordField('english', 100),
  wordField('german', 100),
  wordField('vietnamese', 160),
  body('type').optional().trim().isLength({ max: 40 }).escape(),
  body('difficulty')
    .optional()
    .isIn(['Beginner', 'Intermediate', 'Advanced'])
    .withMessage('Difficulty must be Beginner, Intermediate or Advanced.'),
  body('favorite')
    .optional()
    .isBoolean()
    .withMessage('favorite must be true or false.')
    .toBoolean(),
  handleValidation,
];

export const validateObjectId = [
  param('id').isMongoId().withMessage('Invalid vocabulary id.'),
  handleValidation,
];
