/**
 * MadLab Medispa Market Intelligence Dashboard
 * Phase 2: Market data visualization and competitive analysis
 * Created: 2025-08-05
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Badge } from '../ui/Badge';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import MedispaMarketIntelligence from '../../services/medispa/marketIntelligence';

const MarketIntelligenceDashboard = () => {
  const [marketIntelligence] = useState(() => new MedispaMarketIntelligence());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [zipCode, setZipCode] = useState('90210');
  const [radius, setRadius] = useState(15);
  
  // Data states
  const [demographics, setDemographics] = useState(null);
  const [competitors, setCompetitors] = useState(null);
  const [industryTrends, setIndustryTrends] = useState(null);
  const [marketOpportunity, setMarketOpportunity] = useState(null);

  // Load initial data
  useEffect(() => {
    loadMarketData();
  }, []);

  const loadMarketData = useCallback(async () => {
    if (!zipCode) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [demogData, compData, trendsData, oppData] = await Promise.all([
        marketIntelligence.analyzeMarketDemographics(zipCode, radius),
        marketIntelligence.mapCompetitors(zipCode, radius),
        marketIntelligence.getIndustryTrends(),
        marketIntelligence.assessMarketOpportunity(zipCode, { radius })
      ]);
      
      setDemographics(demogData);
      setCompetitors(compData);
      setIndustryTrends(trendsData);
      setMarketOpportunity(oppData);
    } catch (err) {
      setError(err.message);
      console.error('Market data loading failed:', err);
    } finally {
      setLoading(false);
    }
  }, [zipCode, radius, marketIntelligence]);

  const handleSearch = () => {
    loadMarketData();
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatPercentage = (value, decimals = 1) => {
    if (value === null || value === undefined) return 'N/A';
    return `${(value * 100).toFixed(decimals)}%`;
  };

  const getScoreColor = (score) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getPotentialColor = (potential) => {
    switch (potential) {
      case 'High': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner />
        <span className="ml-2">Loading market intelligence...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Market Intelligence
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Comprehensive market analysis for medispa investments
          </p>
        </div>
      </div>

      {/* Search Controls */}
      <Card>
        <CardHeader>
          <CardTitle>Market Analysis Parameters</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                ZIP Code
              </label>
              <Input
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value)}
                placeholder="Enter ZIP code"
                className="w-full"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Radius (miles)
              </label>
              <Input
                type="number"
                value={radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
                placeholder="Search radius"
                className="w-full"
              />
            </div>
            <Button onClick={handleSearch} disabled={loading || !zipCode}>
              Analyze Market
            </Button>
          </div>
          {error && (
            <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Market Intelligence Tabs */}
      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="demographics">Demographics</TabsTrigger>
          <TabsTrigger value="competition">Competition</TabsTrigger>
          <TabsTrigger value="trends">Industry Trends</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {marketOpportunity && (
            <>
              {/* Opportunity Score */}
              <Card>
                <CardHeader>
                  <CardTitle>Market Opportunity Score</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="relative w-20 h-20">
                        <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center">
                          <span className="text-2xl font-bold text-gray-900 dark:text-white">
                            {marketOpportunity.overallScore}
                          </span>
                        </div>
                        <div className={`absolute inset-0 rounded-full ${getScoreColor(marketOpportunity.overallScore)} opacity-20`}></div>
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                          Overall Opportunity
                        </h3>
                        <p className="text-gray-600 dark:text-gray-400">
                          Based on demographics, competition, and market size
                        </p>
                      </div>
                    </div>
                    <Badge className={getPotentialColor(demographics?.growthPotential)}>
                      {demographics?.growthPotential} Growth Potential
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Key Metrics Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="text-2xl font-bold text-primary">
                      {formatCurrency(marketOpportunity.totalAddressableMarket?.totalTAM)}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Total Addressable Market</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="text-2xl font-bold text-success">
                      {marketOpportunity.keyMetrics.targetPopulation?.toLocaleString()}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Target Population</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="text-2xl font-bold text-orange-600">
                      {formatCurrency(marketOpportunity.keyMetrics.medianIncome)}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Median Income</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-6">
                    <div className="text-2xl font-bold text-destructive">
                      {marketOpportunity.keyMetrics.competitorCount}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Competitors</p>
                  </CardContent>
                </Card>
              </div>

              {/* Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle>Strategic Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {marketOpportunity.recommendations.map((rec, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-gray-700 dark:text-gray-300">{rec}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Demographics Tab */}
        <TabsContent value="demographics" className="space-y-6">
          {demographics && (
            <>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Population Metrics */}
                <Card>
                  <CardHeader>
                    <CardTitle>Population Analysis</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Total Population</span>
                      <span className="font-semibold">{demographics.totalPopulation?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Target Demo (F 25-65)</span>
                      <span className="font-semibold">{demographics.targetPopulation?.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">15-min Drive Catchment</span>
                      <span className="font-semibold">{demographics.driveTimeCatchment?.toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>

                {/* Economic Metrics */}
                <Card>
                  <CardHeader>
                    <CardTitle>Economic Profile</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Median Income</span>
                      <span className="font-semibold">{formatCurrency(demographics.medianIncome)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Beauty Spending Index</span>
                      <span className="font-semibold">{demographics.beautySpendingIndex?.toFixed(2)}x</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 dark:text-gray-400">Market Saturation</span>
                      <span className="font-semibold">{formatPercentage(demographics.marketSaturation)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Growth Potential Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Growth Potential Assessment</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <Badge className={getPotentialColor(demographics.growthPotential)}>
                          {demographics.growthPotential}
                        </Badge>
                        <span className="text-gray-600 dark:text-gray-400">Growth Potential</span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        Based on market saturation, demographics, and spending patterns
                      </p>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {demographics.competitorCount}
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400">Total Competitors</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Competition Tab */}
        <TabsContent value="competition" className="space-y-6">
          {competitors && (
            <>
              {/* Competition Overview */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Direct Competitors</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-primary">
                      {competitors.directCompetitors?.length || 0}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Medispas in area</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Indirect Competitors</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-orange-600">
                      {competitors.indirectCompetitors?.length || 0}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Dermatology practices</p>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardHeader>
                    <CardTitle>Franchise Presence</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-3xl font-bold text-success">
                      {formatPercentage(competitors.franchisePresence?.marketPenetration)}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Market penetration</p>
                  </CardContent>
                </Card>
              </div>

              {/* Competitive Pricing Analysis */}
              <Card>
                <CardHeader>
                  <CardTitle>Competitive Pricing Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {competitors.pricingAnalysis?.map((treatment, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex justify-between items-center mb-2">
                          <h4 className="font-semibold">{treatment.name}</h4>
                          <Badge variant="outline">{treatment.marketPosition}</Badge>
                        </div>
                        <div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
                          <span>Average Price: {formatCurrency(treatment.avgPrice)}</span>
                          <span>Range: {formatCurrency(treatment.range[0])} - {formatCurrency(treatment.range[1])}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Market Leader Analysis */}
              {competitors.marketLeader && (
                <Card>
                  <CardHeader>
                    <CardTitle>Market Leader Analysis</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Leading Competitor</span>
                        <span className="font-semibold">{competitors.marketLeader.name || 'TBD'}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Estimated Revenue</span>
                        <span className="font-semibold">{formatCurrency(competitors.marketLeader.estimatedRevenue || 0)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600 dark:text-gray-400">Rating</span>
                        <span className="font-semibold">{competitors.marketLeader.rating || 'N/A'} ⭐</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </TabsContent>

        {/* Industry Trends Tab */}
        <TabsContent value="trends" className="space-y-6">
          {industryTrends && (
            <>
              {/* Market Growth */}
              <Card>
                <CardHeader>
                  <CardTitle>Market Growth Projections</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Overall Market Growth</h4>
                      <div className="text-3xl font-bold text-success">
                        {formatPercentage(industryTrends.marketGrowthProjections.overallMarketGrowth)}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">CAGR</p>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">Segment Growth Rates</h4>
                      <div className="space-y-2">
                        {Object.entries(industryTrends.marketGrowthProjections.segmentGrowth).map(([segment, growth]) => (
                          <div key={segment} className="flex justify-between">
                            <span className="capitalize text-gray-600 dark:text-gray-400">{segment}:</span>
                            <span className="font-semibold">{formatPercentage(growth)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Treatment Trends */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Growing Treatments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {industryTrends.treatmentTrends.growingTreatments.map((treatment, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-gray-700 dark:text-gray-300">{treatment.name}</span>
                          <div className="text-right">
                            <div className="text-success font-semibold">
                              {formatPercentage(treatment.growthRate)}
                            </div>
                            <div className="text-xs text-gray-500">
                              {formatPercentage(treatment.marketShare)} market share
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Emerging Treatments</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {industryTrends.treatmentTrends.emergingTreatments.map((treatment, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <span className="text-gray-700 dark:text-gray-300">{treatment.name}</span>
                          <div className="text-right">
                            <div className="text-primary font-semibold">
                              {formatPercentage(treatment.adoptionRate)}
                            </div>
                            <div className="text-xs text-gray-500">adoption rate</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Technology Adoption */}
              <Card>
                <CardHeader>
                  <CardTitle>Technology Adoption Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Object.entries(industryTrends.technologyAdoption).map(([tech, data]) => (
                      <div key={tech} className="border rounded-lg p-4">
                        <h4 className="font-semibold capitalize mb-2">
                          {tech.replace(/([A-Z])/g, ' $1').trim()}
                        </h4>
                        <div className="text-2xl font-bold text-primary">
                          {formatPercentage(data.percentage)}
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{data.level} adoption</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Key Insights */}
              <Card>
                <CardHeader>
                  <CardTitle>Key Market Insights</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {industryTrends.keyInsights.map((insight, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-gray-700 dark:text-gray-300">{insight}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MarketIntelligenceDashboard;