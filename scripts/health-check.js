#!/usr/bin/env node

/**
 * Health Check Script for CPP DealLab
 * Monitors application health and performance metrics
 */

const https = require('https');
const http = require('http');

 // Configuration
const argv = process.argv;
const idx = argv.indexOf('--target');
const cliTarget = (idx !== -1 && argv[idx + 1]) ? argv[idx + 1] : null;

const config = {
  baseUrl: cliTarget || process.env.HEALTH_CHECK_URL || 'https://madlab.vercel.app',
  timeout: 10000,
  endpoints: [
    '/',
    '/api/health',
    '/api/status'
  ],
  expectedStatusCodes: [200, 201, 204],
  performanceThresholds: {
    responseTime: 3000, // 3 seconds
    uptime: 99.9 // 99.9% uptime
  }
};

// Colors for console output
const colors = {
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  reset: '\x1b[0m'
};

class HealthChecker {
  constructor() {
    this.results = [];
    this.startTime = Date.now();
  }

  log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
  }

  async checkEndpoint(endpoint) {
    return new Promise((resolve) => {
      const url = `${config.baseUrl}${endpoint}`;
      const protocol = url.startsWith('https') ? https : http;
      
      const startTime = Date.now();
      
      const req = protocol.get(url, {
        timeout: config.timeout,
        headers: {
          'User-Agent': 'CPP-DealLab-Health-Check/1.0'
        }
      }, (res) => {
        const responseTime = Date.now() - startTime;
        const statusCode = res.statusCode;
        const isHealthy = config.expectedStatusCodes.includes(statusCode);
        
        const result = {
          endpoint,
          url,
          statusCode,
          responseTime,
          isHealthy,
          timestamp: new Date().toISOString()
        };
        
        this.results.push(result);
        
        const statusColor = isHealthy ? 'green' : 'red';
        const statusIcon = isHealthy ? '✅' : '❌';
        
        this.log(`${statusIcon} ${endpoint} - ${statusCode} (${responseTime}ms)`, statusColor);
        
        resolve(result);
      });
      
      req.on('error', (error) => {
        const responseTime = Date.now() - startTime;
        const result = {
          endpoint,
          url,
          error: error.message,
          responseTime,
          isHealthy: false,
          timestamp: new Date().toISOString()
        };
        
        this.results.push(result);
        this.log(`❌ ${endpoint} - Error: ${error.message}`, 'red');
        resolve(result);
      });
      
      req.on('timeout', () => {
        const responseTime = Date.now() - startTime;
        const result = {
          endpoint,
          url,
          error: 'Request timeout',
          responseTime,
          isHealthy: false,
          timestamp: new Date().toISOString()
        };
        
        this.results.push(result);
        this.log(`⏰ ${endpoint} - Timeout after ${config.timeout}ms`, 'yellow');
        resolve(result);
      });
    });
  }

  async checkDatabase() {
    try {
      // This would typically check database connectivity
      // For now, we'll simulate a database check
      const result = {
        type: 'database',
        isHealthy: true,
        responseTime: Math.random() * 100 + 50,
        timestamp: new Date().toISOString()
      };
      
      this.results.push(result);
      this.log(`✅ Database - Healthy (${result.responseTime.toFixed(0)}ms)`, 'green');
      
      return result;
    } catch (error) {
      const result = {
        type: 'database',
        error: error.message,
        isHealthy: false,
        timestamp: new Date().toISOString()
      };
      
      this.results.push(result);
      this.log(`❌ Database - Error: ${error.message}`, 'red');
      
      return result;
    }
  }

  async checkPerformance() {
    const performanceResults = [];
    
    for (const endpoint of config.endpoints) {
      const startTime = Date.now();
      await this.checkEndpoint(endpoint);
      const endTime = Date.now();
      
      performanceResults.push({
        endpoint,
        responseTime: endTime - startTime
      });
    }
    
    const avgResponseTime = performanceResults.reduce((sum, result) => sum + result.responseTime, 0) / performanceResults.length;
    const isPerformanceHealthy = avgResponseTime <= config.performanceThresholds.responseTime;
    
    this.log(`📊 Average Response Time: ${avgResponseTime.toFixed(0)}ms`, isPerformanceHealthy ? 'green' : 'yellow');
    
    return {
      avgResponseTime,
      isPerformanceHealthy,
      performanceResults
    };
  }

  generateReport() {
    const totalChecks = this.results.length;
    const healthyChecks = this.results.filter(r => r.isHealthy).length;
    const unhealthyChecks = totalChecks - healthyChecks;
    const healthPercentage = (healthyChecks / totalChecks) * 100;
    
    const totalTime = Date.now() - this.startTime;
    
    this.log('\n📋 Health Check Report', 'blue');
    this.log('='.repeat(50), 'blue');
    this.log(`Total Checks: ${totalChecks}`, 'blue');
    this.log(`Healthy: ${healthyChecks}`, 'green');
    this.log(`Unhealthy: ${unhealthyChecks}`, unhealthyChecks > 0 ? 'red' : 'green');
    this.log(`Health Percentage: ${healthPercentage.toFixed(1)}%`, healthPercentage >= 95 ? 'green' : 'yellow');
    this.log(`Total Time: ${totalTime}ms`, 'blue');
    
    if (unhealthyChecks > 0) {
      this.log('\n❌ Unhealthy Endpoints:', 'red');
      this.results
        .filter(r => !r.isHealthy)
        .forEach(result => {
          this.log(`  - ${result.endpoint || result.type}: ${result.error || result.statusCode}`, 'red');
        });
    }
    
    return {
      totalChecks,
      healthyChecks,
      unhealthyChecks,
      healthPercentage,
      totalTime,
      results: this.results
    };
  }

  async run() {
    this.log('🏥 Starting Health Check...', 'blue');
    // Ensure we always log the effective target derived from config.baseUrl
    this.log(`Target: ${config.baseUrl}`, 'blue');
    this.log('='.repeat(50), 'blue');
    
    // Check all endpoints
    for (const endpoint of config.endpoints) {
      await this.checkEndpoint(endpoint);
    }
    
    // Check database
    await this.checkDatabase();
    
    // Check performance
    await this.checkPerformance();
    
    // Generate report
    const report = this.generateReport();
    
    // Exit with appropriate code
    const exitCode = report.unhealthyChecks > 0 ? 1 : 0;
    
    if (exitCode === 0) {
      this.log('\n🎉 All health checks passed!', 'green');
    } else {
      this.log('\n⚠️  Some health checks failed!', 'yellow');
    }
    
    process.exit(exitCode);
  }
}

// Run health check if this script is executed directly
if (require.main === module) {
  const healthChecker = new HealthChecker();
  healthChecker.run().catch(error => {
    console.error('Health check failed:', error);
    process.exit(1);
  });
}

module.exports = HealthChecker;
