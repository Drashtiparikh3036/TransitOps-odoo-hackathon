/**
 * middleware/validate.js
 * express-validator result extractor middleware.
 * Place after validation chains in routes.
 */

import { validationResult } from 'express-validator';
import { AppError } from '../utils/AppError.js';
import { MESSAGES } from '../constants/messages.js';

/**
 * Extracts validation errors and throws AppError if any.
 */
export const validate = (req, _res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
      value: err.value,
    }));

    return next(
      AppError.validation(MESSAGES.VALIDATION_ERROR, formattedErrors),
    );
  }

  return next();
};

export default validate;
