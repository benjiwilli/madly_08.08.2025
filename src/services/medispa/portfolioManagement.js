export class MedispaPortfolioManagementService {
  constructor() {
    this.apiEndpoint = process.env.REACT_APP_API_URL || 'http://localhost:3001';
    this.portfolioData = this.getMockPortfolioData();
  }

  getMockPortfolioData() {
    return {
      portfolioOverview: {
        totalInvestments: 8,
        totalAUM: 42500000,
        averageHoldingPeriod: 3.2,
        totalEBITDA: 8950000,
        averageMultiple: 4.8,
        geographicDistribution: {
          'Southwest': 3,
          'Southeast': 2,
          'West Coast': 2,
          'Northeast': 1
        },
        performanceMetrics: {
          irrCumulative: 24.5,
          moimCumulative: 2.8,
          totalValueCreated: 12750000,
          unrealizedGains: 8200000
        }
      },
      portfolioCompanies: [
        {
          id: 'PC001',
          companyName: 'Elite Aesthetics Network',
          acquisitionDate: '2022-03-15',
          locations: 4,
          totalInvestment: 6200000,
          currentValuation: 9800000,
          unrealizedGain: 3600000,
          revenueAtEntry: 3800000,
          currentRevenue: 5200000,
          ebitdaAtEntry: 950000,
          currentEbitda: 1400000,
          keyMetrics: {
            sameStoreGrowth: 18.5,
            customerRetention: 84,
            averageTicket: 485,
            utilizationRate: 0.82,
            staffTurnover: 0.15,
            marketShare: 22
          },
          valueCreationInitiatives: [
            {
              initiative: 'Technology Upgrade',
              status: 'Completed',
              impact: 850000,
              description: 'Implemented new CRM and booking system'
            },
            {
              initiative: 'Service Expansion',
              status: 'In Progress',
              impact: 1200000,
              description: 'Adding wellness and IV therapy services'
            },
            {
              initiative: 'Operational Excellence',
              status: 'Planned',
              impact: 600000,
              description: 'Standardize processes across locations'
            }
          ],
          riskFactors: [
            { risk: 'Key Person Dependency', severity: 'Medium', mitigation: 'Succession planning in place' },
            { risk: 'Regulatory Changes', severity: 'Low', mitigation: 'Active compliance monitoring' }
          ],
          exitStrategy: {
            targetExitDate: '2025-Q2',
            expectedMultiple: 5.2,
            potentialBuyers: ['Strategic Acquirer', 'PE Roll-up'],
            exitValue: 12500000
          }
        },
        {
          id: 'PC002',
          companyName: 'Radiance Wellness Group',
          acquisitionDate: '2021-08-10',
          locations: 6,
          totalInvestment: 8500000,
          currentValuation: 13200000,
          unrealizedGain: 4700000,
          revenueAtEntry: 5100000,
          currentRevenue: 7800000,
          ebitdaAtEntry: 1275000,
          currentEbitda: 2100000,
          keyMetrics: {
            sameStoreGrowth: 22.3,
            customerRetention: 87,
            averageTicket: 520,
            utilizationRate: 0.89,
            staffTurnover: 0.12,
            marketShare: 18
          },
          valueCreationInitiatives: [
            {
              initiative: 'Multi-Location Expansion',
              status: 'Completed',
              impact: 2400000,
              description: 'Opened 3 new locations in target markets'
            },
            {
              initiative: 'Premium Service Launch',
              status: 'Completed',
              impact: 1800000,
              description: 'Launched high-margin aesthetic procedures'
            },
            {
              initiative: 'Membership Program',
              status: 'In Progress',
              impact: 900000,
              description: 'Recurring revenue membership model'
            }
          ],
          riskFactors: [
            { risk: 'Market Saturation', severity: 'Medium', mitigation: 'Geographic diversification' },
            { risk: 'Competition', severity: 'Medium', mitigation: 'Differentiated service offerings' }
          ],
          exitStrategy: {
            targetExitDate: '2024-Q4',
            expectedMultiple: 5.8,
            potentialBuyers: ['Strategic Acquirer', 'Public Company'],
            exitValue: 16800000
          }
        },
        {
          id: 'PC003',
          companyName: 'Luxe Medical Spa Collective',
          acquisitionDate: '2023-01-20',
          locations: 3,
          totalInvestment: 4800000,
          currentValuation: 6100000,
          unrealizedGain: 1300000,
          revenueAtEntry: 2900000,
          currentRevenue: 3650000,
          ebitdaAtEntry: 725000,
          currentEbitda: 1095000,
          keyMetrics: {
            sameStoreGrowth: 15.2,
            customerRetention: 79,
            averageTicket: 445,
            utilizationRate: 0.76,
            staffTurnover: 0.18,
            marketShare: 14
          },
          valueCreationInitiatives: [
            {
              initiative: 'Digital Marketing',
              status: 'In Progress',
              impact: 450000,
              description: 'Enhanced digital presence and lead generation'
            },
            {
              initiative: 'Staff Training Program',
              status: 'Planned',
              impact: 300000,
              description: 'Comprehensive training to improve service quality'
            }
          ],
          riskFactors: [
            { risk: 'Staff Turnover', severity: 'High', mitigation: 'Improved compensation and training' },
            { risk: 'Location Concentration', severity: 'Medium', mitigation: 'Expansion planning underway' }
          ],
          exitStrategy: {
            targetExitDate: '2026-Q1',
            expectedMultiple: 4.5,
            potentialBuyers: ['Strategic Acquirer'],
            exitValue: 8500000
          }
        }
      ],
      performanceTrends: {
        quarterlyMetrics: [
          { quarter: 'Q1 2023', revenue: 14200000, ebitda: 3825000, irr: 22.1 },
          { quarter: 'Q2 2023', revenue: 15100000, ebitda: 4150000, irr: 23.8 },
          { quarter: 'Q3 2023', revenue: 15800000, ebitda: 4380000, irr: 24.2 },
          { quarter: 'Q4 2023', revenue: 16500000, ebitda: 4595000, irr: 24.5 }
        ],
        benchmarkComparison: {
          industryIRR: 18.2,
          industryMOIM: 2.3,
          industryHoldingPeriod: 4.1,
          industryMultiple: 4.2
        }
      }
    };
  }

  async getPortfolioOverview() {
    return this.portfolioData.portfolioOverview;
  }

  async getPortfolioCompanies() {
    return this.portfolioData.portfolioCompanies;
  }

  async getCompanyDetails(companyId) {
    return this.portfolioData.portfolioCompanies.find(company => company.id === companyId);
  }

  async getPerformanceMetrics() {
    return this.portfolioData.performanceTrends;
  }

  async updateValueCreationInitiative(companyId, initiativeId, updates) {
    const company = this.portfolioData.portfolioCompanies.find(c => c.id === companyId);
    if (!company) return null;

    const initiative = company.valueCreationInitiatives.find(i => i.initiative === initiativeId);
    if (!initiative) return null;

    Object.assign(initiative, updates);
    return initiative;
  }

  async addValueCreationInitiative(companyId, initiative) {
    const company = this.portfolioData.portfolioCompanies.find(c => c.id === companyId);
    if (!company) return null;

    company.valueCreationInitiatives.push({
      ...initiative,
      id: `VCI_${Date.now()}`,
      createdAt: new Date().toISOString()
    });

    return company.valueCreationInitiatives;
  }

  async generatePortfolioReport(reportType = 'quarterly') {
    const overview = await this.getPortfolioOverview();
    const companies = await this.getPortfolioCompanies();
    const performance = await this.getPerformanceMetrics();

    return {
      reportType,
      generatedAt: new Date().toISOString(),
      executiveSummary: {
        totalPortfolioValue: overview.totalAUM,
        quarterlyGrowth: this.calculateQuarterlyGrowth(performance.quarterlyMetrics),
        topPerformers: this.identifyTopPerformers(companies),
        keyInitiatives: this.summarizeKeyInitiatives(companies),
        riskAssessment: this.assessPortfolioRisks(companies)
      },
      detailedMetrics: {
        revenueGrowth: this.calculateRevenueGrowth(companies),
        ebitdaGrowth: this.calculateEbitdaGrowth(companies),
        valueCreationProgress: this.assessValueCreationProgress(companies),
        exitReadiness: this.assessExitReadiness(companies)
      },
      recommendations: this.generateRecommendations(companies, performance)
    };
  }

  calculateQuarterlyGrowth(quarterlyMetrics) {
    if (quarterlyMetrics.length < 2) return 0;
    const current = quarterlyMetrics[quarterlyMetrics.length - 1];
    const previous = quarterlyMetrics[quarterlyMetrics.length - 2];
    return ((current.revenue - previous.revenue) / previous.revenue) * 100;
  }

  identifyTopPerformers(companies) {
    return companies
      .sort((a, b) => b.keyMetrics.sameStoreGrowth - a.keyMetrics.sameStoreGrowth)
      .slice(0, 3)
      .map(company => ({
        name: company.companyName,
        growth: company.keyMetrics.sameStoreGrowth,
        unrealizedGain: company.unrealizedGain
      }));
  }

  summarizeKeyInitiatives(companies) {
    const allInitiatives = companies.flatMap(company => 
      company.valueCreationInitiatives.map(initiative => ({
        company: company.companyName,
        ...initiative
      }))
    );

    return {
      total: allInitiatives.length,
      completed: allInitiatives.filter(i => i.status === 'Completed').length,
      inProgress: allInitiatives.filter(i => i.status === 'In Progress').length,
      totalImpact: allInitiatives.reduce((sum, i) => sum + i.impact, 0)
    };
  }

  assessPortfolioRisks(companies) {
    const allRisks = companies.flatMap(company => company.riskFactors);
    const riskCounts = {
      High: allRisks.filter(r => r.severity === 'High').length,
      Medium: allRisks.filter(r => r.severity === 'Medium').length,
      Low: allRisks.filter(r => r.severity === 'Low').length
    };

    return {
      totalRisks: allRisks.length,
      riskDistribution: riskCounts,
      topRisks: this.getTopRisks(allRisks)
    };
  }

  getTopRisks(risks) {
    const riskCounts = {};
    risks.forEach(risk => {
      riskCounts[risk.risk] = (riskCounts[risk.risk] || 0) + 1;
    });

    return Object.entries(riskCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([risk, count]) => ({ risk, frequency: count }));
  }

  calculateRevenueGrowth(companies) {
    const totalCurrentRevenue = companies.reduce((sum, c) => sum + c.currentRevenue, 0);
    const totalEntryRevenue = companies.reduce((sum, c) => sum + c.revenueAtEntry, 0);
    return ((totalCurrentRevenue - totalEntryRevenue) / totalEntryRevenue) * 100;
  }

  calculateEbitdaGrowth(companies) {
    const totalCurrentEbitda = companies.reduce((sum, c) => sum + c.currentEbitda, 0);
    const totalEntryEbitda = companies.reduce((sum, c) => sum + c.ebitdaAtEntry, 0);
    return ((totalCurrentEbitda - totalEntryEbitda) / totalEntryEbitda) * 100;
  }

  assessValueCreationProgress(companies) {
    const initiatives = companies.flatMap(c => c.valueCreationInitiatives);
    const completedImpact = initiatives
      .filter(i => i.status === 'Completed')
      .reduce((sum, i) => sum + i.impact, 0);
    const totalPotentialImpact = initiatives.reduce((sum, i) => sum + i.impact, 0);
    
    return {
      completionRate: (initiatives.filter(i => i.status === 'Completed').length / initiatives.length) * 100,
      impactRealized: (completedImpact / totalPotentialImpact) * 100,
      totalImpact: totalPotentialImpact
    };
  }

  assessExitReadiness(companies) {
    const currentYear = new Date().getFullYear();
    return companies.map(company => {
      const exitYear = new Date(company.exitStrategy.targetExitDate).getFullYear();
      const yearsToExit = exitYear - currentYear;
      
      return {
        companyName: company.companyName,
        yearsToExit,
        readinessScore: this.calculateExitReadiness(company),
        expectedValue: company.exitStrategy.exitValue
      };
    }).sort((a, b) => a.yearsToExit - b.yearsToExit);
  }

  calculateExitReadiness(company) {
    let score = 0;
    
    // Growth metrics
    if (company.keyMetrics.sameStoreGrowth > 15) score += 25;
    else if (company.keyMetrics.sameStoreGrowth > 10) score += 15;
    
    // Operational metrics
    if (company.keyMetrics.customerRetention > 80) score += 20;
    if (company.keyMetrics.utilizationRate > 0.8) score += 15;
    
    // Value creation progress
    const completedInitiatives = company.valueCreationInitiatives.filter(i => i.status === 'Completed').length;
    const totalInitiatives = company.valueCreationInitiatives.length;
    score += (completedInitiatives / totalInitiatives) * 25;
    
    // Risk assessment
    const highRisks = company.riskFactors.filter(r => r.severity === 'High').length;
    if (highRisks === 0) score += 15;
    else if (highRisks === 1) score += 10;
    
    return Math.min(100, score);
  }

  generateRecommendations(companies, performance) {
    const recommendations = [];
    
    // Performance-based recommendations
    const underperformers = companies.filter(c => c.keyMetrics.sameStoreGrowth < 10);
    if (underperformers.length > 0) {
      recommendations.push({
        type: 'Performance',
        priority: 'High',
        recommendation: `Focus on improving performance at ${underperformers.map(c => c.companyName).join(', ')}`,
        expectedImpact: 'Medium'
      });
    }
    
    // Exit planning recommendations
    const nearExitCompanies = companies.filter(company => {
      const exitYear = new Date(company.exitStrategy.targetExitDate).getFullYear();
      return exitYear - new Date().getFullYear() <= 1;
    });
    
    if (nearExitCompanies.length > 0) {
      recommendations.push({
        type: 'Exit Planning',
        priority: 'High',
        recommendation: `Accelerate exit preparation for ${nearExitCompanies.map(c => c.companyName).join(', ')}`,
        expectedImpact: 'High'
      });
    }
    
    // Risk mitigation recommendations
    const highRiskCompanies = companies.filter(c => 
      c.riskFactors.some(r => r.severity === 'High')
    );
    
    if (highRiskCompanies.length > 0) {
      recommendations.push({
        type: 'Risk Management',
        priority: 'Medium',
        recommendation: `Address high-risk factors at ${highRiskCompanies.map(c => c.companyName).join(', ')}`,
        expectedImpact: 'Medium'
      });
    }
    
    return recommendations;
  }

  async getESGMetrics(companyId) {
    // Mock ESG data for medispa portfolio companies
    return {
      environmental: {
        energyEfficiency: 78,
        wasteReduction: 85,
        sustainablePractices: 72
      },
      social: {
        employeeSatisfaction: 82,
        diversityInclusion: 76,
        communityEngagement: 68,
        customerSafety: 95
      },
      governance: {
        boardIndependence: 90,
        executiveCompensation: 85,
        dataPrivacy: 92,
        complianceScore: 88
      },
      overallScore: 82
    };
  }
}