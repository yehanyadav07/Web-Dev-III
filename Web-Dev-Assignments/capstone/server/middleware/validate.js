const { validationResult } = require('express-validator');

/**
 * Express middleware to return 400 with field errors when express-validator fails.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: errors.array()[0].msg,
      errors: errors.array().map((err) => ({ field: err.path, message: err.msg })),
    });
  }
  next();
};

module.exports = handleValidationErrors;
