/**
 * WebSocket Connection Manager
 * Handles WebSocket connections with automatic reconnection and error handling
 */

class WebSocketManager {
  constructor(url, options = {}) {
    this.url = url;
    this.options = {
      maxReconnectAttempts: 5,
      reconnectInterval: 3000,
      heartbeatInterval: 30000,
      ...options
    };
    
    this.ws = null;
    this.reconnectAttempts = 0;
    this.isConnected = false;
    this.messageQueue = [];
    this.eventListeners = new Map();
    this.heartbeatTimer = null;
    this.reconnectTimer = null;
    
    // Bind methods to preserve context
    this.connect = this.connect.bind(this);
    this.disconnect = this.disconnect.bind(this);
    this.send = this.send.bind(this);
    this.onOpen = this.onOpen.bind(this);
    this.onMessage = this.onMessage.bind(this);
    this.onError = this.onError.bind(this);
    this.onClose = this.onClose.bind(this);
  }

  connect() {
    try {
      // Check if WebSocket is supported
      if (typeof WebSocket === 'undefined') {
        console.warn('WebSocket not supported in this environment');
        return Promise.reject(new Error('WebSocket not supported'));
      }

      // Don't connect if already connected or connecting
      if (this.ws && (this.ws.readyState === WebSocket.CONNECTING || this.ws.readyState === WebSocket.OPEN)) {
        return Promise.resolve();
      }

      console.log(`Attempting to connect to WebSocket: ${this.url}`);
      
      return new Promise((resolve, reject) => {
        try {
          this.ws = new WebSocket(this.url);
          
          // Set up event handlers
          this.ws.onopen = (event) => {
            this.onOpen(event);
            resolve();
          };
          
          this.ws.onmessage = this.onMessage;
          this.ws.onerror = (event) => {
            this.onError(event);
            reject(new Error(`WebSocket connection failed: ${event.type}`));
          };
          
          this.ws.onclose = this.onClose;
          
          // Set connection timeout
          setTimeout(() => {
            if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
              this.ws.close();
              reject(new Error('WebSocket connection timeout'));
            }
          }, 10000);
          
        } catch (error) {
          console.error('WebSocket connection error:', error);
          reject(error);
        }
      });
    } catch (error) {
      console.error('WebSocket setup error:', error);
      return Promise.reject(error);
    }
  }

  disconnect() {
    try {
      this.isConnected = false;
      this.clearTimers();
      
      if (this.ws) {
        this.ws.close(1000, 'Client disconnect');
        this.ws = null;
      }
      
      // Clear message queue
      this.messageQueue = [];
      console.log('WebSocket disconnected');
    } catch (error) {
      console.error('WebSocket disconnect error:', error);
    }
  }

  send(data) {
    try {
      if (!data) {
        console.warn('No data provided to send');
        return false;
      }

      const message = typeof data === 'string' ? data : JSON.stringify(data);
      
      if (this.isConnected && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(message);
        return true;
      } else {
        // Queue message for later sending
        this.messageQueue.push(message);
        console.log('Message queued - WebSocket not connected');
        
        // Attempt to reconnect if not already trying
        if (!this.reconnectTimer) {
          this.attemptReconnect();
        }
        
        return false;
      }
    } catch (error) {
      console.error('WebSocket send error:', error);
      return false;
    }
  }

  addEventListener(type, listener) {
    if (!this.eventListeners.has(type)) {
      this.eventListeners.set(type, new Set());
    }
    this.eventListeners.get(type).add(listener);
  }

  removeEventListener(type, listener) {
    if (this.eventListeners.has(type)) {
      this.eventListeners.get(type).delete(listener);
    }
  }

  emit(type, data) {
    if (this.eventListeners.has(type)) {
      this.eventListeners.get(type).forEach(listener => {
        try {
          listener(data);
        } catch (error) {
          console.error(`Event listener error for ${type}:`, error);
        }
      });
    }
  }

  onOpen(event) {
    console.log('WebSocket connected');
    this.isConnected = true;
    this.reconnectAttempts = 0;
    
    // Start heartbeat
    this.startHeartbeat();
    
    // Send queued messages
    this.flushMessageQueue();
    
    this.emit('open', event);
  }

  onMessage(event) {
    try {
      let data = event.data;
      
      // Try to parse JSON
      try {
        data = JSON.parse(data);
      } catch (e) {
        // Keep as string if not valid JSON
      }
      
      // Handle heartbeat responses
      if (data && data.type === 'pong') {
        return;
      }
      
      this.emit('message', data);
    } catch (error) {
      console.error('WebSocket message handling error:', error);
    }
  }

  onError(event) {
    console.error('WebSocket error:', event);
    this.emit('error', event);
  }

  onClose(event) {
    console.log(`WebSocket closed: ${event.code} - ${event.reason}`);
    this.isConnected = false;
    this.clearTimers();
    
    this.emit('close', event);
    
    // Attempt to reconnect unless it was a clean close
    if (event.code !== 1000 && this.reconnectAttempts < this.options.maxReconnectAttempts) {
      this.attemptReconnect();
    }
  }

  attemptReconnect() {
    if (this.reconnectAttempts >= this.options.maxReconnectAttempts) {
      console.error('Max reconnection attempts reached');
      this.emit('maxReconnectAttemptsReached');
      return;
    }

    this.reconnectAttempts++;
    console.log(`Reconnection attempt ${this.reconnectAttempts}/${this.options.maxReconnectAttempts}`);
    
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      this.connect().catch(error => {
        console.error('Reconnection failed:', error);
        // Will trigger another reconnect attempt via onClose
      });
    }, this.options.reconnectInterval * this.reconnectAttempts);
  }

  startHeartbeat() {
    this.heartbeatTimer = setInterval(() => {
      if (this.isConnected && this.ws.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(JSON.stringify({ type: 'ping', timestamp: Date.now() }));
        } catch (error) {
          console.error('Heartbeat error:', error);
        }
      }
    }, this.options.heartbeatInterval);
  }

  clearTimers() {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  flushMessageQueue() {
    while (this.messageQueue.length > 0 && this.isConnected) {
      const message = this.messageQueue.shift();
      try {
        this.ws.send(message);
      } catch (error) {
        console.error('Error sending queued message:', error);
        // Put message back at front of queue
        this.messageQueue.unshift(message);
        break;
      }
    }
  }

  getState() {
    return {
      isConnected: this.isConnected,
      readyState: this.ws ? this.ws.readyState : null,
      reconnectAttempts: this.reconnectAttempts,
      queuedMessages: this.messageQueue.length,
      url: this.url
    };
  }
}

// Export for use in other modules
export default WebSocketManager;

// Create a default instance for development WebSocket connections
export const devWebSocketManager = new WebSocketManager('ws://localhost:4005', {
  maxReconnectAttempts: 3,
  reconnectInterval: 2000,
  heartbeatInterval: 15000
});

// Graceful fallback for development environment
export const createSafeWebSocketConnection = (url, options = {}) => {
  try {
    const manager = new WebSocketManager(url, options);
    
    // Add error handling
    manager.addEventListener('error', (error) => {
      console.warn(`WebSocket connection to ${url} failed:`, error);
    });
    
    manager.addEventListener('maxReconnectAttemptsReached', () => {
      console.warn(`WebSocket connection to ${url} permanently failed - using fallback mode`);
    });
    
    return manager;
  } catch (error) {
    console.error('Failed to create WebSocket manager:', error);
    
    // Return a mock manager for fallback
    return {
      connect: () => Promise.resolve(),
      disconnect: () => {},
      send: () => false,
      addEventListener: () => {},
      removeEventListener: () => {},
      getState: () => ({ isConnected: false, readyState: null })
    };
  }
};
