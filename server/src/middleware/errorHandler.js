const { ZodError } = require('zod');

function isZodError(err) {
  return err instanceof ZodError;
}

function isMongooseError(err) {
  return Boolean(err && err.name && /^Mongoose|ValidationError|CastError|MongoServerError$/.test(err.name));
}

function handleZodError(err) {
  const details = err.issues.map((issue) => ({
    field: issue.path.join('.'),
    message: issue.message,
  }));
  return { statusCode: 400, message: 'Validation failed', details };
}

function handleCastError(err) {
  return {
    statusCode: 400,
    message: `Invalid ${err.path}: ${err.value}`,
    details: [{ field: err.path, message: 'Value is not a valid ObjectId' }],
  };
}

function handleValidationError(err) {
  const details = Object.values(err.errors).map((e) => ({
    field: e.path,
    message: e.message,
  }));
  return { statusCode: 400, message: 'Validation failed', details };
}

function handleDuplicateKeyError(err) {
  const field = Object.keys(err.keyValue || {}).join(', ') || 'field';
  return {
    statusCode: 409,
    message: `${field} already exists`,
    details: [{ field, message: 'Duplicate key value' }],
  };
}

module.exports = function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let details = err.details;

  if (isZodError(err)) {
    const zod = handleZodError(err);
    statusCode = zod.statusCode;
    message = zod.message;
    details = zod.details;
  } else if (err.name === 'CastError') {
    const cast = handleCastError(err);
    statusCode = cast.statusCode;
    message = cast.message;
    details = cast.details;
  } else if (err.name === 'ValidationError') {
    const val = handleValidationError(err);
    statusCode = val.statusCode;
    message = val.message;
    details = val.details;
  } else if (err.code === 11000) {
    const dup = handleDuplicateKeyError(err);
    statusCode = dup.statusCode;
    message = dup.message;
    details = dup.details;
  }

  const response = { success: false, message };
  if (details) response.details = details;
  if (process.env.NODE_ENV !== 'production') {
    response.stack = err.stack;
  }

  res.status(statusCode).json(response);
};
