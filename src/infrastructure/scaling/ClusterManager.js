import cluster from 'cluster';
import os from 'os';
import { EventEmitter } from 'events';

class ClusterManager extends EventEmitter {
  constructor(options = {}) {
    super();
    
    this.options = {
      workers: options.workers || os.cpus().length,
      respawn: options.respawn !== false,
      maxRestarts: options.maxRestarts || 10,
      restartWindow: options.restartWindow || 60000, // 1 minute
      gracefulTimeout: options.gracefulTimeout || 30000, // 30 seconds
      ...options
    };

    this.workers = new Map();
    this.restartCounts = new Map();
    this.isShuttingDown = false;
    
    this.setupCluster();
  }

  setupCluster() {
    if (cluster.isMaster) {
      this.setupMaster();
    } else {
      this.setupWorker();
    }
  }

  setupMaster() {
    console.log(`🚀 Master ${process.pid} starting with ${this.options.workers} workers`);

    // Configure cluster settings
    cluster.setupMaster({
      stdio: ['inherit', 'inherit', 'inherit', 'ipc']
    });

    // Fork workers
    for (let i = 0; i < this.options.workers; i++) {
      this.forkWorker();
    }

    // Handle worker events
    cluster.on('fork', (worker) => {
      console.log(`👷 Worker ${worker.process.pid} forked`);
      this.workers.set(worker.id, {
        worker,
        startTime: Date.now(),
        restarts: 0
      });
    });

    cluster.on('online', (worker) => {
      console.log(`✅ Worker ${worker.process.pid} online`);
      this.emit('workerOnline', worker);
    });

    cluster.on('listening', (worker, address) => {
      console.log(`🎧 Worker ${worker.process.pid} listening on ${address.address}:${address.port}`);
      this.emit('workerListening', worker, address);
    });

    cluster.on('disconnect', (worker) => {
      console.log(`🔌 Worker ${worker.process.pid} disconnected`);
      this.workers.delete(worker.id);
      this.emit('workerDisconnect', worker);
    });

    cluster.on('exit', (worker, code, signal) => {
      console.log(`💀 Worker ${worker.process.pid} died (${signal || code})`);
      this.handleWorkerExit(worker, code, signal);
    });

    // Graceful shutdown handling
    this.setupGracefulShutdown();

    // Health monitoring
    this.startHealthMonitoring();

    // Load balancing monitoring
    this.startLoadMonitoring();
  }

  setupWorker() {
    // Worker-specific setup
    console.log(`👷‍♂️ Worker ${process.pid} started`);

    // Handle shutdown signals from master
    process.on('SIGTERM', () => {
      console.log(`Worker ${process.pid} received SIGTERM, shutting down gracefully...`);
      this.gracefulWorkerShutdown();
    });

    // Memory monitoring
    this.monitorWorkerMemory();

    // Error handling
    process.on('uncaughtException', (error) => {
      console.error(`Worker ${process.pid} uncaught exception:`, error);
      process.exit(1);
    });

    process.on('unhandledRejection', (reason, promise) => {
      console.error(`Worker ${process.pid} unhandled rejection:`, reason);
      process.exit(1);
    });
  }

  forkWorker() {
    if (this.isShuttingDown) return;

    const worker = cluster.fork();
    
    // Set worker timeout for startup
    const startupTimeout = setTimeout(() => {
      console.error(`Worker ${worker.process.pid} startup timeout, killing...`);
      worker.kill('SIGKILL');
    }, 30000);

    worker.once('listening', () => {
      clearTimeout(startupTimeout);
    });

    return worker;
  }

  handleWorkerExit(worker, code, signal) {
    const workerInfo = this.workers.get(worker.id);
    if (!workerInfo) return;

    this.workers.delete(worker.id);

    if (this.isShuttingDown) {
      console.log(`Worker ${worker.process.pid} exited during shutdown`);
      return;
    }

    // Check if we should respawn
    if (!this.options.respawn) {
      console.log(`Worker respawn disabled, not restarting worker ${worker.process.pid}`);
      return;
    }

    // Check restart limits
    const restartKey = `${worker.process.pid}_${Math.floor(Date.now() / this.options.restartWindow)}`;
    const currentRestarts = this.restartCounts.get(restartKey) || 0;

    if (currentRestarts >= this.options.maxRestarts) {
      console.error(`Worker ${worker.process.pid} exceeded restart limit (${this.options.maxRestarts}), not restarting`);
      this.emit('workerRestartLimitExceeded', worker);
      return;
    }

    // Restart worker
    console.log(`Restarting worker ${worker.process.pid} (restart ${currentRestarts + 1}/${this.options.maxRestarts})`);
    this.restartCounts.set(restartKey, currentRestarts + 1);
    
    setTimeout(() => {
      this.forkWorker();
    }, 1000); // Delay restart slightly
  }

