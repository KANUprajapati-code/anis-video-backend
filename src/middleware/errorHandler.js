export function notFoundHandler(_req, res) {
  res.status(404).json({ message: 'Requested API route was not found.' });
}

export function errorHandler(err, _req, res, _next) {
  if (err?.name === 'ZodError') {
    return res.status(400).json({
      message: 'Validation failed.',
      errors: err.errors.map((item) => ({
        field: item.path.join('.'),
        message: item.message,
      })),
    });
  }

  if (err?.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'record';
    return res.status(409).json({
      message: `Duplicate value for ${field}.`,
    });
  }

  if (err?.name === 'MulterError') {
    return res.status(400).json({ message: err.message });
  }

  const statusCode = err.statusCode || 500;
  return res.status(statusCode).json({
    message: err.message || 'Internal server error.',
  });
}
