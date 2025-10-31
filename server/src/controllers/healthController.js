import os from 'os';
import { logInfo } from '../utils/logger.js';

export const getHealth = (req, res) => {
  const healthInfo = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    system: {
      platform: process.platform,
      nodeVersion: process.version,
      memory: {
        total: os.totalmem(),
        free: os.freemem(),
        used: os.totalmem() - os.freemem(),
      },
      cpu: {
        cores: os.cpus().length,
        loadAvg: os.loadavg(),
      }
    }
  };

  // Log health check
  logInfo('Health check performed', { healthInfo });

  return res.json(healthInfo);
};
