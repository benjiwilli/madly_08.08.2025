/**
 * MadLab Medispa Financial Models
 * Phase 1: Treatment-based revenue modeling and unit economics
 * Created: 2025-08-05
 */

export const medispaFinancialModels = {
  // Treatment-based revenue modeling
  treatmentRevenueModel: {
    /**
     * Calculate monthly revenue based on service mix and operational data
     * @param {Array} services - Array of service objects with pricing and volume data
     * @param {Object} operationalData - Monthly treatment volumes by category
     * @returns {number} Total monthly revenue
     */
    calculateMonthlyRevenue: (services, operationalData) => {
      if (!services || !Array.isArray(services) || !operationalData) {
        return 0;
      }

      return services.reduce((total, service) => {
        const baseRevenue = service.average_price * (operationalData.treatments_per_month[service.category] || 0);
        const seasonalAdjustment = baseRevenue * (service.seasonal_adjustment_factor || 0);
        return total + baseRevenue + seasonalAdjustment;
      }, 0);
    },
    
    /**
     * Project annual revenue with growth and seasonal factors
     * @param {number} monthlyRevenue - Base monthly revenue
     * @param {number} growthRate - Annual growth rate (decimal)
     * @param {Array} seasonalFactors - Monthly seasonal adjustment factors [12 elements]
     * @returns {number} Projected annual revenue
     */
    projectAnnualRevenue: (monthlyRevenue, growthRate, seasonalFactors = null) => {
      if (!monthlyRevenue || monthlyRevenue <= 0) return 0;
      
      const baseAnnualRevenue = monthlyRevenue * 12 * (1 + (growthRate || 0));
      
      if (!seasonalFactors || !Array.isArray(seasonalFactors) || seasonalFactors.length !== 12) {
        return baseAnnualRevenue;
      }
      
      const seasonalAdjustment = seasonalFactors.reduce((sum, factor) => sum + factor, 0) / 12;
      return baseAnnualRevenue * seasonalAdjustment;
    },

    /**
     * Calculate revenue by treatment category
     * @param {Array} services - Service data
     * @param {Object} operationalData - Operational metrics
     * @returns {Object} Revenue breakdown by category
     */
    calculateRevenueByCategory: (services, operationalData) => {
      const categoryRevenue = {};
      
      services.forEach(service => {
        const category = service.category;
        const volume = operationalData.treatments_per_month[category] || 0;
        const revenue = service.average_price * volume;
        const seasonalRevenue = revenue * (1 + (service.seasonal_adjustment_factor || 0));
        
        categoryRevenue[category] = (categoryRevenue[category] || 0) + seasonalRevenue;
      });
      
      return categoryRevenue;
    }
  },

  // Unit economics for medispa locations
  unitEconomics: {
    /**
     * Calculate revenue per treatment for a service
     * @param {Object} service - Service object with pricing data
     * @returns {number} Revenue per treatment
     */
    revenuePerTreatment: (service) => {
      return service?.average_price || 0;
    },
    
    /**
     * Calculate cost per treatment for a service
     * @param {Object} service - Service object with pricing and margin data
     * @returns {number} Cost per treatment
     */
    costPerTreatment: (service) => {
      if (!service?.average_price || !service?.profit_margin) return 0;
      return service.average_price * (1 - service.profit_margin);
    },
    
    /**
     * Calculate contribution margin per treatment
     * @param {Object} service - Service object with pricing and margin data
     * @returns {number} Contribution margin per treatment
     */
    contributionMargin: (service) => {
      if (!service?.average_price || !service?.profit_margin) return 0;
      return service.average_price * service.profit_margin;
    },
    
    /**
     * Calculate location-level operational metrics
     * @param {Object} location - Location data with financial and operational metrics
     * @returns {Object} Key location-level metrics
     */
    locationLevelMetrics: (location) => {
      if (!location) return {};
      
      return {
        revenuePerSqFt: location.annual_revenue && location.size_sqft 
          ? location.annual_revenue / location.size_sqft 
          : null,
        revenuePerTreatmentRoom: location.annual_revenue && location.treatment_rooms 
          ? location.annual_revenue / location.treatment_rooms 
          : null,
        patientsPerTreatmentRoom: location.unique_patients && location.treatment_rooms 
          ? location.unique_patients / location.treatment_rooms 
          : null,
        utilizationRate: location.actual_treatments && location.capacity_treatments 
          ? location.actual_treatments / location.capacity_treatments 
          : null,
        averageTicketSize: location.annual_revenue && location.unique_patients 
          ? location.annual_revenue / location.unique_patients 
          : null
      };
    },

    /**
     * Calculate provider productivity metrics
     * @param {Object} operationalData - Provider and treatment data
     * @returns {Object} Provider productivity metrics
     */
    providerProductivity: (operationalData) => {
      if (!operationalData) return {};
      
      return {
        treatmentsPerProvider: operationalData.total_treatments && operationalData.provider_count
          ? operationalData.total_treatments / operationalData.provider_count
          : null,
        revenuePerProvider: operationalData.total_revenue && operationalData.provider_count
          ? operationalData.total_revenue / operationalData.provider_count
          : null,
        utilizationRate: operationalData.provider_utilization_rate || null,
        averageTreatmentTime: operationalData.total_treatment_minutes && operationalData.total_treatments
          ? operationalData.total_treatment_minutes / operationalData.total_treatments
          : null
      };
    }
  },

  // Franchise-specific modeling
  franchiseEconomics: {
    /**
     * Calculate franchise fees and costs
     * @param {number} revenue - Annual revenue
     * @param {number} franchiseFeeRate - One-time franchise fee
     * @param {number} royaltyRate - Ongoing royalty rate (decimal)
     * @returns {Object} Franchise cost breakdown
     */
    calculateFranchiseFees: (revenue, franchiseFeeRate, royaltyRate) => {
      return {
        initialFranchiseFee: franchiseFeeRate || 0,
        ongoingRoyalties: (revenue || 0) * (royaltyRate || 0),
        totalFranchiseCosts: (franchiseFeeRate || 0) + ((revenue || 0) * (royaltyRate || 0))
      };
    },
    
    /**
     * Calculate franchise ROI
     * @param {number} investment - Total initial investment
     * @param {number} netIncome - Annual net income
     * @param {number} franchiseCosts - Annual franchise costs
     * @returns {number} Franchise ROI percentage
     */
    franchiseROI: (investment, netIncome, franchiseCosts) => {
      if (!investment || investment <= 0) return null;
      return ((netIncome || 0) - (franchiseCosts || 0)) / investment;
    },

    /**
     * Calculate franchise unit economics
     * @param {Object} franchiseData - Franchise financial data
     * @returns {Object} Unit economics for franchise location
     */
    franchiseUnitEconomics: (franchiseData) => {
      if (!franchiseData) return {};
      
      const { revenue, costs, royaltyRate, franchiseFee } = franchiseData;
      const royaltyCosts = revenue * (royaltyRate || 0);
      const totalCosts = (costs || 0) + royaltyCosts;
      const netProfit = (revenue || 0) - totalCosts;
      
      return {
        grossRevenue: revenue || 0,
        royaltyCosts: royaltyCosts,
        totalOperatingCosts: totalCosts,
        netProfitBeforeTax: netProfit,
        profitMargin: revenue ? netProfit / revenue : null,
        paybackPeriod: franchiseFee && netProfit > 0 ? franchiseFee / netProfit : null
      };
    }
  },

  // Market analysis and sizing
  marketAnalysis: {
    /**
     * Calculate total addressable market for a location
     * @param {Object} marketData - Market demographic data
     * @param {Object} serviceData - Service pricing and penetration data
     * @returns {Object} Market size analysis
     */
    calculateTAM: (marketData, serviceData) => {
      if (!marketData || !serviceData) return {};
      
      const targetPopulation = marketData.population_female_25_65 || 0;
      const penetrationRate = serviceData.market_penetration_rate || 0.05; // 5% default
      const averageAnnualSpend = serviceData.average_annual_spend || 800;
      
      return {
        targetPopulation: targetPopulation,
        penetratedPopulation: targetPopulation * penetrationRate,
        totalAddressableMarket: targetPopulation * penetrationRate * averageAnnualSpend,
        marketShare: serviceData.estimated_market_share || 0,
        captureableRevenue: targetPopulation * penetrationRate * averageAnnualSpend * (serviceData.estimated_market_share || 0)
      };
    },

    /**
     * Calculate market saturation score
     * @param {number} competitorCount - Number of competitors in market
     * @param {number} targetPopulation - Target demographic population
     * @param {number} benchmarkRatio - Ideal competitors per capita
     * @returns {number} Market saturation score (0-1, where 1 is fully saturated)
     */
    calculateMarketSaturation: (competitorCount, targetPopulation, benchmarkRatio = 0.0002) => {
      if (!targetPopulation || targetPopulation <= 0) return 1;
      
      const competitorsPerCapita = (competitorCount || 0) / targetPopulation;
      return Math.min(competitorsPerCapita / benchmarkRatio, 1.0);
    },

    /**
     * Assess growth potential based on market factors
     * @param {Object} marketData - Market demographic and competitive data
     * @returns {Object} Growth potential assessment
     */
    assessGrowthPotential: (marketData) => {
      if (!marketData) return {};
      
      const saturationScore = marketData.market_saturation_score || 0;
      const incomeIndex = marketData.median_household_income && marketData.median_household_income > 60000 ? 1.2 : 1.0;
      const beautySpendingIndex = marketData.beauty_spending_index || 1.0;
      
      const growthScore = (1 - saturationScore) * incomeIndex * beautySpendingIndex;
      
      return {
        saturationScore: saturationScore,
        incomeMultiplier: incomeIndex,
        beautySpendingMultiplier: beautySpendingIndex,
        compositeGrowthScore: Math.min(growthScore, 2.0),
        growthPotential: growthScore > 1.5 ? 'High' : growthScore > 1.0 ? 'Medium' : 'Low'
      };
    }
  },

  // Valuation helpers
  valuationHelpers: {
    /**
     * Calculate medispa-specific EBITDA multiples based on characteristics
     * @param {Object} medispaData - Company characteristics
     * @returns {Object} Valuation multiple ranges
     */
    calculateValuationMultiples: (medispaData) => {
      if (!medispaData) return {};
      
      let baseMultiple = 5.0; // Base EBITDA multiple for medispas
      
      // Adjust for franchise vs independent
      if (medispaData.medispa_type === 'franchise') {
        baseMultiple += 0.5; // Franchise premium
      }
      
      // Adjust for location quality
      if (medispaData.market_quality === 'premium') {
        baseMultiple += 1.0;
      } else if (medispaData.market_quality === 'high') {
        baseMultiple += 0.5;
      }
      
      // Adjust for growth rate
      const growthRate = medispaData.growth_rate || 0;
      if (growthRate > 0.15) {
        baseMultiple += 1.0;
      } else if (growthRate > 0.10) {
        baseMultiple += 0.5;
      }
      
      // Adjust for scale
      if (medispaData.location_count > 5) {
        baseMultiple += 0.5;
      } else if (medispaData.location_count > 10) {
        baseMultiple += 1.0;
      }
      
      return {
        lowMultiple: Math.max(baseMultiple - 1.0, 3.0),
        midMultiple: baseMultiple,
        highMultiple: baseMultiple + 1.0,
        factors: {
          baseMultiple: 5.0,
          franchisePremium: medispaData.medispa_type === 'franchise' ? 0.5 : 0,
          marketQualityAdjustment: medispaData.market_quality === 'premium' ? 1.0 : 
                                   medispaData.market_quality === 'high' ? 0.5 : 0,
          growthAdjustment: growthRate > 0.15 ? 1.0 : growthRate > 0.10 ? 0.5 : 0,
          scaleAdjustment: medispaData.location_count > 10 ? 1.0 : 
                          medispaData.location_count > 5 ? 0.5 : 0
        }
      };
    }
  }
};

