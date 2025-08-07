export function requestLogger(req, res, next) {
  const startTimeMs = Date.now();
  res.on('finish', () => {
    const durationMs = Date.now() - startTimeMs;
    const method = req.method;
    const path = req.originalUrl || req.url;
    const status = res.statusCode;
    const requestId = req.headers['x-request-id'] || res.getHeader('X-Request-ID');
    // Keep logs concise to avoid leaking sensitive data
    console.log(`${method} ${path} - ${status} - ${durationMs}ms${requestId ? ` [${requestId}]` : ''}`);
  });
  next();
}

