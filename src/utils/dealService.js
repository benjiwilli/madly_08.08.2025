import { supabase } from './supabase';

const dealService = {
  // Get all deals with pagination
  getDeals: async (options = {}) => {
    try {
      let query = supabase?.from('deals')?.select(`
          *,
          owner:user_profiles!deals_owner_id_fkey(id, full_name, email),
          created_by_user:user_profiles!deals_created_by_fkey(id, full_name, email),
          financial_data(id, period_year, revenue, ebitda),
          valuations(id, method, enterprise_value, created_at)
        `)?.order('created_at', { ascending: false });

      if (options?.status) {
        query = query?.eq('status', options?.status);
      }

      if (options?.limit) {
        query = query?.limit(options?.limit);
      }

      const { data, error } = await query;

      if (error) {
        return { success: false, error: error?.message };
      }

      return { success: true, data };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('NetworkError') ||
          error?.name === 'TypeError' && error?.message?.includes('fetch')) {
        return { 
          success: false, 
          error: 'Cannot connect to database. Your Supabase project may be paused or deleted. Please visit your Supabase dashboard to check project status.' 
        };
      }
      return { success: false, error: 'Failed to load deals' };
    }
  },

  // Get single deal with all related data
  getDealById: async (dealId) => {
    try {
      const { data, error } = await supabase?.from('deals')?.select(`
          *,
          owner:user_profiles!deals_owner_id_fkey(id, full_name, email, role),
          created_by_user:user_profiles!deals_created_by_fkey(id, full_name, email),
          financial_data(*),
          service_mix(*),
          valuations(*),
          scenarios(*),
          integration_plans(*),
          documents(*),
          portfolio_kpis(*)
        `)?.eq('id', dealId)?.single();

      if (error) {
        return { success: false, error: error?.message };
      }

      return { success: true, data };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('NetworkError') ||
          error?.name === 'TypeError' && error?.message?.includes('fetch')) {
        return { 
          success: false, 
          error: 'Cannot connect to database. Your Supabase project may be paused or deleted. Please visit your Supabase dashboard to check project status.' 
        };
      }
      return { success: false, error: 'Failed to load deal details' };
    }
  },

  // Create new deal
  createDeal: async (dealData) => {
    try {
      const { data, error } = await supabase?.from('deals')?.insert([dealData])?.select()?.single();

      if (error) {
        return { success: false, error: error?.message };
      }

      return { success: true, data };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('NetworkError') ||
          error?.name === 'TypeError' && error?.message?.includes('fetch')) {
        return { 
          success: false, 
          error: 'Cannot connect to database. Your Supabase project may be paused or deleted. Please visit your Supabase dashboard to check project status.' 
        };
      }
      return { success: false, error: 'Failed to create deal' };
    }
  },

  // Update deal
  updateDeal: async (dealId, updates) => {
    try {
      const { data, error } = await supabase?.from('deals')?.update(updates)?.eq('id', dealId)?.select()?.single();

      if (error) {
        return { success: false, error: error?.message };
      }

      return { success: true, data };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('NetworkError') ||
          error?.name === 'TypeError' && error?.message?.includes('fetch')) {
        return { 
          success: false, 
          error: 'Cannot connect to database. Your Supabase project may be paused or deleted. Please visit your Supabase dashboard to check project status.' 
        };
      }
      return { success: false, error: 'Failed to update deal' };
    }
  },

  // Delete deal
  deleteDeal: async (dealId) => {
    try {
      const { error } = await supabase?.from('deals')?.delete()?.eq('id', dealId);

      if (error) {
        return { success: false, error: error?.message };
      }

      return { success: true };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('NetworkError') ||
          error?.name === 'TypeError' && error?.message?.includes('fetch')) {
        return { 
          success: false, 
          error: 'Cannot connect to database. Your Supabase project may be paused or deleted. Please visit your Supabase dashboard to check project status.' 
        };
      }
      return { success: false, error: 'Failed to delete deal' };
    }
  },

  // Get portfolio KPIs
  getPortfolioKPIs: async () => {
    try {
      const { data, error } = await supabase?.from('portfolio_kpis')?.select(`
          *,
          deal:deals(id, name, target_company, status)
        `)?.order('kpi_date', { ascending: false });

      if (error) {
        return { success: false, error: error?.message };
      }

      return { success: true, data };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('NetworkError') ||
          error?.name === 'TypeError' && error?.message?.includes('fetch')) {
        return { 
          success: false, 
          error: 'Cannot connect to database. Your Supabase project may be paused or deleted. Please visit your Supabase dashboard to check project status.' 
        };
      }
      return { success: false, error: 'Failed to load portfolio KPIs' };
    }
  },

  // Get financial data for deal
  getFinancialData: async (dealId) => {
    try {
      const { data, error } = await supabase?.from('financial_data')?.select('*')?.eq('deal_id', dealId)?.order('period_year', { ascending: true });

      if (error) {
        return { success: false, error: error?.message };
      }

      return { success: true, data };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('NetworkError') ||
          error?.name === 'TypeError' && error?.message?.includes('fetch')) {
        return { 
          success: false, 
          error: 'Cannot connect to database. Your Supabase project may be paused or deleted. Please visit your Supabase dashboard to check project status.' 
        };
      }
      return { success: false, error: 'Failed to load financial data' };
    }
  },

  // Update financial data
  upsertFinancialData: async (dealId, financialData) => {
    try {
      const dataWithDealId = financialData?.map(item => ({
        ...item,
        deal_id: dealId
      }));

      const { data, error } = await supabase?.from('financial_data')?.upsert(dataWithDealId, { onConflict: 'deal_id,period_year,period_type' })?.select();

      if (error) {
        return { success: false, error: error?.message };
      }

      return { success: true, data };
    } catch (error) {
      if (error?.message?.includes('Failed to fetch') || 
          error?.message?.includes('NetworkError') ||
          error?.name === 'TypeError' && error?.message?.includes('fetch')) {
        return { 
          success: false, 
          error: 'Cannot connect to database. Your Supabase project may be paused or deleted. Please visit your Supabase dashboard to check project status.' 
        };
      }
      return { success: false, error: 'Failed to update financial data' };
    }
  }
};

// Export individual functions for named imports
export const getDeals = dealService.getDeals;
export const getDealById = dealService.getDealById;
export const createDeal = dealService.createDeal;
export const updateDeal = dealService.updateDeal;
export const deleteDeal = dealService.deleteDeal;
export const updateFinancialData = dealService.updateFinancialData;

// Additional function for stage benchmarks
export const getStageBenchmarks = async (stage) => {
  try {
    const { data, error } = await supabase?.from('deals')
      ?.select('stage, value, close_date, industry')
      ?.eq('stage', stage)
      ?.not('value', 'is', null)
      ?.order('close_date', { ascending: false })
      ?.limit(100);
    
    if (error) {
      return { success: false, error: error?.message };
    }
    
    // Calculate benchmarks
    const values = data.map(d => d.value).filter(v => v > 0);
    const avg = values.reduce((a, b) => a + b, 0) / values.length;
    const sorted = values.sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    
    return {
      success: true,
      data: {
        stage,
        average: avg,
        median,
        min: Math.min(...values),
        max: Math.max(...values),
        count: values.length,
        percentiles: {
          p25: sorted[Math.floor(sorted.length * 0.25)],
          p75: sorted[Math.floor(sorted.length * 0.75)],
          p90: sorted[Math.floor(sorted.length * 0.90)]
        }
      }
    };
  } catch (error) {
    return { success: false, error: 'Failed to get stage benchmarks' };
  }
};

export default dealService;