// Health Controller for system health checks
const { logger } = require('../middleware/logging');
const mongoose = require('mongoose');

class HealthController {
  // Basic health check
  async getHealth(req, res, next) {
    try {
      res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development'
      });
    } catch (error) {
      logger.error('Health check failed', { error: error.message });
      next(error);
    }
  }

  // Detailed health check
  async getDetailedHealth(req, res, next) {
    try {
      const health = {
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        version: process.env.npm_package_version || '1.0.0',
        environment: process.env.NODE_ENV || 'development',
        services: {}
      };

      // Check database connection
      try {
        const dbState = mongoose.connection.readyState;
        health.services.database = {
          status: dbState === 1 ? 'OK' : 'ERROR',
          state: dbState,
          message: dbState === 1 ? 'Connected' : 'Disconnected'
        };
      } catch (error) {
        health.services.database = {
          status: 'ERROR',
          message: error.message
        };
      }

      // Check memory usage
      const memUsage = process.memoryUsage();
      health.services.memory = {
        status: 'OK',
        usage: {
          rss: Math.round(memUsage.rss / 1024 / 1024) + ' MB',
          heapTotal: Math.round(memUsage.heapTotal / 1024 / 1024) + ' MB',
          heapUsed: Math.round(memUsage.heapUsed / 1024 / 1024) + ' MB',
          external: Math.round(memUsage.external / 1024 / 1024) + ' MB'
        }
      };

      // Check CPU usage
      const cpuUsage = process.cpuUsage();
      health.services.cpu = {
        status: 'OK',
        usage: {
          user: cpuUsage.user,
          system: cpuUsage.system
        }
      };

      // Overall status
      const hasErrors = Object.values(health.services).some(service => service.status === 'ERROR');
      health.status = hasErrors ? 'DEGRADED' : 'OK';

      res.json(health);
    } catch (error) {
      logger.error('Detailed health check failed', { error: error.message });
      next(error);
    }
  }

  // API status
  async getApiStatus(req, res, next) {
    try {
      const { ApiLog } = require('../models');
      
      // Get recent API logs
      const recentLogs = await ApiLog.find()
        .sort({ timestamp: -1 })
        .limit(100);

      const errorCount = recentLogs.filter(log => log.responseStatus >= 400).length;
      const successCount = recentLogs.filter(log => log.responseStatus < 400).length;
      const avgResponseTime = recentLogs.reduce((sum, log) => sum + log.responseTime, 0) / recentLogs.length;

      res.json({
        success: true,
        data: {
          totalRequests: recentLogs.length,
          successCount,
          errorCount,
          successRate: recentLogs.length > 0 ? ((successCount / recentLogs.length) * 100).toFixed(2) + '%' : '0%',
          averageResponseTime: Math.round(avgResponseTime) + 'ms',
          lastRequest: recentLogs[0]?.timestamp || null
        }
      });
    } catch (error) {
      logger.error('API status check failed', { error: error.message });
      next(error);
    }
  }
}

module.exports = new HealthController();
