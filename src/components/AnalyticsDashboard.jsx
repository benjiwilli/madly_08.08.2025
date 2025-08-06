import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Users,
  Target,
  Download,
  RefreshCw,
} from 'lucide-react';

const AnalyticsDashboard = () => {
  const [timeRange, setTimeRange] = useState('30d');
  const [metrics, setMetrics] = useState({});
  const [loading, setLoading] = useState(true);

  // Sample data - replace with real API calls
  const dealData = [
    { month: 'Jan', deals: 12, value: 2400000, avgSize: 200000 },
    { month: 'Feb', deals: 18, value: 3600000, avgSize: 200000 },
    { month: 'Mar', deals: 15, value: 3000000, avgSize: 200000 },
    { month: 'Apr', deals: 22, value: 4400000, avgSize: 200000 },
    { month: 'May', deals: 28, value: 5600000, avgSize: 200000 },
    { month: 'Jun', deals: 35, value: 7000000, avgSize: 200000 },
  ];

  const performanceData = [
    { name: 'Q1', target: 15, actual: 18, efficiency: 120 },
    { name: 'Q2', target: 20, actual: 22, efficiency: 110 },
    { name: 'Q3', target: 25, actual: 28, efficiency: 112 },
    { name: 'Q4', target: 30, actual: 35, efficiency: 117 },
  ];

  const dealTypeData = [
    { name: 'M&A', value: 45, color: '#3B82F6' },
    { name: 'Private Equity', value: 30, color: '#10B981' },
    { name: 'Venture Capital', value: 15, color: '#F59E0B' },
    { name: 'Other', value: 10, color: '#EF4444' },
  ];

  const userActivityData = [
    { hour: '00:00', active: 5, sessions: 12 },
    { hour: '04:00', active: 3, sessions: 8 },
    { hour: '08:00', active: 25, sessions: 45 },
    { hour: '12:00', active: 35, sessions: 68 },
    { hour: '16:00', active: 42, sessions: 78 },
    { hour: '20:00', active: 28, sessions: 52 },
  ];

  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setMetrics({
        totalDeals: 150,
        totalValue: 30000000,
        avgDealSize: 200000,
        activeUsers: 85,
        conversionRate: 12.5,
        avgResponseTime: 2.3,
      });
      setLoading(false);
    }, 1000);
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  const MetricCard = ({ title, value, change, icon: Icon, color }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-lg p-6 shadow-sm"
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
            {title}
          </p>
          <p className="text-2xl font-bold text-foreground">
            {typeof value === 'number' && title.includes('Value')
              ? formatCurrency(value)
              : formatNumber(value)}
          </p>
          {change && (
            <div className="flex items-center mt-2">
              {change > 0 ? (
                <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-500 mr-1" />
              )}
              <span
                className={`text-sm font-medium ${
                  change > 0 ? 'text-success' : 'text-destructive'
                }`}
              >
                {Math.abs(change)}% from last month
              </span>
            </div>
          )}
        </div>
        <div
          className={`p-3 rounded-full ${color} bg-opacity-10`}
        >
          <Icon className={`w-6 h-6 ${color}`} />
        </div>
      </div>
    </motion.div>
  );

  const ChartCard = ({ title, children, className = '' }) => (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-card border border-border rounded-lg p-6 shadow-sm ${className}`}
    >
      <h3 className="text-lg font-semibold text-foreground mb-4">
        {title}
      </h3>
      {children}
    </motion.div>
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
<h1 className="text-2xl font-bold text-foreground">
  Analytics Dashboard
</h1>
<p className="text-muted-foreground">
  Track your deal performance and platform metrics
</p>
        </div>
        <div className="flex items-center space-x-4">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-border rounded-md bg-background text-foreground"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
            <option value="1y">Last year</option>
          </select>
          <button className="flex items-center px-4 py-2 btn btn-primary hover:bg-primary/90 transition-colors rounded-md">
            <Download className="w-4 h-4 mr-2" />
            Export
          </button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <MetricCard
          title="Total Deals"
          value={metrics.totalDeals}
          change={12.5}
          icon={Target}
          color="text-blue-500"
        />
        <MetricCard
          title="Total Value"
          value={metrics.totalValue}
          change={8.3}
          icon={DollarSign}
          color="text-green-500"
        />
        <MetricCard
          title="Active Users"
          value={metrics.activeUsers}
          change={-2.1}
          icon={Users}
          color="text-purple-500"
        />
        <MetricCard
          title="Conversion Rate"
          value={`${metrics.conversionRate}%`}
          change={5.2}
          icon={TrendingUp}
          color="text-orange-500"
        />
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Deal Performance Over Time">
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={dealData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip
                formatter={(value, name) => [
                  name === 'value' ? formatCurrency(value) : value,
                  name === 'value' ? 'Value' : name === 'deals' ? 'Deals' : 'Avg Size',
                ]}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="deals"
                stroke="#3B82F6"
                strokeWidth={2}
                dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
              />
              <Line
                type="monotone"
                dataKey="value"
                stroke="#10B981"
                strokeWidth={2}
                dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Quarterly Performance vs Target">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={performanceData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="target" fill="#6B7280" />
              <Bar dataKey="actual" fill="#3B82F6" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ChartCard title="Deal Type Distribution">
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={dealTypeData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {dealTypeData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => [value, 'Deals']} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="User Activity by Hour">
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={userActivityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area
                type="monotone"
                dataKey="active"
                stackId="1"
                stroke="#3B82F6"
                fill="#3B82F6"
                fillOpacity={0.6}
              />
              <Area
                type="monotone"
                dataKey="sessions"
                stackId="1"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.6}
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Additional Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ChartCard title="Average Deal Size Trend">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-foreground">
                {formatCurrency(metrics.avgDealSize)}
              </span>
              <span className="text-sm text-success">+15.2%</span>
            </div>
            <div className="h-2 bg-muted rounded-full">
              <div className="h-2 bg-green-500 rounded-full" style={{ width: '75%' }}></div>
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Response Time">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                {metrics.avgResponseTime}s
              </span>
              <span className="text-sm text-destructive">+0.3s</span>
            </div>
            <div className="h-2 bg-muted rounded-full">
              <div className="h-2 bg-red-500 rounded-full" style={{ width: '60%' }}></div>
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Platform Health">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-gray-900 dark:text-white">
                99.9%
              </span>
              <span className="text-sm text-success">Excellent</span>
            </div>
            <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full">
              <div className="h-2 bg-green-500 rounded-full" style={{ width: '99.9%' }}></div>
            </div>
          </div>
        </ChartCard>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