  setupGracefulShutdown() {
    const signals = ['SIGTERM', 'SIGINT'];

    signals.forEach(signal => {
      process.on(signal, () => {
        console.log(`Master received ${signal}, starting graceful shutdown...`);
        this.gracefulShutdown();
      });
    });
  }

  async gracefulShutdown() {
    if (this.isShuttingDown) return;
    
    this.isShuttingDown = true;
    this.emit('shutdown');

    console.log('🔄 Starting graceful cluster shutdown...');

    // Stop health monitoring
    if (this.healthInterval) {
      clearInterval(this.healthInterval);
    }

    if (this.loadInterval) {
      clearInterval(this.loadInterval);
    }

    // Get all active workers
    const activeWorkers = Object.values(cluster.workers).filter(worker => worker);

    if (activeWorkers.length === 0) {
      console.log('✅ No active workers, exiting immediately');
      process.exit(0);
      return;
    }

    console.log(`Gracefully shutting down ${activeWorkers.length} workers...`);

    // Send SIGTERM to all workers
    activeWorkers.forEach(worker => {
      if (worker.isDead()) return;
      
      console.log(`Sending SIGTERM to worker ${worker.process.pid}`);
      worker.send('shutdown');
      worker.disconnect();
      
      setTimeout(() => {
        if (!worker.isDead()) {
          console.log(`Force killing worker ${worker.process.pid}`);
          worker.kill('SIGKILL');
        }
      }, this.options.gracefulTimeout);
    });

    // Wait for all workers to exit
    const shutdownPromises = activeWorkers.map(worker => {
      return new Promise(resolve => {
        if (worker.isDead()) {
          resolve();
          return;
        }

        worker.once('exit', resolve);
        
        // Fallback timeout
        setTimeout(() => {
          if (!worker.isDead()) {
            worker.kill('SIGKILL');
          }
          resolve();
        }, this.options.gracefulTimeout + 5000);
      });
    });

    try {
      await Promise.all(shutdownPromises);
      console.log('✅ All workers shut down gracefully');
    } catch (error) {
      console.error('❌ Error during worker shutdown:', error);
    }

    console.log('✅ Cluster shutdown complete');
    process.exit(0);
  }

  gracefulWorkerShutdown() {
    // Worker-specific graceful shutdown
    console.log(`Worker ${process.pid} starting graceful shutdown...`);

    // Close server if it exists
    if (global.server) {
      global.server.close(() => {
        console.log(`Worker ${process.pid} server closed`);
        process.exit(0);
      });

      // Force exit after timeout
      setTimeout(() => {
        console.log(`Worker ${process.pid} force exit after timeout`);
        process.exit(1);
      }, this.options.gracefulTimeout);
    } else {
      process.exit(0);
    }
  }

  startHealthMonitoring() {
    this.healthInterval = setInterval(() => {
      this.checkWorkerHealth();
    }, 30000); // Check every 30 seconds
  }

  checkWorkerHealth() {
    const activeWorkers = Object.values(cluster.workers).filter(worker => worker && !worker.isDead());
    
    // Check if we have enough workers
    if (activeWorkers.length < this.options.workers && !this.isShuttingDown) {
      const needed = this.options.workers - activeWorkers.length;
      console.log(`Health check: Need ${needed} more workers, forking...`);
      
      for (let i = 0; i < needed; i++) {
        this.forkWorker();
      }
    }

    // Send health check to workers
    activeWorkers.forEach(worker => {
      if (worker.send) {
        worker.send({ type: 'health-check', timestamp: Date.now() });
      }
    });

    this.emit('healthCheck', {
      activeWorkers: activeWorkers.length,
      expectedWorkers: this.options.workers,
      timestamp: Date.now()
    });
  }

  startLoadMonitoring() {
    this.loadInterval = setInterval(() => {
      this.checkSystemLoad();
    }, 10000); // Check every 10 seconds
  }

  checkSystemLoad() {
    const loadAvg = os.loadavg();
    const cpuCount = os.cpus().length;
    const memUsage = process.memoryUsage();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();

    const metrics = {
      loadAverage: {
        '1min': loadAvg[0],
        '5min': loadAvg[1],
        '15min': loadAvg[2],
        normalized: loadAvg[0] / cpuCount // Load per CPU
      },
      memory: {
        totalMB: Math.round(totalMem / 1024 / 1024),
        freeMB: Math.round(freeMem / 1024 / 1024),
        usedMB: Math.round((totalMem - freeMem) / 1024 / 1024),
        usagePercent: Math.round(((totalMem - freeMem) / totalMem) * 100)
      },
      process: {
        heapUsedMB: Math.round(memUsage.heapUsed / 1024 / 1024),
        heapTotalMB: Math.round(memUsage.heapTotal / 1024 / 1024),
        externalMB: Math.round(memUsage.external / 1024 / 1024),
        rssMB: Math.round(memUsage.rss / 1024 / 1024)
      },
      workers: {
        active: Object.values(cluster.workers).filter(w => w && !w.isDead()).length,
        expected: this.options.workers
      }
    };

    // Auto-scaling logic
    this.handleAutoScaling(metrics);

    this.emit('loadMetrics', metrics);
  }

