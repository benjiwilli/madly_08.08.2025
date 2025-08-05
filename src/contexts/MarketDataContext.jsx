import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { marketDataService } from '../services/marketDataService';

// Create Market Data Context
const MarketDataContext = createContext();

// Market Data Provider Component
export const MarketDataProvider = ({ children, config = {} }) => {
  const [isInitialized, setIsInitialized] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [marketData, setMarketData] = useState(new Map());
  const [comparableData, setComparableData] = useState(null);
  const [transactionData, setTransactionData] = useState(null);

  // Initialize market data service
  useEffect(() => {
    const initializeService = async () => {
      try {
        await marketDataService.initialize(config);
        setIsInitialized(true);
        setConnectionStatus('connected');
      } catch (error) {
        console.error('Failed to initialize market data service:', error);
        setConnectionStatus('error');
      }
    };

    initializeService();

    // Cleanup on unmount
    return () => {
      marketDataService.destroy();
    };
  }, [config]);

  // Fetch market data for a symbol
  const fetchMarketData = useCallback(async (symbol) => {
    if (!isInitialized) return null;

    try {
      setConnectionStatus('fetching');
      const data = await marketDataService.getMarketData(symbol);
      setMarketData(prev => new Map(prev).set(symbol, data));
      setConnectionStatus('connected');
      return data;
    } catch (error) {
      console.error(`Failed to fetch market data for ${symbol}:`, error);
      setConnectionStatus('error');
      throw error;
    }
  }, [isInitialized]);

  // Fetch comparable companies
  const fetchComparables = useCallback(async (targetProfile) => {
    if (!isInitialized) return null;

    try {
      setConnectionStatus('fetching');
      const comparables = await marketDataService.getComparableCompanies(targetProfile);
      const multiples = await marketDataService.getTradingMultiples(comparables);
      
      const comparableData = {
        companies: comparables,
        multiples,
        lastUpdated: new Date().toISOString()
      };
      
      setComparableData(comparableData);
      setConnectionStatus('connected');
      return comparableData;
    } catch (error) {
      console.error('Failed to fetch comparable companies:', error);
      setConnectionStatus('error');
      throw error;
    }
  }, [isInitialized]);

  // Fetch transaction data
  const fetchTransactions = useCallback(async (filters = {}) => {
    if (!isInitialized) return null;

    try {
      setConnectionStatus('fetching');
      const transactions = await marketDataService.getTransactionData(filters);
      setTransactionData({
        transactions,
        filters,
        lastUpdated: new Date().toISOString()
      });
      setConnectionStatus('connected');
      return transactions;
    } catch (error) {
      console.error('Failed to fetch transaction data:', error);
      setConnectionStatus('error');
      throw error;
    }
  }, [isInitialized]);

  // Subscribe to real-time updates
  const subscribe = useCallback((dataType, callback) => {
    if (!isInitialized) return () => {};
    return marketDataService.subscribe(dataType, callback);
  }, [isInitialized]);

  // Context value
  const contextValue = {
    isInitialized,
    connectionStatus,
    marketData,
    comparableData,
    transactionData,
    fetchMarketData,
    fetchComparables,
    fetchTransactions,
    subscribe,
    service: marketDataService
  };

  return (
    <MarketDataContext.Provider value={contextValue}>
      {children}
    </MarketDataContext.Provider>
  );
};

// Custom hook to use market data
export const useMarketData = (symbol) => {
  const context = useContext(MarketDataContext);
  if (!context) {
    throw new Error('useMarketData must be used within a MarketDataProvider');
  }

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { fetchMarketData, subscribe, marketData } = context;

  useEffect(() => {
    if (!symbol) return;

    let mounted = true;

    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);
        
        // Check if data is already cached
        const cachedData = marketData.get(symbol);
        if (cachedData) {
          setData(cachedData);
          setLoading(false);
          return;
        }

        // Fetch new data
        const newData = await fetchMarketData(symbol);
        if (mounted) {
          setData(newData);
        }
      } catch (err) {
        if (mounted) {
          setError(err.message);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    // Subscribe to real-time updates
    const unsubscribe = subscribe(`market_${symbol}`, (newData) => {
      if (mounted) {
        setData(newData);
      }
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, [symbol, fetchMarketData, subscribe, marketData]);

  return { data, loading, error };
};

// Custom hook for comparable companies
export const useComparables = (targetProfile, autoFetch = false) => {
  const context = useContext(MarketDataContext);
  if (!context) {
    throw new Error('useComparables must be used within a MarketDataProvider');
  }

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { fetchComparables, comparableData } = context;

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await fetchComparables(targetProfile);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchComparables, targetProfile]);

  useEffect(() => {
    if (autoFetch && targetProfile) {
      refetch();
    }
  }, [autoFetch, targetProfile, refetch]);

  return {
    data: comparableData,
    loading,
    error,
    refetch
  };
};

// Custom hook for transaction data
export const useTransactions = (filters, autoFetch = false) => {
  const context = useContext(MarketDataContext);
  if (!context) {
    throw new Error('useTransactions must be used within a MarketDataProvider');
  }

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const { fetchTransactions, transactionData } = context;

  const refetch = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await fetchTransactions(filters);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [fetchTransactions, filters]);

  useEffect(() => {
    if (autoFetch) {
      refetch();
    }
  }, [autoFetch, refetch]);

  return {
    data: transactionData,
    loading,
    error,
    refetch
  };
};

// Custom hook for market context
export const useMarketContext = () => {
  const context = useContext(MarketDataContext);
  if (!context) {
    throw new Error('useMarketContext must be used within a MarketDataProvider');
  }
  return context;
};

export default MarketDataContext;