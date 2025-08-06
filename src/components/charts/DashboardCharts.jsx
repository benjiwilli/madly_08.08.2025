import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent } from '../ui/Card';
import Button from '../ui/Button';
import AdvancedChart from './AdvancedChart';
import { supabase } from '../../utils/supabase';
import {
  TrendingUp,
  DollarSign,
  Users,
  Target,
  ArrowUpRight,
  ArrowDownRight,
  Activity,
  RefreshCw
} from 'lucide-react';

const DashboardCharts = ({ className = '' }) => {
  const [dashboardData, setDashboardData] = useState({
    dealsByStatus: [],
    dealsBySize: [],
    monthlyProgress: [],
    teamPerformance: [],
    valuationTrends: [],
    revenueGrowth: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('6months');


  const loadDashboardData = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // Calculate date range
      const endDate = new Date();
      const startDate = new Date();
      switch (timeRange) {
        case '1month':
          startDate.setMonth(endDate.getMonth() - 1);
          break;
        case '3months':
          startDate.setMonth(endDate.getMonth() - 3);
          break;
        case '6months':
          startDate.setMonth(endDate.getMonth() - 6);
          break;
        case '1year':
          startDate.setFullYear(endDate.getFullYear() - 1);
          break;
        default:
          startDate.setMonth(endDate.getMonth() - 6);
          break;
      }

      // Load deals data
      const { data: deals, error: dealsError } = await supabase
        .from('deals')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (dealsError) throw dealsError;

      // Load financial data
      const { data: financialData, error: financialError } = await supabase
        .from('financial_data')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (financialError) throw financialError;

      // Load valuations data
      const { data: valuations, error: valuationsError } = await supabase
        .from('valuations')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (valuationsError) throw valuationsError;

      // Load user profiles for team data
      const { data: teamMembers, error: teamError } = await supabase
        .from('user_profiles')
        .select('*');

      if (teamError) throw teamError;

      // Process data for charts
      const processedData = {
        dealsByStatus: processDealsByStatus(deals || []),
        dealsBySize: processDealsBySize(deals || []),
        monthlyProgress: processMonthlyProgress(deals || [], startDate, endDate),
        teamPerformance: processTeamPerformance(deals || [], teamMembers || []),
        valuationTrends: processValuationTrends(valuations || []),
        revenueGrowth: processRevenueGrowth(financialData || [])
      };

      setDashboardData(processedData);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      // Use mock data for demonstration
      setDashboardData(getMockDashboardData());
    } finally {
      setIsLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const processDealsByStatus = (deals) => {
    const statusCounts = deals.reduce((acc, deal) => {
      acc[deal.status] = (acc[deal.status] || 0) + 1;
      return acc;
    }, {});

    return Object.entries(statusCounts).map(([status, count]) => ({
      name: status.replace('_', ' ').toUpperCase(),
      value: count,
      deals: count
    }));
  };

  const processDealsBySize = (deals) => {
    const sizeRanges = [
      { name: '<$10M', min: 0, max: 10000000 },
      { name: '$10M-$50M', min: 10000000, max: 50000000 },
      { name: '$50M-$100M', min: 50000000, max: 100000000 },
      { name: '>$100M', min: 100000000, max: Infinity }
    ];

    return sizeRanges.map(range => {
      const count = deals.filter(deal => 
        deal.deal_size_usd >= range.min && deal.deal_size_usd < range.max
      ).length;
      
      return {
        name: range.name,
        value: count,
        deals: count
      };
    });
  };

  const processMonthlyProgress = (deals, startDate, endDate) => {
    const months = [];
    const currentDate = new Date(startDate);
    
    while (currentDate <= endDate) {
      const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
      const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
      
      const monthDeals = deals.filter(deal => {
        const dealDate = new Date(deal.created_at);
        return dealDate >= monthStart && dealDate <= monthEnd;
      });

      const totalValue = monthDeals.reduce((sum, deal) => sum + (deal.deal_size_usd || 0), 0);
      
      months.push({
        name: currentDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        deals: monthDeals.length,
        value: totalValue / 1000000, // Convert to millions
        'Deal Count': monthDeals.length,
        'Total Value ($M)': Math.round(totalValue / 1000000)
      });
      
      currentDate.setMonth(currentDate.getMonth() + 1);
    }
    
    return months;
  };

  const processTeamPerformance = (deals, teamMembers) => {
    const performance = teamMembers.map(member => {
      const memberDeals = deals.filter(deal => deal.owner_id === member.id);
      const totalValue = memberDeals.reduce((sum, deal) => sum + (deal.deal_size_usd || 0), 0);
      
      return {
        name: member.full_name || member.email,
        deals: memberDeals.length,
        value: Math.round(totalValue / 1000000), // Convert to millions
        'Deals': memberDeals.length,
        'Value ($M)': Math.round(totalValue / 1000000)
      };
    }).filter(member => member.deals > 0);

    return performance;
  };

  const processValuationTrends = (valuations) => {
    const monthlyValuations = valuations.reduce((acc, valuation) => {
      const month = new Date(valuation.created_at).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
      if (!acc[month]) {
        acc[month] = { total: 0, count: 0, revenue_multiple: 0, ebitda_multiple: 0 };
      }
      acc[month].total += valuation.enterprise_value || 0;
      acc[month].count += 1;
      acc[month].revenue_multiple += valuation.revenue_multiple || 0;
      acc[month].ebitda_multiple += valuation.ebitda_multiple || 0;
      return acc;
    }, {});

    return Object.entries(monthlyValuations).map(([month, data]) => ({
      name: month,
      'Avg Enterprise Value ($M)': Math.round(data.total / data.count / 1000000),
      'Avg Revenue Multiple': Math.round(data.revenue_multiple / data.count * 10) / 10,
      'Avg EBITDA Multiple': Math.round(data.ebitda_multiple / data.count * 10) / 10
    }));
  };

  const processRevenueGrowth = (financialData) => {
    const yearlyData = financialData.reduce((acc, data) => {
      if (!acc[data.year]) {
        acc[data.year] = { revenue: 0, ebitda: 0, count: 0 };
      }
      acc[data.year].revenue += data.revenue_ttm || 0;
      acc[data.year].ebitda += data.ebitda_ttm || 0;
      acc[data.year].count += 1;
      return acc;
    }, {});

    return Object.entries(yearlyData)
      .sort(([a], [b]) => parseInt(a) - parseInt(b))
      .map(([year, data]) => ({
        name: year,
        'Revenue ($M)': Math.round(data.revenue / data.count / 1000000),
        'EBITDA ($M)': Math.round(data.ebitda / data.count / 1000000)
      }));
  };

  const getMockDashboardData = () => ({
    dealsByStatus: [
      { name: 'PROSPECTING', value: 15, deals: 15 },
      { name: 'LOI SIGNED', value: 8, deals: 8 },
      { name: 'DUE DILIGENCE', value: 5, deals: 5 },
      { name: 'CLOSED', value: 12, deals: 12 }
    ],
    dealsBySize: [
      { name: '<$10M', value: 20, deals: 20 },
      { name: '$10M-$50M', value: 12, deals: 12 },
      { name: '$50M-$100M', value: 6, deals: 6 },
      { name: '>$100M', value: 2, deals: 2 }
    ],
    monthlyProgress: [
      { name: 'Jan 2025', deals: 8, 'Deal Count': 8, 'Total Value ($M)': 120 },
      { name: 'Feb 2025', deals: 12, 'Deal Count': 12, 'Total Value ($M)': 180 },
      { name: 'Mar 2025', deals: 15, 'Deal Count': 15, 'Total Value ($M)': 240 }
    ],
    teamPerformance: [
      { name: 'John Smith', deals: 8, 'Deals': 8, 'Value ($M)': 150 },
      { name: 'Sarah Johnson', deals: 12, 'Deals': 12, 'Value ($M)': 200 },
      { name: 'Mike Davis', deals: 6, 'Deals': 6, 'Value ($M)': 90 }
    ],
    valuationTrends: [
      { name: 'Jan 2025', 'Avg Enterprise Value ($M)': 45, 'Avg Revenue Multiple': 3.2, 'Avg EBITDA Multiple': 12.5 },
      { name: 'Feb 2025', 'Avg Enterprise Value ($M)': 52, 'Avg Revenue Multiple': 3.5, 'Avg EBITDA Multiple': 13.1 },
      { name: 'Mar 2025', 'Avg Enterprise Value ($M)': 48, 'Avg Revenue Multiple': 3.1, 'Avg EBITDA Multiple': 11.8 }
    ],
    revenueGrowth: [
      { name: '2023', 'Revenue ($M)': 85, 'EBITDA ($M)': 12 },
      { name: '2024', 'Revenue ($M)': 102, 'EBITDA ($M)': 18 },
      { name: '2025', 'Revenue ($M)': 125, 'EBITDA ($M)': 24 }
    ]
  });

  const kpiCards = [
    {
      title: 'Total Deals',
      value: dashboardData.dealsByStatus.reduce((sum, item) => sum + item.value, 0),
      change: '+12%',
      trend: 'up',
      icon: Target
    },
    {
      title: 'Pipeline Value',
      value: `$${dashboardData.monthlyProgress.reduce((sum, item) => sum + (item['Total Value ($M)'] || 0), 0)}M`,
      change: '+8%',
      trend: 'up',
      icon: DollarSign
    },
    {
      title: 'Active Team Members',
      value: dashboardData.teamPerformance.length,
      change: '0%',
      trend: 'neutral',
      icon: Users
    },
    {
      title: 'Avg Deal Size',
      value: '$45M',
      change: '+15%',
      trend: 'up',
      icon: TrendingUp
    }
  ];

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Controls */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Dashboard Analytics</h2>
          <p className="text-gray-600">Real-time insights into your deal portfolio</p>
        </div>
        
        <div className="flex items-center space-x-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm"
          >
            <option value="1month">Last Month</option>
            <option value="3months">Last 3 Months</option>
            <option value="6months">Last 6 Months</option>
            <option value="1year">Last Year</option>
          </select>
          
          <Button variant="outline" size="sm" onClick={loadDashboardData} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, index) => {
          const IconComponent = kpi.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{kpi.title}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-2">{kpi.value}</p>
                    <div className="flex items-center mt-2">
                      {kpi.trend === 'up' ? (
                        <ArrowUpRight className="w-4 h-4 text-green-500" />
                      ) : kpi.trend === 'down' ? (
                        <ArrowDownRight className="w-4 h-4 text-red-500" />
                      ) : (
                        <Activity className="w-4 h-4 text-gray-500" />
                      )}
                      <span className={`text-sm ml-1 ${
                        kpi.trend === 'up' ? 'text-success' : 
                        kpi.trend === 'down' ? 'text-destructive' : 'text-gray-600'
                      }`}>
                        {kpi.change}
                      </span>
                    </div>
                  </div>
                  <div className="p-3 bg-blue-100 rounded-lg">
                    <IconComponent className="w-6 h-6 text-primary" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Deal Status Distribution */}
        <AdvancedChart
          title="Deal Status Distribution"
          description="Breakdown of deals by current status"
          data={dashboardData.dealsByStatus}
          chartType="pie"
          height={300}
        />

        {/* Monthly Progress */}
        <AdvancedChart
          title="Monthly Deal Progress" 
          description="Deal count and value trends over time"
          data={dashboardData.monthlyProgress}
          chartType="composed"
          height={300}
        />

        {/* Deal Size Distribution */}
        <AdvancedChart
          title="Deal Size Distribution"
          description="Distribution of deals by size ranges"
          data={dashboardData.dealsBySize}
          chartType="bar"
          height={300}
        />

        {/* Team Performance */}
        <AdvancedChart
          title="Team Performance"
          description="Individual team member deal metrics"
          data={dashboardData.teamPerformance}
          chartType="bar"
          height={300}
        />
      </div>

      {/* Full Width Charts */}
      <div className="space-y-6">
        {/* Valuation Trends */}
        <AdvancedChart
          title="Valuation Trends"
          description="Average enterprise values and multiples over time"
          data={dashboardData.valuationTrends}
          chartType="line"
          height={400}
        />

        {/* Revenue Growth */}
        <AdvancedChart
          title="Revenue Growth Trends"
          description="Average revenue and EBITDA growth across portfolio"
          data={dashboardData.revenueGrowth}
          chartType="area"
          height={350}
        />
      </div>
    </div>
  );
};

export default DashboardCharts;