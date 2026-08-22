const VALIDATION_ERROR_PREFIXES = ['code must not be empty', 'code too large'];

export function errorHandler(err, req, res, next) {
  const isValidationError = VALIDATION_ERROR_PREFIXES.some((prefix) =>
    err.message.startsWith(prefix)
  );

  if (isValidationError) {
    return res.status(400).json({ error: err.message });
  }

  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
}

export default errorHandler;
