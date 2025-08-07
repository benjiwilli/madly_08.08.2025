// Mock for analytics to avoid navigator dependency
class MockAnalytics {
  constructor() {
    this.maxWorkers = 2; // Default value without navigator
    this.workerPool = [];
    this.isInitialized = false;
  }

  initializeWorkerPool() {
    this.isInitialized = true;
  }

  async processData(data) {
    return {
      processed: true,
      data: data
    };
  }

  async generateInsights(data) {
    return {
      insights: ['Mock insight 1', 'Mock insight 2'],
      confidence: 0.8
    };
  }
}

export default MockAnalytics;
