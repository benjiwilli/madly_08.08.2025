export function errorHandler(err, req, res, _next) {
  const statusCode = err.status || err.statusCode || 500;
  const response = {
    error: statusCode >= 500 ? 'Internal Server Error' : 'Request Error',
    message: err.publicMessage || err.message || 'An unexpected error occurred',
    requestId: req.headers['x-request-id'] || res.getHeader?.('X-Request-ID')
  };
  // Avoid logging sensitive info
  console.error('API error:', {
    statusCode,
    path: req.originalUrl || req.url,
    method: req.method,
    message: err.message,
  });
  res.status(statusCode).json(response);
}

