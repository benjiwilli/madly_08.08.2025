import React, { useState, useMemo } from 'react';
import { 
  Leaf,
  Users,
  Shield,
  Target,
  TrendingUp,
  Award,
  CheckCircle2,
  BarChart3,
  Factory,
  Zap,
  Recycle,
  Heart,
  Eye,
  Download,
  RefreshCw
} from 'lucide-react';
import { Card } from '../../ui/Card';
import { Badge } from '../../ui/Badge';
import Button from '../../ui/Button';

/**
 * ESG Integration Module
 * Sustainability metrics and impact measurement across operations
 */
const ESGIntegration = ({ 
  data = {}, 
  portfolioData = null, 
  onAction = null 
}) => {
  const [selectedCategory, setSelectedCategory] = useState('environmental');
  const [selectedTimeframe, setSelectedTimeframe] = useState('1Y');

  const esgCategories = [
    { 
      id: 'environmental', 
      label: 'Environmental', 
      icon: Leaf,
      color: 'bg-green-500',
      textColor: 'text-green-700'
    },
    { 
      id: 'social', 
      label: 'Social', 
      icon: Users,
      color: 'bg-blue-500',
      textColor: 'text-blue-700'
    },
    { 
      id: 'governance', 
      label: 'Governance', 
      icon: Shield,
      color: 'bg-purple-500',
      textColor: 'text-purple-700'
    }
  ];

  const timeframes = [
    { id: '6M', label: '6 Months' },
    { id: '1Y', label: '1 Year' },
    { id: '2Y', label: '2 Years' },
    { id: '3Y', label: '3 Years' }
  ];

  // Overall ESG Score and Ratings
  const esgOverview = useMemo(() => ({
    overallScore: 82,
    previousScore: 78,
    trend: 'improving',
    rating: 'AA',
    benchmarkPercentile: 85,
    categories: {
      environmental: { score: 78, target: 85, rating: 'A' },
      social: { score: 84, target: 80, rating: 'AA' },
      governance: { score: 89, target: 90, rating: 'AAA' }
    },
    certification: 'UNPRI Signatory',
    lastAssessment: '2024-01-15'
  }), []);

  // Environmental Metrics
  const environmentalMetrics = useMemo(() => ({
    carbonFootprint: {
      current: 1250,
      baseline: 1580,
      target: 950,
      reduction: 20.9,
      unit: 'tCO2e'
    },
    renewableEnergy: { percentage: 68, target: 80, portfolioCompanies: 15 },
    wasteManagement: { recyclingRate: 74, wasteReduction: 18.5, zeroWasteCompanies: 3 },
    greenInvestments: { totalValue: 185, percentage: 23.5, count: 7 }
  }), []);

  // Social Metrics
  const socialMetrics = useMemo(() => ({
    employment: {
      jobsCreated: 2450,
      jobsRetained: 8720,
      diversityImprovement: 15.2,
      womenInLeadership: 42
    },
    communityInvestment: {
      totalValue: 12.5,
      programs: 28,
      beneficiaries: 15600,
      localSuppliers: 68
    }
  }), []);

  // Governance Metrics
  const governanceMetrics = useMemo(() => ({
    boardComposition: {
      independentDirectors: 78,
      genderDiversity: 45,
      averageTenure: 4.2,
      expertiseAlignment: 92
    },
    riskManagement: {
      frameworkScore: 89,
      controlsEffectiveness: 94,
      incidentsReported: 3,
      mitigationRate: 100
    }
  }), []);

  // ESG Targets
  const esgTargets = useMemo(() => [
    {
      category: 'Environmental',
      target: 'Carbon Neutral by 2030',
      progress: 65,
      milestone: '2025: 50% reduction',
      status: 'on_track'
    },
    {
      category: 'Social',
      target: '50% Women in Leadership',
      progress: 84,
      milestone: '2024: 45% target',
      status: 'ahead'
    },
    {
      category: 'Governance',
      target: '100% Board Independence',
      progress: 78,
      milestone: '2025: 90% target',
      status: 'on_track'
    }
  ], []);

  const getScoreColor = (score) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 80) return 'text-green-500';
    if (score >= 70) return 'text-yellow-500';
    return 'text-orange-500';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'achieved':
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'ahead':
        return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'on_track':
        return <Target className="h-4 w-4 text-blue-500" />;
      default:
        return <Target className="h-4 w-4 text-gray-500" />;
    }
  };

  const renderEnvironmentalMetrics = () => (
    <div className="space-y-6">
      <Card className="p-4">
        <h5 className="font-semibold mb-3 flex items-center space-x-2">
          <Factory className="h-5 w-5 text-gray-600" />
          <span>Carbon Footprint Management</span>
        </h5>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-600">Current Emissions</p>
            <p className="text-2xl font-bold text-blue-600">
              {environmentalMetrics.carbonFootprint.current}
            </p>
            <p className="text-xs text-gray-500">{environmentalMetrics.carbonFootprint.unit}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">2030 Target</p>
            <p className="text-lg font-semibold text-green-600">
              {environmentalMetrics.carbonFootprint.target}
            </p>
            <p className="text-xs text-gray-500">{environmentalMetrics.carbonFootprint.unit}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Reduction</p>
            <p className="text-2xl font-bold text-green-600">
              -{environmentalMetrics.carbonFootprint.reduction}%
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Renewable Energy</p>
            <p className="text-2xl font-bold text-yellow-600">
              {environmentalMetrics.renewableEnergy.percentage}%
            </p>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-4">
          <h5 className="font-semibold mb-3 flex items-center space-x-2">
            <Recycle className="h-5 w-5 text-green-600" />
            <span>Waste Management</span>
          </h5>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Recycling Rate</span>
              <span className="font-semibold">{environmentalMetrics.wasteManagement.recyclingRate}%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Waste Reduction</span>
              <span className="font-semibold text-green-600">
                -{environmentalMetrics.wasteManagement.wasteReduction}%
              </span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h5 className="font-semibold mb-3">Green Investments</h5>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Total Value</span>
              <span className="font-semibold">${environmentalMetrics.greenInvestments.totalValue}M</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Portfolio %</span>
              <span className="font-semibold text-green-600">
                {environmentalMetrics.greenInvestments.percentage}%
              </span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );

  const renderSocialMetrics = () => (
    <div className="space-y-6">
      <Card className="p-4">
        <h5 className="font-semibold mb-3 flex items-center space-x-2">
          <Users className="h-5 w-5 text-blue-600" />
          <span>Employment Impact</span>
        </h5>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="text-center">
            <p className="text-sm text-gray-600">Jobs Created</p>
            <p className="text-2xl font-bold text-green-600">
              {socialMetrics.employment.jobsCreated.toLocaleString()}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Jobs Retained</p>
            <p className="text-2xl font-bold text-blue-600">
              {socialMetrics.employment.jobsRetained.toLocaleString()}
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Diversity Improvement</p>
            <p className="text-2xl font-bold text-purple-600">
              +{socialMetrics.employment.diversityImprovement}%
            </p>
          </div>
          <div className="text-center">
            <p className="text-sm text-gray-600">Women in Leadership</p>
            <p className="text-2xl font-bold text-pink-600">
              {socialMetrics.employment.womenInLeadership}%
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <h5 className="font-semibold mb-3 flex items-center space-x-2">
          <Heart className="h-5 w-5 text-red-500" />
          <span>Community Investment</span>
        </h5>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">Total Investment</p>
            <p className="text-lg font-semibold">${socialMetrics.communityInvestment.totalValue}M</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Programs</p>
            <p className="text-lg font-semibold">{socialMetrics.communityInvestment.programs}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Beneficiaries</p>
            <p className="text-lg font-semibold">
              {socialMetrics.communityInvestment.beneficiaries.toLocaleString()}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Local Suppliers</p>
            <p className="text-lg font-semibold">{socialMetrics.communityInvestment.localSuppliers}%</p>
          </div>
        </div>
      </Card>
    </div>
  );

  const renderGovernanceMetrics = () => (
    <div className="space-y-6">
      <Card className="p-4">
        <h5 className="font-semibold mb-3 flex items-center space-x-2">
          <Shield className="h-5 w-5 text-purple-600" />
          <span>Board Composition</span>
        </h5>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">Independent Directors</p>
            <p className="text-lg font-semibold">{governanceMetrics.boardComposition.independentDirectors}%</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Gender Diversity</p>
            <p className="text-lg font-semibold">{governanceMetrics.boardComposition.genderDiversity}%</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Average Tenure</p>
            <p className="text-lg font-semibold">{governanceMetrics.boardComposition.averageTenure} years</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Expertise Alignment</p>
            <p className="text-lg font-semibold">{governanceMetrics.boardComposition.expertiseAlignment}%</p>
          </div>
        </div>
      </Card>

      <Card className="p-4">
        <h5 className="font-semibold mb-3">Risk Management</h5>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-600">Framework Score</p>
            <p className="text-lg font-semibold">{governanceMetrics.riskManagement.frameworkScore}%</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Controls Effectiveness</p>
            <p className="text-lg font-semibold">{governanceMetrics.riskManagement.controlsEffectiveness}%</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Incidents</p>
            <p className="text-lg font-semibold">{governanceMetrics.riskManagement.incidentsReported}</p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Mitigation Rate</p>
            <p className="text-lg font-semibold text-green-600">{governanceMetrics.riskManagement.mitigationRate}%</p>
          </div>
        </div>
      </Card>
    </div>
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
        <div>
          <div className="flex items-center space-x-2 mb-2">
            <Leaf className="h-6 w-6 text-green-500" />
            <h3 className="text-lg font-semibold">ESG Integration</h3>
            <Badge variant="outline" size="sm">
              <Award className="h-3 w-3 mr-1" />
              UNPRI Signatory
            </Badge>
          </div>
          <p className="text-gray-600">
            Sustainability metrics and impact measurement across operations
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-1 border border-gray-300 rounded-md text-sm"
          >
            {timeframes.map(tf => (
              <option key={tf.id} value={tf.id}>{tf.label}</option>
            ))}
          </select>

          <Button
            variant="outline"
            size="sm"
            onClick={() => onAction && onAction('refresh_esg_data')}
            className="flex items-center space-x-1"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Update</span>
          </Button>
        </div>
      </div>

      {/* ESG Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="p-4 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <div className="text-center">
            <h4 className="font-semibold text-green-900 mb-2">Overall ESG Score</h4>
            <div className="text-4xl font-bold text-green-600 mb-2">
              {esgOverview.overallScore}
            </div>
            <Badge variant="success" className="mb-2">Rating: {esgOverview.rating}</Badge>
            <div className="flex items-center justify-center space-x-1 text-sm">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-green-600">+{esgOverview.overallScore - esgOverview.previousScore} pts</span>
            </div>
          </div>
        </Card>

        {esgCategories.map((category) => {
          const categoryData = esgOverview.categories[category.id];
          const Icon = category.icon;
          
          return (
            <Card key={category.id} className="p-4">
              <div className="flex items-center space-x-2 mb-3">
                <Icon className={`h-5 w-5 ${category.textColor}`} />
                <h4 className="font-semibold">{category.label}</h4>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${getScoreColor(categoryData.score)} mb-1`}>
                  {categoryData.score}
                </div>
                <Badge variant="outline" size="sm" className="mb-2">
                  {categoryData.rating}
                </Badge>
                <div className="text-xs text-gray-600">
                  Target: {categoryData.target}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Category Selection */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {esgCategories.map((category) => {
            const Icon = category.icon;
            const isActive = selectedCategory === category.id;
            
            return (
              <button
                key={category.id}
                onClick={() => setSelectedCategory(category.id)}
                className={`
                  p-4 rounded-lg border-2 transition-all duration-200 text-left
                  ${isActive 
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                    : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }
                `}
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${category.color} bg-opacity-10`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h5 className="font-medium">{category.label}</h5>
                    <p className="text-sm text-gray-600">
                      Score: {esgOverview.categories[category.id].score}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Category-specific Metrics */}
      <Card className="min-h-[400px]">
        {selectedCategory === 'environmental' && renderEnvironmentalMetrics()}
        {selectedCategory === 'social' && renderSocialMetrics()}
        {selectedCategory === 'governance' && renderGovernanceMetrics()}
      </Card>

      {/* ESG Targets & Progress */}
      <Card className="p-6">
        <h4 className="font-semibold mb-4 flex items-center space-x-2">
          <Target className="h-5 w-5 text-blue-600" />
          <span>ESG Targets & Progress</span>
        </h4>

        <div className="space-y-4">
          {esgTargets.map((target, index) => (
            <div key={index} className="bg-gray-50 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center space-x-2">
                  {getStatusIcon(target.status)}
                  <h5 className="font-medium">{target.target}</h5>
                </div>
                <Badge 
                  variant={target.status === 'achieved' ? 'success' : 
                           target.status === 'ahead' ? 'success' : 'warning'}
                  size="sm"
                >
                  {target.status.replace('_', ' ').toUpperCase()}
                </Badge>
              </div>
              
              <div className="mb-2">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Progress</span>
                  <span className="font-semibold">{target.progress}%</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      target.status === 'achieved' ? 'bg-green-500' :
                      target.status === 'ahead' ? 'bg-green-400' : 'bg-blue-500'
                    }`}
                    style={{ width: `${Math.min(target.progress, 100)}%` }}
                  />
                </div>
              </div>
              
              <p className="text-sm text-gray-600">{target.milestone}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Action Items */}
      <Card className="p-4 bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <div className="flex items-center justify-between">
          <div>
            <h4 className="font-semibold text-green-900 mb-2">ESG Action Items</h4>
            <p className="text-sm text-green-800">
              Focus on environmental targets and maintain strong governance practices
            </p>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAction && onAction('export_esg_report')}
              className="flex items-center space-x-1"
            >
              <Download className="h-4 w-4" />
              <span>Export Report</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onAction && onAction('view_esg_details')}
              className="flex items-center space-x-1"
            >
              <Eye className="h-4 w-4" />
              <span>Details</span>
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ESGIntegration;
