// Standardized API response utilities for BITEZ Backend

/**
 * Send standard success response
 */
function sendSuccess(res, data = {}, message = 'Operation successful', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    message,
    ...data
  });
}

/**
 * Send standard error response
 */
function sendError(res, message = 'Internal Server Error', statusCode = 500, error = null) {
  const payload = {
    success: false,
    message
  };

  if (process.env.NODE_ENV !== 'production' && error) {
    payload.error = error.message || error;
  }

  return res.status(statusCode).json(payload);
}

/**
 * Send bad request response (400)
 */
function sendBadRequest(res, message = 'Invalid request parameters') {
  return sendError(res, message, 400);
}

/**
 * Send unauthorized response (401)
 */
function sendUnauthorized(res, message = 'Authentication required') {
  return sendError(res, message, 401);
}

/**
 * Send forbidden response (403)
 */
function sendForbidden(res, message = 'Access denied') {
  return sendError(res, message, 403);
}

/**
 * Send resource not found response (404)
 */
function sendNotFound(res, message = 'Requested resource not found') {
  return sendError(res, message, 404);
}

module.exports = {
  sendSuccess,
  sendError,
  sendBadRequest,
  sendUnauthorized,
  sendForbidden,
  sendNotFound
};