  handleAutoScaling(metrics) {
    const { loadAverage, memory, workers } = metrics;

    // Scale up conditions
    if (loadAverage.normalized > 0.8 && workers.active < this.options.workers * 1.5) {
      console.log(`High load detected (${loadAverage.normalized.toFixed(2)}), considering scale up...`);
      
      if (memory.usagePercent < 90) {
        console.log('Memory available, scaling up...');
        this.scaleUp(1);
      } else {
        console.log('Memory usage too high, cannot scale up');
      }
    }

    // Scale down conditions (optional, be careful with this)
    if (loadAverage.normalized < 0.3 && workers.active > this.options.workers) {
      console.log(`Low load detected (${loadAverage.normalized.toFixed(2)}), considering scale down...`);
      // Only scale down if we have extra workers and load has been low for a while
      // Implementation would need more sophisticated logic
    }

    // Memory pressure handling
    if (memory.usagePercent > 95) {
      console.warn(`Critical memory usage: ${memory.usagePercent}%`);
      this.emit('memoryPressure', metrics);
    }
  }

  scaleUp(count = 1) {
    if (this.isShuttingDown) return;

    console.log(`Scaling up by ${count} workers`);
    
    for (let i = 0; i < count; i++) {
      this.forkWorker();
    }

    this.emit('scaleUp', { count, timestamp: Date.now() });
  }

  scaleDown(count = 1) {
    const activeWorkers = Object.values(cluster.workers).filter(w => w && !w.isDead());
    
    if (activeWorkers.length <= this.options.workers) {
      console.log('Cannot scale down below minimum worker count');
      return;
    }

    const toKill = Math.min(count, activeWorkers.length - this.options.workers);
    console.log(`Scaling down by ${toKill} workers`);

    for (let i = 0; i < toKill; i++) {
      const worker = activeWorkers[i];
      if (worker) {
        worker.send('shutdown');
        worker.disconnect();
      }
    }

    this.emit('scaleDown', { count: toKill, timestamp: Date.now() });
  }

  monitorWorkerMemory() {
    if (!cluster.isWorker) return;

    setInterval(() => {
      const usage = process.memoryUsage();
      const heapUsedMB = Math.round(usage.heapUsed / 1024 / 1024);
      const rssMB = Math.round(usage.rss / 1024 / 1024);

      // Send memory stats to master
      if (process.send) {
        process.send({
          type: 'memory-stats',
          pid: process.pid,
          heapUsedMB,
          rssMB,
          timestamp: Date.now()
        });
      }

      // Self-restart if memory usage is too high
      if (heapUsedMB > 1000) { // 1GB heap limit
        console.warn(`Worker ${process.pid} memory usage high: ${heapUsedMB}MB heap`);
        
        if (heapUsedMB > 1500) { // 1.5GB critical limit
          console.error(`Worker ${process.pid} critical memory usage: ${heapUsedMB}MB, restarting...`);
          process.exit(1);
        }
      }
    }, 30000);
  }

  getStatus() {
    if (!cluster.isMaster) {
      return { error: 'Status only available from master process' };
    }

    const activeWorkers = Object.values(cluster.workers).filter(w => w && !w.isDead());
    
    return {
      isMaster: cluster.isMaster,
      isWorker: cluster.isWorker,
      masterPid: process.pid,
      workers: {
        active: activeWorkers.length,
        expected: this.options.workers,
        details: activeWorkers.map(worker => ({
          id: worker.id,
          pid: worker.process.pid,
          state: worker.state,
          startTime: this.workers.get(worker.id)?.startTime
        }))
      },
      options: this.options,
      isShuttingDown: this.isShuttingDown,
      uptime: process.uptime()
    };
  }

  // Static helper method to create and start cluster
  static start(serverFactory, options = {}) {
    const clusterManager = new ClusterManager(options);

    if (cluster.isWorker) {
      // Start the server in worker process
      const server = serverFactory();
      global.server = server;
      
      // Handle messages from master
      process.on('message', (msg) => {
        if (msg === 'shutdown' || (msg && msg.type === 'shutdown')) {
          clusterManager.gracefulWorkerShutdown();
        }
      });
    }

    return clusterManager;
  }
}

export default ClusterManager;