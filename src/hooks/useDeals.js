import React, { useState, useEffect } from 'react';
import dealService from '../utils/dealService';

export const useDeals = (options = {}) => {
  const [deals, setDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check for React availability after hooks are initialized
  const isReactAvailable = typeof React !== 'undefined';
  
  if (!isReactAvailable) {
    console.error('React is not available in useDeals hook');
  }

  const loadDeals = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const result = await dealService.getDeals(options);
      
      if (result.success) {
        setDeals(result.data);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to load deals');
    } finally {
      setLoading(false);
    }
  };

  const createDeal = async (dealData) => {
    try {
      setError(null);
      const result = await dealService.createDeal(dealData);
      
      if (result.success) {
        setDeals(prev => [result.data, ...prev]);
        return { success: true, data: result.data };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Failed to create deal';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const updateDeal = async (dealId, updates) => {
    try {
      setError(null);
      const result = await dealService.updateDeal(dealId, updates);
      
      if (result.success) {
        setDeals(prev => prev.map(deal => 
          deal.id === dealId ? { ...deal, ...result.data } : deal
        ));
        return { success: true, data: result.data };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Failed to update deal';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  const deleteDeal = async (dealId) => {
    try {
      setError(null);
      const result = await dealService.deleteDeal(dealId);
      
      if (result.success) {
        setDeals(prev => prev.filter(deal => deal.id !== dealId));
        return { success: true };
      } else {
        setError(result.error);
        return { success: false, error: result.error };
      }
    } catch (err) {
      const errorMsg = 'Failed to delete deal';
      setError(errorMsg);
      return { success: false, error: errorMsg };
    }
  };

  useEffect(() => {
    loadDeals();
  }, []);

  return {
    deals,
    loading,
    error,
    createDeal,
    updateDeal,
    deleteDeal,
    refetch: loadDeals,
    clearError: () => setError(null)
  };
};