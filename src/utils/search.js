/**
 * Advanced Search & Filtering System
 * Provides comprehensive search capabilities with fuzzy matching, filters, and real-time suggestions
 */

import { createClient } from '@supabase/supabase-js';
import Fuse from 'fuse.js';

class SearchSystem {
  constructor() {
    this.supabase = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY
    );
    this.searchIndex = new Map();
    this.fuseInstances = new Map();
    this.searchHistory = [];
    this.savedSearches = [];
    this.isInitialized = false;
  }

  /**
   * Initialize search system
   */
  async initialize() {
    try {
      // Load search history and saved searches
      await this.loadSearchData();
      
      // Build search indexes
      await this.buildSearchIndexes();
      
      this.isInitialized = true;
      if (import.meta.env?.DEV) {
    console.log('Search system initialized');
  }
      
      return true;
    } catch (error) {
      console.error('Failed to initialize search system:', error);
      return false;
    }
  }

  /**
   * Load search history and saved searches
   */
  async loadSearchData() {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (user) {
        // Load search history
        const { data: historyData } = await this.supabase
          .from('user_search_history')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(100);

        this.searchHistory = historyData || [];

        // Load saved searches
        const { data: savedData } = await this.supabase
          .from('user_saved_searches')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        this.savedSearches = savedData || [];
      }
    } catch (error) {
      console.error('Failed to load search data:', error);
    }
  }

  /**
   * Build search indexes for different content types
   */
  async buildSearchIndexes() {
    try {
      // Build deals index
      await this.buildDealsIndex();
      
      // Build contacts index
      await this.buildContactsIndex();
      
      // Build documents index
      await this.buildDocumentsIndex();
      
      // Build companies index
      await this.buildCompaniesIndex();
    } catch (error) {
      console.error('Failed to build search indexes:', error);
    }
  }

  /**
   * Build deals search index
   */
  async buildDealsIndex() {
    try {
      const { data: deals, error } = await this.supabase
        .from('deals')
        .select('*');

      if (error) throw error;

      this.searchIndex.set('deals', deals || []);

      // Configure Fuse.js for deals
      const fuseOptions = {
        keys: [
          { name: 'name', weight: 0.7 },
          { name: 'description', weight: 0.5 },
          { name: 'status', weight: 0.3 },
          { name: 'deal_type', weight: 0.4 },
          { name: 'target_company', weight: 0.6 },
          { name: 'buyer_company', weight: 0.6 },
        ],
        threshold: 0.3,
        includeScore: true,
        includeMatches: true,
      };

      this.fuseInstances.set('deals', new Fuse(deals || [], fuseOptions));
    } catch (error) {
      console.error('Failed to build deals index:', error);
    }
  }

  /**
   * Build contacts search index
   */
  async buildContactsIndex() {
    try {
      const { data: contacts, error } = await this.supabase
        .from('contacts')
        .select('*');

      if (error) throw error;

      this.searchIndex.set('contacts', contacts || []);

      const fuseOptions = {
        keys: [
          { name: 'first_name', weight: 0.6 },
          { name: 'last_name', weight: 0.6 },
          { name: 'email', weight: 0.5 },
          { name: 'company', weight: 0.4 },
          { name: 'title', weight: 0.3 },
          { name: 'phone', weight: 0.2 },
        ],
        threshold: 0.3,
        includeScore: true,
        includeMatches: true,
      };

      this.fuseInstances.set('contacts', new Fuse(contacts || [], fuseOptions));
    } catch (error) {
      console.error('Failed to build contacts index:', error);
    }
  }

  /**
   * Build documents search index
   */
  async buildDocumentsIndex() {
    try {
      const { data: documents, error } = await this.supabase
        .from('documents')
        .select('*');

      if (error) throw error;

      this.searchIndex.set('documents', documents || []);

      const fuseOptions = {
        keys: [
          { name: 'title', weight: 0.7 },
          { name: 'description', weight: 0.5 },
          { name: 'file_name', weight: 0.4 },
          { name: 'tags', weight: 0.3 },
          { name: 'deal_name', weight: 0.6 },
        ],
        threshold: 0.3,
        includeScore: true,
        includeMatches: true,
      };

      this.fuseInstances.set('documents', new Fuse(documents || [], fuseOptions));
    } catch (error) {
      console.error('Failed to build documents index:', error);
    }
  }

  /**
   * Build companies search index
   */
  async buildCompaniesIndex() {
    try {
      const { data: companies, error } = await this.supabase
        .from('companies')
        .select('*');

      if (error) throw error;

      this.searchIndex.set('companies', companies || []);

      const fuseOptions = {
        keys: [
          { name: 'name', weight: 0.8 },
          { name: 'industry', weight: 0.5 },
          { name: 'description', weight: 0.4 },
          { name: 'website', weight: 0.2 },
        ],
        threshold: 0.3,
        includeScore: true,
        includeMatches: true,
      };

      this.fuseInstances.set('companies', new Fuse(companies || [], fuseOptions));
    } catch (error) {
      console.error('Failed to build companies index:', error);
    }
  }

  /**
   * Perform comprehensive search across all content types
   */
  async search(query, options = {}) {
    const {
      types = ['deals', 'contacts', 'documents', 'companies'],
      filters = {},
      sortBy = 'relevance',
      limit = 50,
      offset = 0,
    } = options;

    try {
      const results = {
        deals: [],
        contacts: [],
        documents: [],
        companies: [],
        total: 0,
        query,
        filters,
      };

      // Search each content type
      for (const type of types) {
        if (this.fuseInstances.has(type)) {
          const fuse = this.fuseInstances.get(type);
          const searchResults = fuse.search(query);
          
          // Apply filters
          let filteredResults = this.applyFilters(searchResults, filters[type] || {});
          
          // Apply sorting
          filteredResults = this.sortResults(filteredResults, sortBy);
          
          // Apply pagination
          const paginatedResults = filteredResults.slice(offset, offset + limit);
          
          results[type] = paginatedResults.map(result => ({
            ...result.item,
            score: result.score,
            matches: result.matches,
          }));
          
          results.total += filteredResults.length;
        }
      }

      // Save search to history
      await this.saveSearchToHistory(query, results.total);

      return results;
    } catch (error) {
      console.error('Search failed:', error);
      return {
        deals: [],
        contacts: [],
        documents: [],
        companies: [],
        total: 0,
        query,
        filters,
        error: error.message,
      };
    }
  }

  /**
   * Apply filters to search results
   */
  applyFilters(results, filters) {
    return results.filter(result => {
      const item = result.item;
      
      // Date range filter
      if (filters.dateRange) {
        const itemDate = new Date(item.created_at || item.updated_at);
        const startDate = new Date(filters.dateRange.start);
        const endDate = new Date(filters.dateRange.end);
        
        if (itemDate < startDate || itemDate > endDate) {
          return false;
        }
      }

      // Status filter
      if (filters.status && item.status !== filters.status) {
        return false;
      }

      // Type filter
      if (filters.type && item.type !== filters.type) {
        return false;
      }

      // Value range filter (for deals)
      if (filters.valueRange && item.value) {
        const value = parseFloat(item.value);
        if (value < filters.valueRange.min || value > filters.valueRange.max) {
          return false;
        }
      }

      // Tags filter
      if (filters.tags && filters.tags.length > 0) {
        const itemTags = item.tags || [];
        const hasMatchingTag = filters.tags.some(tag => 
          itemTags.includes(tag)
        );
        if (!hasMatchingTag) {
          return false;
        }
      }

      // User filter
      if (filters.userId && item.created_by !== filters.userId) {
        return false;
      }

      return true;
    });
  }

  /**
   * Sort search results
   */
  sortResults(results, sortBy) {
    switch (sortBy) {
      case 'relevance':
        return results.sort((a, b) => a.score - b.score);
      
      case 'date_newest':
        return results.sort((a, b) => 
          new Date(b.item.created_at) - new Date(a.item.created_at)
        );
      
      case 'date_oldest':
        return results.sort((a, b) => 
          new Date(a.item.created_at) - new Date(b.item.created_at)
        );
      
      case 'name_asc':
        return results.sort((a, b) => 
          (a.item.name || '').localeCompare(b.item.name || '')
        );
      
      case 'name_desc':
        return results.sort((a, b) => 
          (b.item.name || '').localeCompare(a.item.name || '')
        );
      
      case 'value_high':
        return results.sort((a, b) => 
          (parseFloat(b.item.value) || 0) - (parseFloat(a.item.value) || 0)
        );
      
      case 'value_low':
        return results.sort((a, b) => 
          (parseFloat(a.item.value) || 0) - (parseFloat(b.item.value) || 0)
        );
      
      default:
        return results;
    }
  }

  /**
   * Get search suggestions based on query
   */
  getSearchSuggestions(query, limit = 10) {
    const suggestions = new Set();
    
    // Add from search history
    this.searchHistory
      .filter(item => 
        item.query.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, limit / 2)
      .forEach(item => suggestions.add(item.query));

    // Add from saved searches
    this.savedSearches
      .filter(item => 
        item.name.toLowerCase().includes(query.toLowerCase()) ||
        item.query.toLowerCase().includes(query.toLowerCase())
      )
      .slice(0, limit / 2)
      .forEach(item => suggestions.add(item.name));

    // Add common search terms
    const commonTerms = [
      'M&A deals',
      'private equity',
      'venture capital',
      'due diligence',
      'financial model',
      'valuation',
      'term sheet',
      'closing',
    ];

    commonTerms
      .filter(term => term.toLowerCase().includes(query.toLowerCase()))
      .forEach(term => suggestions.add(term));

    return Array.from(suggestions).slice(0, limit);
  }

  /**
   * Save search to history
   */
  async saveSearchToHistory(query, resultCount) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (user) {
        const searchRecord = {
          user_id: user.id,
          query,
          result_count: resultCount,
          created_at: new Date().toISOString(),
        };

        const { error } = await this.supabase
          .from('user_search_history')
          .insert(searchRecord);

        if (error) throw error;

        // Add to local history
        this.searchHistory.unshift(searchRecord);
        
        // Keep only last 100 searches
        if (this.searchHistory.length > 100) {
          this.searchHistory = this.searchHistory.slice(0, 100);
        }
      }
    } catch (error) {
      console.error('Failed to save search to history:', error);
    }
  }

  /**
   * Save search as favorite
   */
  async saveSearch(name, query, filters = {}) {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (user) {
        const savedSearch = {
          user_id: user.id,
          name,
          query,
          filters,
          created_at: new Date().toISOString(),
        };

        const { data, error } = await this.supabase
          .from('user_saved_searches')
          .insert(savedSearch)
          .select()
          .single();

        if (error) throw error;

        // Add to local saved searches
        this.savedSearches.unshift(data);

        return data;
      }
    } catch (error) {
      console.error('Failed to save search:', error);
      throw error;
    }
  }

  /**
   * Delete saved search
   */
  async deleteSavedSearch(searchId) {
    try {
      const { error } = await this.supabase
        .from('user_saved_searches')
        .delete()
        .eq('id', searchId);

      if (error) throw error;

      // Remove from local saved searches
      this.savedSearches = this.savedSearches.filter(
        search => search.id !== searchId
      );
    } catch (error) {
      console.error('Failed to delete saved search:', error);
      throw error;
    }
  }

  /**
   * Get search statistics
   */
  async getSearchStats() {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (!user) return null;

      const { data: stats, error } = await this.supabase
        .rpc('get_search_statistics', { user_id: user.id });

      if (error) throw error;

      return stats;
    } catch (error) {
      console.error('Failed to get search stats:', error);
      return null;
    }
  }

  /**
   * Export search results
   */
  async exportSearchResults(searchResults, format = 'csv') {
    try {
      const allResults = [
        ...searchResults.deals,
        ...searchResults.contacts,
        ...searchResults.documents,
        ...searchResults.companies,
      ];

      switch (format.toLowerCase()) {
        case 'csv':
          return this.exportToCSV(allResults);
        
        case 'json':
          return this.exportToJSON(allResults);
        
        case 'excel':
          return this.exportToExcel(allResults);
        
        default:
          throw new Error(`Unsupported export format: ${format}`);
      }
    } catch (error) {
      console.error('Failed to export search results:', error);
      throw error;
    }
  }

  /**
   * Export to CSV format
   */
  exportToCSV(results) {
    if (results.length === 0) return '';

    const headers = Object.keys(results[0]).filter(key => 
      !['score', 'matches'].includes(key)
    );
    
    const csvContent = [
      headers.join(','),
      ...results.map(result => 
        headers.map(header => {
          const value = result[header];
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        }).join(',')
      ),
    ].join('\n');

    return csvContent;
  }

  /**
   * Export to JSON format
   */
  exportToJSON(results) {
    return JSON.stringify(results, null, 2);
  }

  /**
   * Export to Excel format (simplified)
   */
  exportToExcel(results) {
    // This would typically use a library like xlsx
    // For now, return CSV format
    return this.exportToCSV(results);
  }

  /**
   * Refresh search indexes
   */
  async refreshIndexes() {
    await this.buildSearchIndexes();
  }

  /**
   * Clear search history
   */
  async clearSearchHistory() {
    try {
      const { data: { user } } = await this.supabase.auth.getUser();
      
      if (user) {
        const { error } = await this.supabase
          .from('user_search_history')
          .delete()
          .eq('user_id', user.id);

        if (error) throw error;

        this.searchHistory = [];
      }
    } catch (error) {
      console.error('Failed to clear search history:', error);
      throw error;
    }
  }

  /**
   * Get recent searches
   */
  getRecentSearches(limit = 10) {
    return this.searchHistory.slice(0, limit);
  }

  /**
   * Get saved searches
   */
  getSavedSearches() {
    return this.savedSearches;
  }
}

// Create singleton instance
const searchSystem = new SearchSystem();

export default searchSystem;