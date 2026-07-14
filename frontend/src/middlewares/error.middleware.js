const { errorResponse } = require('../utils/response');

const errorHandler = (err, req, res, next) => {
  console.error('Error Handler:', err);

  if (err.name === 'ValidationError') {
    return errorResponse(res, err.message, 400, err.errors);
  }

  // Handle Prisma errors
  if (err.code && err.code.startsWith('P')) {
    return errorResponse(res, `Database error: ${err.message}`, 400, { code: err.code });
  }

  const statusCode = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  return errorResponse(res, message, statusCode, process.env.NODE_ENV === 'development' ? err.stack : null);
};

module.exports = {
  errorHandler,
};
