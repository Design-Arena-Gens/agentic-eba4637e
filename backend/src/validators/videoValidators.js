const { body } = require('express-validator');

const uploadValidation = [
  body('title').trim().notEmpty().withMessage('Title is required'),
  body('description')
    .trim()
    .isLength({ min: 10 })
    .withMessage('Description must be at least 10 characters'),
  body('tags')
    .isArray({ max: 10 })
    .withMessage('Tags must be an array with up to 10 items')
];

module.exports = {
  uploadValidation
};
