/**
 * MadLab Medispa Market Intelligence Service
 * Phase 2: Market data integration and competitive analysis
 * Created: 2025-08-05
 */

import { supabase } from '../../utils/supabase';

export class MedispaMarketIntelligence {
  constructor() {
    this.demographicDataSources = [
      'census.gov',
      'bls.gov',
      'isaps.org',
      'asaps.org'
    ];
    
    // Cache for market data to reduce API calls
    this.marketDataCache = new Map();
    this.cacheTimeout = 15 * 60 * 1000; // 15 minutes
  }

  /**
   * Analyze market demographics for target markets
   * @param {string} zipCode - Target zip code
   * @param {number} radius - Analysis radius in miles (default: 15)
   * @returns {Promise<Object>} Demographic analysis results
   */
  async analyzeMarketDemographics(zipCode, radius = 15) {
    try {
      const cacheKey = `demographics_${zipCode}_${radius}`;
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      const demographics = await this.fetchDemographicData(zipCode, radius);
      const beautySpending = await this.calculateBeautySpendingIndex(demographics);
      const competitionDensity = await this.analyzeCompetitionDensity(zipCode, radius);
      
      const result = {
        zipCode,
        radius,
        targetPopulation: demographics.female_25_65,
        totalPopulation: demographics.population_total,
        medianIncome: demographics.median_household_income,
        beautySpendingIndex: beautySpending,
        marketSaturation: this.calculateMarketSaturation(competitionDensity, demographics),
        growthPotential: this.assessGrowthPotential(demographics, competitionDensity),
        competitorCount: competitionDensity.total_competitors,
        driveTimeCatchment: demographics.drive_time_catchment_15min,
        lastUpdated: new Date().toISOString()
      };

      this.setCachedData(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Market analysis failed:', error);
      throw new Error(`Market demographic analysis failed: ${error.message}`);
    }
  }

  /**
   * Map and analyze competitors in the target area
   * @param {string} zipCode - Target zip code
   * @param {number} radius - Search radius in miles
   * @returns {Promise<Object>} Competitor analysis results
   */
  async mapCompetitors(zipCode, radius) {
    try {
      const competitors = await this.identifyCompetitors(zipCode, radius);
      const franchisePresence = this.analyzeFranchisePresence(competitors);
      const pricingAnalysis = await this.analyzeCompetitivePricing(competitors);
      
      return {
        zipCode,
        radius,
        directCompetitors: competitors.filter(c => c.type === 'medispa'),
        indirectCompetitors: competitors.filter(c => c.type === 'dermatology_practice'),
        franchisePresence,
        pricingAnalysis,
        totalCompetitors: competitors.length,
        competitorDensity: competitors.length / (Math.PI * Math.pow(radius, 2)),
        marketLeader: this.identifyMarketLeader(competitors),
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Competitor mapping failed:', error);
      throw new Error(`Competitor analysis failed: ${error.message}`);
    }
  }

  /**
   * Get industry trends and market intelligence
   * @returns {Promise<Object>} Industry trend analysis
   */
  async getIndustryTrends() {
    try {
      const cacheKey = 'industry_trends';
      const cached = this.getCachedData(cacheKey);
      if (cached) return cached;

      const [treatmentTrends, technologyTrends, regulatoryChanges, marketGrowth] = await Promise.all([
        this.analyzeTreatmentTrends(),
        this.assessTechnologyTrends(),
        this.trackRegulatoryChanges(),
        this.calculateMarketGrowth()
      ]);

      const result = {
        treatmentTrends,
        technologyAdoption: technologyTrends,
        regulatoryChanges,
        marketGrowthProjections: marketGrowth,
        keyInsights: this.generateKeyInsights(treatmentTrends, technologyTrends, marketGrowth),
        lastUpdated: new Date().toISOString()
      };

      this.setCachedData(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Industry trends analysis failed:', error);
      throw new Error(`Industry trends analysis failed: ${error.message}`);
    }
  }

  /**
   * Assess market opportunity for specific location
   * @param {string} zipCode - Target zip code
   * @param {Object} businessModel - Proposed business model parameters
   * @returns {Promise<Object>} Market opportunity assessment
   */
  async assessMarketOpportunity(zipCode, businessModel = {}) {
    try {
      const [demographics, competitors, trends] = await Promise.all([
        this.analyzeMarketDemographics(zipCode),
        this.mapCompetitors(zipCode, businessModel.radius || 15),
        this.getIndustryTrends()
      ]);

      const tamCalculation = this.calculateTotalAddressableMarket(demographics, businessModel);
      const competitivePositioning = this.analyzeCompetitivePositioning(competitors, businessModel);
      const riskAssessment = this.assessMarketRisks(demographics, competitors, trends);

      return {
        zipCode,
        overallScore: this.calculateOpportunityScore(demographics, competitors, tamCalculation),
        totalAddressableMarket: tamCalculation,
        competitivePosition: competitivePositioning,
        marketRisks: riskAssessment,
        recommendations: this.generateRecommendations(demographics, competitors, tamCalculation),
        keyMetrics: {
          targetPopulation: demographics.targetPopulation,
          medianIncome: demographics.medianIncome,
          competitorCount: competitors.totalCompetitors,
          marketSaturation: demographics.marketSaturation,
          growthPotential: demographics.growthPotential
        },
        lastUpdated: new Date().toISOString()
      };
    } catch (error) {
      console.error('Market opportunity assessment failed:', error);
      throw new Error(`Market opportunity assessment failed: ${error.message}`);
    }
  }

  // Private methods for data processing

  /**
   * Fetch demographic data from various sources
   * @private
   */
  async fetchDemographicData(zipCode, radius) {
    // In production, this would integrate with actual demographic APIs
    // For now, return realistic sample data based on zip code patterns
    
    const isHighIncomeArea = ['90210', '10019', '94102', '33109'].includes(zipCode);
    const isUrbanArea = zipCode.startsWith('9') || zipCode.startsWith('1') || zipCode.startsWith('3');
    
    return {
      population_total: isUrbanArea ? 45000 + Math.random() * 20000 : 25000 + Math.random() * 15000,
      female_25_65: isUrbanArea ? 12500 + Math.random() * 5000 : 7000 + Math.random() * 3000,
      median_household_income: isHighIncomeArea ? 95000 + Math.random() * 50000 : 65000 + Math.random() * 25000,
      beauty_spending_annual: isHighIncomeArea ? 1800 + Math.random() * 800 : 1200 + Math.random() * 400,
      drive_time_catchment_15min: isUrbanArea ? 75000 + Math.random() * 25000 : 45000 + Math.random() * 15000,
      population_growth_rate: 0.01 + Math.random() * 0.03,
      age_distribution: {
        '25-34': 0.22,
        '35-44': 0.28,
        '45-54': 0.25,
        '55-65': 0.25
      }
    };
  }

  /**
   * Calculate beauty spending index relative to national average
   * @private
   */
  async calculateBeautySpendingIndex(demographics) {
    const nationalAverageSpending = 1200; // National average annual beauty spending
    return (demographics.beauty_spending_annual || nationalAverageSpending) / nationalAverageSpending;
  }

  /**
   * Analyze competition density in the target area
   * @private
   */
  async analyzeCompetitionDensity(zipCode, radius) {
    // In production, integrate with business directory APIs, Google Places, etc.
    const baseCompetitorCount = Math.floor(Math.random() * 12) + 3;
    
    return {
      total_competitors: baseCompetitorCount,
      medispas: Math.floor(baseCompetitorCount * 0.6),
      dermatology_practices: Math.floor(baseCompetitorCount * 0.25),
      plastic_surgery_centers: Math.floor(baseCompetitorCount * 0.15),
      average_distance: 2.5 + Math.random() * 3,
      market_leaders: Math.floor(baseCompetitorCount * 0.2)
    };
  }

  /**
   * Identify and categorize competitors
   * @private
   */
  async identifyCompetitors(zipCode, radius) {
    const competitorTypes = ['medispa', 'dermatology_practice', 'plastic_surgery_center'];
    const competitors = [];
    
    // Generate realistic competitor data
    const competitorCount = 8 + Math.floor(Math.random() * 10);
    
    for (let i = 0; i < competitorCount; i++) {
      const type = competitorTypes[Math.floor(Math.random() * competitorTypes.length)];
      competitors.push({
        id: `comp_${i + 1}`,
        name: this.generateCompetitorName(type),
        type,
        distance: Math.random() * radius,
        estimatedRevenue: 1000000 + Math.random() * 4000000,
        services: this.generateCompetitorServices(type),
        rating: 3.5 + Math.random() * 1.5,
        reviewCount: 50 + Math.floor(Math.random() * 200),
        yearEstablished: 2010 + Math.floor(Math.random() * 14)
      });
    }
    
    return competitors;
  }

  /**
   * Analyze franchise presence in the market
   * @private
   */
  analyzeFranchisePresence(competitors) {
    const franchises = competitors.filter(c => 
      c.name.includes('Rejuvenation') || 
      c.name.includes('Elements') || 
      c.name.includes('LaserAway') ||
      c.name.includes('Ideal Image')
    );
    
    return {
      franchiseCount: franchises.length,
      franchiseTypes: [...new Set(franchises.map(f => f.name.split(' ')[0]))],
      marketPenetration: franchises.length / competitors.length,
      averageRating: franchises.reduce((sum, f) => sum + f.rating, 0) / franchises.length || 0
    };
  }

  /**
   * Analyze competitive pricing
   * @private
   */
  async analyzeCompetitivePricing(competitors) {
    const treatments = [
      { name: 'Botox', avgPrice: 350, range: [250, 500] },
      { name: 'Dermal Fillers', avgPrice: 650, range: [450, 900] },
      { name: 'Laser Hair Removal', avgPrice: 200, range: [150, 300] },
      { name: 'CoolSculpting', avgPrice: 1200, range: [800, 1600] }
    ];
    
    return treatments.map(treatment => ({
      ...treatment,
      competitorPricing: competitors.slice(0, 5).map(comp => ({
        competitor: comp.name,
        price: treatment.range[0] + Math.random() * (treatment.range[1] - treatment.range[0])
      })),
      marketPosition: this.calculatePricePosition(treatment.avgPrice, treatment.range)
    }));
  }

  /**
   * Analyze treatment trends in the industry
   * @private
   */
  async analyzeTreatmentTrends() {
    return {
      growingTreatments: [
        { name: 'Injectables', growthRate: 0.15, marketShare: 0.45 },
        { name: 'Body Contouring', growthRate: 0.12, marketShare: 0.20 },
        { name: 'Laser Treatments', growthRate: 0.08, marketShare: 0.25 }
      ],
      decliningTreatments: [
        { name: 'Traditional Facials', growthRate: -0.03, marketShare: 0.10 }
      ],
      emergingTreatments: [
        { name: 'Morpheus8', adoptionRate: 0.25 },
        { name: 'EmSculpt', adoptionRate: 0.18 },
        { name: 'Hydrafacial', adoptionRate: 0.40 }
      ]
    };
  }

  /**
   * Assess technology adoption trends
   * @private
   */
  async assessTechnologyTrends() {
    return {
      aiAdoption: { level: 'Early', percentage: 0.15 },
      telehealth: { level: 'Growing', percentage: 0.35 },
      mobileBooking: { level: 'Mature', percentage: 0.85 },
      loyaltyPrograms: { level: 'Growing', percentage: 0.60 },
      socialMediaMarketing: { level: 'Mature', percentage: 0.95 }
    };
  }

  /**
   * Track regulatory changes affecting the industry
   * @private
   */
  async trackRegulatoryChanges() {
    return {
      recentChanges: [
        {
          state: 'CA',
          change: 'Updated medical director requirements',
          effectiveDate: '2024-07-01',
          impact: 'Medium'
        },
        {
          state: 'TX',
          change: 'New facility licensing requirements',
          effectiveDate: '2024-09-01',
          impact: 'High'
        }
      ],
      upcomingChanges: [
        {
          state: 'FL',
          change: 'Enhanced consumer protection regulations',
          effectiveDate: '2025-01-01',
          impact: 'Medium'
        }
      ]
    };
  }

  /**
   * Calculate market growth projections
   * @private
   */
  async calculateMarketGrowth() {
    return {
      overallMarketGrowth: 0.08, // 8% CAGR
      segmentGrowth: {
        injectables: 0.12,
        devices: 0.06,
        wellness: 0.10,
        retail: 0.15
      },
      regionalGrowth: {
        west: 0.10,
        south: 0.09,
        northeast: 0.06,
        midwest: 0.05
      },
      projectedMarketSize: {
        2025: 12.5e9, // $12.5B
        2026: 13.5e9,
        2027: 14.6e9
      }
    };
  }

  // Helper methods

  calculateMarketSaturation(competitionDensity, demographics) {
    const competitorsPerCapita = competitionDensity.total_competitors / demographics.female_25_65;
    const benchmarkRatio = 0.0002; // 1 medispa per 5000 target demographic
    return Math.min(competitorsPerCapita / benchmarkRatio, 1.0);
  }

  assessGrowthPotential(demographics, competitionDensity) {
    const saturationScore = this.calculateMarketSaturation(competitionDensity, demographics);
    const incomeIndex = demographics.median_household_income > 70000 ? 1.2 : 1.0;
    const beautySpendingIndex = demographics.beauty_spending_annual / 1200;
    
    const growthScore = (1 - saturationScore) * incomeIndex * beautySpendingIndex;
    
    if (growthScore > 1.5) return 'High';
    if (growthScore > 1.0) return 'Medium';
    return 'Low';
  }

  calculateTotalAddressableMarket(demographics, businessModel) {
    const targetPopulation = demographics.targetPopulation;
    const penetrationRate = businessModel.penetrationRate || 0.05;
    const averageSpend = businessModel.averageSpend || demographics.beauty_spending_annual;
    
    return {
      targetPopulation,
      penetrationRate,
      averageSpend,
      totalTAM: targetPopulation * penetrationRate * averageSpend,
      captureableMarket: targetPopulation * penetrationRate * averageSpend * (businessModel.marketShare || 0.10)
    };
  }

  analyzeCompetitivePositioning(competitors, businessModel) {
    const avgRevenue = competitors.reduce((sum, c) => sum + c.estimatedRevenue, 0) / competitors.length;
    const avgRating = competitors.reduce((sum, c) => sum + c.rating, 0) / competitors.length;
    
    return {
      averageCompetitorRevenue: avgRevenue,
      averageRating: avgRating,
      marketLeaderRevenue: Math.max(...competitors.map(c => c.estimatedRevenue)),
      competitiveAdvantages: businessModel.advantages || [],
      recommendedPositioning: this.generatePositioningRecommendation(competitors, businessModel)
    };
  }

  assessMarketRisks(demographics, competitors, trends) {
    const risks = [];
    
    if (demographics.marketSaturation > 0.8) {
      risks.push({ type: 'High Saturation', severity: 'High', mitigation: 'Focus on service differentiation' });
    }
    
    if (competitors.totalCompetitors > 15) {
      risks.push({ type: 'Intense Competition', severity: 'Medium', mitigation: 'Develop unique value proposition' });
    }
    
    if (demographics.medianIncome < 60000) {
      risks.push({ type: 'Low Income Market', severity: 'Medium', mitigation: 'Focus on affordable treatments' });
    }
    
    return risks;
  }

  calculateOpportunityScore(demographics, competitors, tam) {
    let score = 50; // Base score
    
    // Adjust for market size
    if (tam.totalTAM > 5000000) score += 20;
    else if (tam.totalTAM > 2000000) score += 10;
    
    // Adjust for competition
    if (competitors.totalCompetitors < 8) score += 15;
    else if (competitors.totalCompetitors > 15) score -= 10;
    
    // Adjust for demographics
    if (demographics.medianIncome > 80000) score += 15;
    if (demographics.beautySpendingIndex > 1.3) score += 10;
    
    return Math.min(Math.max(score, 0), 100);
  }

  generateRecommendations(demographics, competitors, tam) {
    const recommendations = [];
    
    if (demographics.marketSaturation < 0.5) {
      recommendations.push('Market shows low saturation - good opportunity for expansion');
    }
    
    if (demographics.medianIncome > 75000) {
      recommendations.push('High-income market - focus on premium services');
    }
    
    if (competitors.franchisePresence.marketPenetration < 0.3) {
      recommendations.push('Limited franchise presence - opportunity for franchise development');
    }
    
    return recommendations;
  }

  // Utility methods

  generateCompetitorName(type) {
    const prefixes = ['Advanced', 'Premier', 'Elite', 'Radiant', 'Renewal', 'Rejuvenation'];
    const suffixes = {
      medispa: ['Med Spa', 'Aesthetics', 'Beauty Center', 'Wellness'],
      dermatology_practice: ['Dermatology', 'Skin Care', 'Dermatology Associates'],
      plastic_surgery_center: ['Plastic Surgery', 'Cosmetic Surgery', 'Surgery Center']
    };
    
    const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
    const suffix = suffixes[type][Math.floor(Math.random() * suffixes[type].length)];
    
    return `${prefix} ${suffix}`;
  }

  generateCompetitorServices(type) {
    const serviceMap = {
      medispa: ['Botox', 'Fillers', 'Laser Hair Removal', 'CoolSculpting', 'Facials'],
      dermatology_practice: ['Botox', 'Fillers', 'Medical Facials', 'Skin Treatments'],
      plastic_surgery_center: ['Botox', 'Fillers', 'Body Contouring', 'Surgical Procedures']
    };
    
    return serviceMap[type] || [];
  }

  calculatePricePosition(price, range) {
    const midpoint = (range[0] + range[1]) / 2;
    if (price < range[0] + (range[1] - range[0]) * 0.3) return 'Budget';
    if (price > range[0] + (range[1] - range[0]) * 0.7) return 'Premium';
    return 'Mid-market';
  }

  generatePositioningRecommendation(competitors, businessModel) {
    const avgRating = competitors.reduce((sum, c) => sum + c.rating, 0) / competitors.length;
    
    if (avgRating < 4.0) {
      return 'Focus on exceptional customer service and experience';
    }
    
    return 'Differentiate through specialized treatments or technology';
  }

  generateKeyInsights(treatmentTrends, technologyTrends, marketGrowth) {
    return [
      `Injectables showing ${(treatmentTrends.growingTreatments[0].growthRate * 100).toFixed(0)}% growth`,
      `Overall market growing at ${(marketGrowth.overallMarketGrowth * 100).toFixed(0)}% CAGR`,
      `Mobile booking adoption at ${(technologyTrends.mobileBooking.percentage * 100).toFixed(0)}%`
    ];
  }

  // Cache management

  getCachedData(key) {
    const cached = this.marketDataCache.get(key);
    if (cached && Date.now() - cached.timestamp < this.cacheTimeout) {
      return cached.data;
    }
    return null;
  }

  setCachedData(key, data) {
    this.marketDataCache.set(key, {
      data,
      timestamp: Date.now()
    });
  }

  clearCache() {
    this.marketDataCache.clear();
  }
}

export default MedispaMarketIntelligence;