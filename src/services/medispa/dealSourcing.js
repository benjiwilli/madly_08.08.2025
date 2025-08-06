export class MedispaDealSourcingService {
  constructor() {
    this.apiEndpoint = process.env.REACT_APP_API_URL || 'http://localhost:3001';
  }

  async searchMedispas(criteria = {}) {
    const {
      location,
      revenueRange,
      serviceTypes,
      ownershipStructure,
      equipmentAge,
      customerBase,
      staffCount,
      marketPosition
    } = criteria;

    const searchParams = {
      industry: 'medical_spa',
      location,
      revenue_min: revenueRange?.min,
      revenue_max: revenueRange?.max,
      service_types: serviceTypes,
      ownership: ownershipStructure,
      equipment_age: equipmentAge,
      customer_base_size: customerBase,
      staff_count: staffCount,
      market_position: marketPosition
    };

    const mockDeals = [
      {
        id: 'MS001',
        businessName: 'Elite Aesthetics & Wellness',
        location: 'Austin, TX',
        revenue: 2800000,
        ebitda: 840000,
        serviceTypes: ['Botox/Fillers', 'Laser Treatments', 'Body Contouring', 'Skincare'],
        ownershipStructure: 'Single Owner',
        yearEstablished: 2018,
        staffCount: 12,
        customerBase: 3200,
        equipmentValue: 450000,
        monthlyRecurring: 180000,
        askingPrice: 4200000,
        dealStage: 'Initial Outreach',
        keyMetrics: {
          customerRetention: 78,
          averageTicket: 425,
          monthlyGrowth: 8.5,
          marketShare: 12
        },
        riskFactors: ['Competition', 'Staff Turnover'],
        opportunities: ['Expansion', 'Service Diversification']
      },
      {
        id: 'MS002',
        businessName: 'Radiance Medical Spa Group',
        location: 'Denver, CO',
        revenue: 4200000,
        ebitda: 1050000,
        serviceTypes: ['Injectable', 'Laser Hair Removal', 'CoolSculpting', 'Medical Facials'],
        ownershipStructure: 'Partnership',
        yearEstablished: 2015,
        staffCount: 18,
        customerBase: 4800,
        equipmentValue: 680000,
        monthlyRecurring: 290000,
        askingPrice: 5800000,
        dealStage: 'Due Diligence',
        keyMetrics: {
          customerRetention: 82,
          averageTicket: 380,
          monthlyGrowth: 6.2,
          marketShare: 18
        },
        riskFactors: ['Regulatory Changes', 'High Rent'],
        opportunities: ['Multi-location', 'Membership Programs']
      },
      {
        id: 'MS003',
        businessName: 'Luxe Dermatology & Spa',
        location: 'Scottsdale, AZ',
        revenue: 3600000,
        ebitda: 900000,
        serviceTypes: ['Botox/Fillers', 'Skin Resurfacing', 'Laser Treatments', 'Wellness IV'],
        ownershipStructure: 'Corporate',
        yearEstablished: 2016,
        staffCount: 15,
        customerBase: 4100,
        equipmentValue: 520000,
        monthlyRecurring: 240000,
        askingPrice: 5100000,
        dealStage: 'Preliminary Review',
        keyMetrics: {
          customerRetention: 75,
          averageTicket: 450,
          monthlyGrowth: 7.8,
          marketShare: 15
        },
        riskFactors: ['Doctor Dependency', 'Insurance Changes'],
        opportunities: ['Franchise Model', 'Product Sales']
      }
    ];

    return {
      deals: mockDeals.filter(deal => this.matchesCriteria(deal, searchParams)),
      totalCount: mockDeals.length,
      searchCriteria: searchParams
    };
  }

  matchesCriteria(deal, criteria) {
    if (criteria.location && !deal.location.toLowerCase().includes(criteria.location.toLowerCase())) {
      return false;
    }
    
    if (criteria.revenue_min && deal.revenue < criteria.revenue_min) {
      return false;
    }
    
    if (criteria.revenue_max && deal.revenue > criteria.revenue_max) {
      return false;
    }
    
    if (criteria.service_types && criteria.service_types.length > 0) {
      const hasMatchingService = criteria.service_types.some(service => 
        deal.serviceTypes.some(dealService => 
          dealService.toLowerCase().includes(service.toLowerCase())
        )
      );
      if (!hasMatchingService) return false;
    }
    
    return true;
  }

  async getDealDetails(dealId) {
    const dealDetails = {
      MS001: {
        financialDetails: {
          monthlyRevenue: [
            { month: 'Jan', revenue: 220000, ebitda: 66000 },
            { month: 'Feb', revenue: 235000, ebitda: 70500 },
            { month: 'Mar', revenue: 248000, ebitda: 74400 },
            { month: 'Apr', revenue: 242000, ebitda: 72600 },
            { month: 'May', revenue: 258000, ebitda: 77400 },
            { month: 'Jun', revenue: 265000, ebitda: 79500 }
          ],
          serviceBreakdown: {
            'Botox/Fillers': { revenue: 1120000, margin: 0.65 },
            'Laser Treatments': { revenue: 840000, margin: 0.58 },
            'Body Contouring': { revenue: 560000, margin: 0.52 },
            'Skincare': { revenue: 280000, margin: 0.72 }
          },
          expenses: {
            rent: 18000,
            salaries: 85000,
            supplies: 35000,
            marketing: 12000,
            equipment: 8000,
            insurance: 5500,
            other: 15000
          }
        },
        operationalMetrics: {
          appointmentsPerMonth: 650,
          averageWaitTime: 12,
          treatmentRooms: 6,
          utilizationRate: 0.78,
          customerSatisfaction: 4.6,
          staffProductivity: 0.82
        },
        marketAnalysis: {
          localCompetitors: 8,
          marketGrowthRate: 0.15,
          seasonalityFactor: 0.12,
          demographicFit: 0.85,
          pricingPosition: 'premium'
        }
      }
    };

    return dealDetails[dealId] || null;
  }

  async generateDealScore(dealId) {
    const deal = await this.getDealDetails(dealId);
    if (!deal) return null;

    const financialScore = this.calculateFinancialScore(deal.financialDetails);
    const operationalScore = this.calculateOperationalScore(deal.operationalMetrics);
    const marketScore = this.calculateMarketScore(deal.marketAnalysis);
    
    const weightedScore = (financialScore * 0.4) + (operationalScore * 0.35) + (marketScore * 0.25);
    
    return {
      overallScore: Math.round(weightedScore),
      breakdown: {
        financial: financialScore,
        operational: operationalScore,
        market: marketScore
      },
      recommendation: this.getRecommendation(weightedScore),
      keyInsights: this.generateKeyInsights(deal)
    };
  }

  calculateFinancialScore(financials) {
    const revenueGrowth = this.calculateGrowthRate(financials.monthlyRevenue);
    const marginHealth = this.calculateAverageMargin(financials.serviceBreakdown);
    const expenseRatio = this.calculateExpenseRatio(financials.expenses, financials.monthlyRevenue);
    
    return Math.min(100, Math.max(0, 
      (revenueGrowth * 30) + (marginHealth * 40) + ((1 - expenseRatio) * 30)
    ));
  }

  calculateOperationalScore(operations) {
    const efficiency = (operations.utilizationRate * 40) + 
                     ((operations.customerSatisfaction / 5) * 30) + 
                     (operations.staffProductivity * 30);
    
    return Math.min(100, Math.max(0, efficiency * 100));
  }

  calculateMarketScore(market) {
    const competitivePosition = (1 / market.localCompetitors) * 50;
    const growthPotential = market.marketGrowthRate * 100;
    const demographicAlignment = market.demographicFit * 50;
    
    return Math.min(100, Math.max(0, competitivePosition + growthPotential + demographicAlignment));
  }

  calculateGrowthRate(monthlyData) {
    if (monthlyData.length < 2) return 0;
    const first = monthlyData[0].revenue;
    const last = monthlyData[monthlyData.length - 1].revenue;
    return (last - first) / first;
  }

  calculateAverageMargin(serviceBreakdown) {
    const services = Object.values(serviceBreakdown);
    const totalRevenue = services.reduce((sum, service) => sum + service.revenue, 0);
    const weightedMargin = services.reduce((sum, service) => 
      sum + (service.margin * service.revenue), 0) / totalRevenue;
    return weightedMargin;
  }

  calculateExpenseRatio(expenses, monthlyRevenue) {
    const monthlyExpenses = Object.values(expenses).reduce((sum, expense) => sum + expense, 0);
    const avgMonthlyRevenue = monthlyRevenue.reduce((sum, month) => sum + month.revenue, 0) / monthlyRevenue.length;
    return monthlyExpenses / avgMonthlyRevenue;
  }

  getRecommendation(score) {
    if (score >= 80) return 'Strong Buy - Excellent opportunity';
    if (score >= 65) return 'Buy - Good investment potential';
    if (score >= 50) return 'Hold - Requires further analysis';
    return 'Pass - High risk factors identified';
  }

  generateKeyInsights(deal) {
    return [
      'Strong customer retention indicates loyal client base',
      'Premium service mix drives higher margins',
      'Growing market with expansion opportunities',
      'Equipment portfolio supports service diversification'
    ];
  }

  async trackDealProgress(dealId, stage, notes) {
    const progressUpdate = {
      dealId,
      stage,
      notes,
      timestamp: new Date().toISOString(),
      updatedBy: 'system'
    };

    console.log('Deal progress updated:', progressUpdate);
    return progressUpdate;
  }

  async generateOutreachTemplate(dealId, type = 'initial') {
    const templates = {
      initial: {
        subject: 'Confidential Investment Opportunity - Medical Spa Acquisition',
        body: `Dear Business Owner,

We are a private equity firm specializing in the medical spa and aesthetic medicine sector. We have identified your business as a potential strategic acquisition opportunity.

We offer:
• Competitive valuations based on industry multiples
• Fast, confidential transaction process
• Continued operational support post-acquisition
• Flexible deal structures to meet your needs

Would you be open to a confidential discussion about your future plans?

Best regards,
[Your Name]
Investment Team`
      },
      followup: {
        subject: 'Following Up - Medical Spa Investment Opportunity',
        body: `Hello,

I wanted to follow up on my previous message regarding a potential investment opportunity for your medical spa.

We understand that considering a sale is a significant decision. We're here to answer any questions and provide a no-obligation valuation assessment.

Our recent transactions in the medical spa space have included:
• Multiple expansion opportunities
• Technology upgrades and modernization
• Enhanced operational efficiency programs

Would next week work for a brief 15-minute call?

Best regards,
[Your Name]`
      }
    };

    return templates[type] || templates.initial;
  }
}