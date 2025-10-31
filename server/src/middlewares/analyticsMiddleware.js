import { logInfo } from '../utils/logger.js';

const analyticsMiddleware = (req, res, next) => {
  // Capture request start time
  req.startTime = Date.now();

  // Capture original end function
  const originalEnd = res.end;

  // Override end function to capture response time
  res.end = function(...args) {
    // Calculate response time
    const responseTime = Date.now() - req.startTime;

    // Prepare analytics data
    const analyticsData = {
      method: req.method,
      path: req.path,
      query: req.query,
      statusCode: res.statusCode,
      responseTime,
      userAgent: req.get('user-agent'),
      ip: req.ip,
      timestamp: new Date().toISOString()
    };

    // Log analytics data
    logInfo('API Request', analyticsData);

    // Call original end function
    originalEnd.apply(res, args);
  };

  next();
};

export default analyticsMiddleware;