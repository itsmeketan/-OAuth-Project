import logger from '../utils/logger.js';

export default function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // log full error
  logger.error(err);

  // send consistent JSON response
  res.status(status).json({ success: false, message, details: process.env.NODE_ENV === 'development' ? err.stack : undefined });
}
