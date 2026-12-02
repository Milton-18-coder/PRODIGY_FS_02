class AppError extends Error {
  constructor(message, statusCode = 500, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
  }
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, _next) {
  // Handle Multer upload errors cleanly
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'Profile photo must be smaller than 3 MB.',
      errors: { profile_photo: 'File exceeds maximum 3 MB limit.' },
    });
  }

  if (err && err.message && err.message.includes('Only PNG, JPG, JPEG, and WEBP')) {
    return res.status(400).json({
      success: false,
      message: err.message,
      errors: { profile_photo: err.message },
    });
  }

  // Handle MySQL duplicate key errors gracefully
  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(409).json({
      success: false,
      message: 'A record with that unique value already exists.',
    });
  }

  const statusCode = err.statusCode || 500;
  const response = {
    success: false,
    message: err.message || 'Internal server error',
  };

  if (err.errors) {
    response.errors = err.errors;
  }

  if (process.env.NODE_ENV === 'development' && statusCode >= 500) {
    console.error('[ServerError]', err);
  }

  return res.status(statusCode).json(response);
}

module.exports = { AppError, notFoundHandler, errorHandler };
