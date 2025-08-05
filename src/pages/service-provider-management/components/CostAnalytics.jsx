import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  BarChart3,
  PieChart,
  Calendar,
  Filter,
  Download,
  RefreshCw,
  Target,
  Percent,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';

const CostAnalytics = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('12months');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedView, setSelectedView] = useState('overview');

  const [costData] = useState({
    totalSpend: 12400000,
    budgetVariance: -5.2,
    avgCostPerProvider: 79487,
    costSavings: 680000,
    categories: [
      {
        name: 'Legal Services',
        spent: 3200000,
        budget: 3500000,
        variance: -8.6,
        providers: 12,
        avgCost: 266667,
        trend: 'down'
      },
      {
        name: 'IT Services',
        spent: 2800000,
        budget: 2600000,
        variance: 7.7,
        providers: 18,
        avgCost: 155556,
        trend: 'up'
      },
      {
        name: 'Consulting',
        spent: 3400000,
        budget: 3200000,
        variance: 6.3,
        providers: 15,
        avgCost: 226667,
        trend: 'up'
      },
      {
        name: 'Facilities',
        spent: 1600000,
        budget: 1800000,
        variance: -11.1,
        providers: 8,
        avgCost: 200000,
        trend: 'down'
      },
      {
        name: 'Finance',
        spent: 900000,
        budget: 1000000,
        variance: -10.0,
        providers: 6,
        avgCost: 150000,
        trend: 'down'
      },
      {
        name: 'HR Services',
        spent: 500000,
        budget: 600000,
        variance: -16.7,
        providers: 4,
        avgCost: 125000,
        trend: 'down'
      }
    ],
    monthlyTrend: [
      { month: 'Jan', spend: 980000, budget: 1050000 },
      { month: 'Feb', spend: 1020000, budget: 1050000 },
      { month: 'Mar', spend: 1150000, budget: 1100000 },
      { month: 'Apr', spend: 950000, budget: 1000000 },
      { month: 'May', spend: 1080000, budget: 1050000 },
      { month: 'Jun', spend: 1120000, budget: 1100000 },
      { month: 'Jul', spend: 980000, budget: 1000000 },
      { month: 'Aug', spend: 1050000, budget: 1050000 },
      { month: 'Sep', spend: 1100000, budget: 1100000 },
      { month: 'Oct', spend: 1080000, budget: 1050000 },
      { month: 'Nov', spend: 940000, budget: 1000000 },
      { month: 'Dec', spend: 960000, budget: 1000000 }
    ],
    topProviders: [
      {
        name: 'Strategic Consulting Group',
        category: 'Consulting',
        spend: 1200000,
        budget: 1100000,
        variance: 9.1,
        contracts: 3,
        efficiency: 85
      },
      {
        name: 'Legal Partners LLC',
        category: 'Legal',
        spend: 850000,
        budget: 900000,
        variance: -5.6,
        contracts: 2,
        efficiency: 92
      },
      {
        name: 'Tech Solutions Pro',
        category: 'IT Services',
        spend: 650000,
        budget: 600000,
        variance: 8.3,
        contracts: 4,
        efficiency: 88
      }
    ],
    benchmarkData: [
      {
        category: 'Legal Services',
        ourCost: 266667,
        industryAvg: 285000,
        savings: 18333,
        percentile: 75
      },
      {
        category: 'IT Services',
        ourCost: 155556,
        industryAvg: 165000,
        savings: 9444,
        percentile: 80
      },
      {
        category: 'Consulting',
        ourCost: 226667,
        industryAvg: 240000,
        savings: 13333,
        percentile: 70
      }
    ]
  });

  const timeRanges = [
    { value: '3months', label: 'Last 3 Months' },
    { value: '6months', label: 'Last 6 Months' },
    { value: '12months', label: 'Last 12 Months' },
    { value: '24months', label: 'Last 24 Months' }
  ];

  const categories = ['all', 'Legal Services', 'IT Services', 'Consulting', 'Facilities', 'Finance', 'HR Services'];

  const MetricCard = ({ title, value, change, icon: Icon, trend, prefix = '', suffix = '' }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-lg shadow-sm border border-gray-200"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{prefix}{value}{suffix}</p>
        </div>
        <Icon className="h-8 w-8 text-blue-600" />
      </div>
      <div className="mt-2 flex items-center">
        {trend === 'up' ? (
          <TrendingUp className="h-4 w-4 text-green-600 mr-1" />
        ) : trend === 'down' ? (
          <TrendingDown className="h-4 w-4 text-red-600 mr-1" />
        ) : (
          <RefreshCw className="h-4 w-4 text-gray-600 mr-1" />
        )}
        <span className={`text-sm ${
          trend === 'up' ? 'text-green-600' : 
          trend === 'down' ? 'text-red-600' : 'text-gray-600'
        }`}>
          {change > 0 ? '+' : ''}{change}% from last period
        </span>
      </div>
    </motion.div>
  );

  const CategoryCard = ({ category }) => (
    <div className="bg-white p-4 rounded-lg border border-gray-200 hover:shadow-sm transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h4 className="font-medium text-gray-900">{category.name}</h4>
          <p className="text-sm text-gray-600">{category.providers} providers</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-gray-900">${(category.spent / 1000000).toFixed(1)}M</p>
          <div className="flex items-center">
            {category.variance > 0 ? (
              <ArrowUpRight className="h-4 w-4 text-red-600 mr-1" />
            ) : (
              <ArrowDownRight className="h-4 w-4 text-green-600 mr-1" />
            )}
            <span className={`text-sm ${category.variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {Math.abs(category.variance)}%
            </span>
          </div>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Budget</span>
          <span className="font-medium">${(category.budget / 1000000).toFixed(1)}M</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Avg per Provider</span>
          <span className="font-medium">${(category.avgCost / 1000).toFixed(0)}K</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full ${
              category.variance > 0 ? 'bg-red-500' : 'bg-green-500'
            }`}
            style={{ width: `${Math.min((category.spent / category.budget) * 100, 100)}%` }}
          />
        </div>
        <p className="text-xs text-gray-500">
          {((category.spent / category.budget) * 100).toFixed(1)}% of budget used
        </p>
      </div>
    </div>
  );

  const ProviderCard = ({ provider }) => (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h4 className="font-medium text-gray-900">{provider.name}</h4>
          <p className="text-sm text-gray-600">{provider.category}</p>
        </div>
        <div className="text-right">
          <p className="text-lg font-bold text-gray-900">${(provider.spend / 1000000).toFixed(1)}M</p>
          <div className="flex items-center">
            {provider.variance > 0 ? (
              <ArrowUpRight className="h-4 w-4 text-red-600 mr-1" />
            ) : (
              <ArrowDownRight className="h-4 w-4 text-green-600 mr-1" />
            )}
            <span className={`text-sm ${provider.variance > 0 ? 'text-red-600' : 'text-green-600'}`}>
              {Math.abs(provider.variance)}%
            </span>
          </div>
        </div>
      </div>
      
      <div className="space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Budget</span>
          <span className="font-medium">${(provider.budget / 1000000).toFixed(1)}M</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Contracts</span>
          <span className="font-medium">{provider.contracts}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-600">Efficiency Score</span>
          <span className="font-medium">{provider.efficiency}%</span>
        </div>
      </div>
    </div>
  );

  const BenchmarkCard = ({ benchmark }) => (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <div className="flex items-center justify-between mb-3">
        <h4 className="font-medium text-gray-900">{benchmark.category}</h4>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          benchmark.percentile >= 80 ? 'bg-green-100 text-green-800' :
          benchmark.percentile >= 60 ? 'bg-yellow-100 text-yellow-800' :
          'bg-red-100 text-red-800'
        }`}>
          {benchmark.percentile}th percentile
        </span>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Our Average Cost</span>
          <span className="font-medium">${(benchmark.ourCost / 1000).toFixed(0)}K</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-gray-600">Industry Average</span>
          <span className="font-medium">${(benchmark.industryAvg / 1000).toFixed(0)}K</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-green-600">Annual Savings</span>
          <span className="font-medium text-green-600">${(benchmark.savings / 1000).toFixed(0)}K</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-green-500 h-2 rounded-full"
            style={{ width: `${(benchmark.ourCost / benchmark.industryAvg) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex items-center space-x-4">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {timeRanges.map(range => (
              <option key={range.value} value={range.value}>
                {range.label}
              </option>
            ))}
          </select>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {categories.map(category => (
              <option key={category} value={category}>
                {category === 'all' ? 'All Categories' : category}
              </option>
            ))}
          </select>
          <div className="flex border border-gray-300 rounded-lg">
            <button
              onClick={() => setSelectedView('overview')}
              className={`px-3 py-2 text-sm font-medium ${
                selectedView === 'overview'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setSelectedView('benchmark')}
              className={`px-3 py-2 text-sm font-medium ${
                selectedView === 'benchmark'
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-700 hover:text-gray-900'
              }`}
            >
              Benchmarks
            </button>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <button className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
          <button className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
            <Download className="h-4 w-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Annual Spend"
          value={(costData.totalSpend / 1000000).toFixed(1)}
          change={costData.budgetVariance}
          icon={DollarSign}
          trend="down"
          suffix="M"
          prefix="$"
        />
        <MetricCard
          title="Budget Variance"
          value={Math.abs(costData.budgetVariance)}
          change={1.2}
          icon={Target}
          trend={costData.budgetVariance > 0 ? "up" : "down"}
          suffix="%"
          prefix={costData.budgetVariance > 0 ? "+" : "-"}
        />
        <MetricCard
          title="Avg Cost per Provider"
          value={(costData.avgCostPerProvider / 1000).toFixed(0)}
          change={-3.8}
          icon={Building2}
          trend="down"
          suffix="K"
          prefix="$"
        />
        <MetricCard
          title="Cost Savings YTD"
          value={(costData.costSavings / 1000).toFixed(0)}
          change={15.6}
          icon={CheckCircle}
          trend="up"
          suffix="K"
          prefix="$"
        />
      </div>

      {selectedView === 'overview' ? (
        <>
          {/* Category Breakdown */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <PieChart className="h-5 w-5 text-blue-600 mr-2" />
                Spend by Category
              </h3>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View Details
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {costData.categories.map((category, index) => (
                <CategoryCard key={index} category={category} />
              ))}
            </div>
          </div>

          {/* Top Providers by Spend */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <BarChart3 className="h-5 w-5 text-blue-600 mr-2" />
                Top Providers by Spend
              </h3>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                View All
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {costData.topProviders.map((provider, index) => (
                <ProviderCard key={index} provider={provider} />
              ))}
            </div>
          </div>

          {/* Monthly Trend Chart Placeholder */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="h-5 w-5 text-blue-600 mr-2" />
              Monthly Spend Trend
            </h3>
            <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500">Monthly trend chart would be rendered here</p>
                <p className="text-sm text-gray-400">Integration with charting library needed</p>
              </div>
            </div>
          </div>
        </>
      ) : (
        <>
          {/* Benchmark Analysis */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <Target className="h-5 w-5 text-blue-600 mr-2" />
                Industry Benchmarks
              </h3>
              <div className="flex items-center space-x-2">
                <span className="text-sm text-gray-600">Last updated:</span>
                <span className="text-sm font-medium">Jan 2024</span>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {costData.benchmarkData.map((benchmark, index) => (
                <BenchmarkCard key={index} benchmark={benchmark} />
              ))}
            </div>
          </div>

          {/* Savings Opportunities */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <AlertTriangle className="h-5 w-5 text-orange-600 mr-2" />
              Cost Optimization Opportunities
            </h3>
            <div className="space-y-4">
              {[
                {
                  category: 'IT Services',
                  opportunity: 'Consolidate vendors',
                  potential: 120000,
                  effort: 'Medium',
                  timeline: '3-6 months'
                },
                {
                  category: 'Legal Services',
                  opportunity: 'Renegotiate rates',
                  potential: 85000,
                  effort: 'Low',
                  timeline: '1-2 months'
                },
                {
                  category: 'Consulting',
                  opportunity: 'Volume discounts',
                  potential: 95000,
                  effort: 'Low',
                  timeline: '1 month'
                }
              ].map((opp, index) => (
                <div key={index} className="bg-orange-50 p-4 rounded-lg border border-orange-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium text-gray-900">{opp.category}</h4>
                      <p className="text-sm text-gray-600">{opp.opportunity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg font-bold text-orange-700">${(opp.potential / 1000).toFixed(0)}K</p>
                      <p className="text-sm text-gray-600">potential savings</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span className="text-gray-600">Effort: {opp.effort}</span>
                    <span className="text-gray-600">Timeline: {opp.timeline}</span>
                    <button className="text-orange-600 hover:text-orange-700 font-medium">
                      Explore
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default CostAnalytics;