/**
 * Utility functions for medispa financial calculations
 */
export const medispaUtils = {
  /**
   * Format currency values for display
   * @param {number} value - Numeric value
   * @param {string} currency - Currency code (default: USD)
   * @returns {string} Formatted currency string
   */
  formatCurrency: (value, currency = 'USD') => {
    if (value === null || value === undefined) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  },

  /**
   * Format percentage values for display
   * @param {number} value - Decimal value (0.15 = 15%)
   * @param {number} decimals - Number of decimal places
   * @returns {string} Formatted percentage string
   */
  formatPercentage: (value, decimals = 1) => {
    if (value === null || value === undefined) return 'N/A';
    return `${(value * 100).toFixed(decimals)}%`;
  },

  /**
   * Calculate year-over-year growth rate
   * @param {number} currentValue - Current period value
   * @param {number} priorValue - Prior period value
   * @returns {number} Growth rate as decimal
   */
  calculateGrowthRate: (currentValue, priorValue) => {
    if (!priorValue || priorValue <= 0) return null;
    return (currentValue - priorValue) / priorValue;
  },

  /**
   * Validate medispa data completeness
   * @param {Object} data - Medispa data object
   * @returns {Object} Validation results
   */
  validateMedispaData: (data) => {
    const required = ['deal_id', 'medispa_type', 'location_count'];
    const missing = required.filter(field => !data[field]);
    
    return {
      isValid: missing.length === 0,
      missingFields: missing,
      completeness: (required.length - missing.length) / required.length
    };
  }
};

export default medispaFinancialModels;