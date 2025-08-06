import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import Button from '../ui/Button';
import { 
  AlertTriangle, 
  TrendingUp,
  Target,
  DollarSign,
  Clock,
  Users,
  Shield
} from 'lucide-react';
import { cn } from '../../utils/cn';

const RISK_CATEGORIES = {
  financial: {
    name: 'Financial Risk',
    icon: DollarSign,
    color: 'text-primary',
    bgColor: 'bg-blue-50 dark:bg-blue-950',
    borderColor: 'border-blue-200 dark:border-blue-800'
  },
  operational: {
    name: 'Operational Risk',
    icon: Target,
    color: 'text-success',
    bgColor: 'bg-green-50 dark:bg-green-950',
    borderColor: 'border-green-200 dark:border-green-800'
  },
  market: {
    name: 'Market Risk',
    icon: TrendingUp,
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 dark:bg-purple-950',
    borderColor: 'border-purple-200 dark:border-purple-800'
  },
  legal: {
    name: 'Legal/Regulatory Risk',
    icon: Shield,
    color: 'text-orange-600',
    bgColor: 'bg-orange-50 dark:bg-orange-950',
    borderColor: 'border-orange-200 dark:border-orange-800'
  },
  management: {
    name: 'Management Risk',
    icon: Users,
    color: 'text-destructive',
    bgColor: 'bg-red-50 dark:bg-red-950',
    borderColor: 'border-red-200 dark:border-red-800'
  }
};

const RISK_LEVELS = {
  low: { label: 'Low', color: 'bg-green-100 text-green-800 border-green-300', score: 1 },
  medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-800 border-yellow-300', score: 2 },
  high: { label: 'High', color: 'bg-red-100 text-red-800 border-red-300', score: 3 },
  critical: { label: 'Critical', color: 'bg-red-200 text-red-900 border-red-400', score: 4 }
};

export default function RiskAssessment({ dealId, onUpdate, readonly = false }) {
  const [risks, setRisks] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [riskSummary, setRiskSummary] = useState({});

  useEffect(() => {
    loadRisks();
  }, [dealId]);

  useEffect(() => {
    calculateRiskSummary();
  }, [risks]);

  const loadRisks = () => {
    // Simulate loading risks from API
    const sampleRisks = [
      {
        id: 1,
        title: 'Customer Concentration Risk',
        description: 'Top 3 customers represent 65% of revenue, creating dependency risk',
        category: 'commercial',
        level: 'high',
        impact: 'High revenue loss if key customers are lost',
        probability: 'Medium',
        mitigation: 'Diversify customer base, strengthen contracts',
        owner: 'Commercial DD Team',
        status: 'identified',
        dueDate: '2024-08-20',
        createdAt: '2024-08-01'
      },
      {
        id: 2,
        title: 'EBITDA Quality Concerns',
        description: 'One-time items and non-recurring revenue adjustments',
        category: 'financial',
        level: 'medium',
        impact: 'Adjusted EBITDA may be overstated by 15-20%',
        probability: 'High',
        mitigation: 'Quality of earnings analysis, normalize adjustments',
        owner: 'Financial DD Team',
        status: 'mitigating',
        dueDate: '2024-08-15',
        createdAt: '2024-07-28'
      },
      {
        id: 3,
        title: 'Key Person Dependency',
        description: 'Founder/CEO critical to operations and customer relationships',
        category: 'management',
        level: 'high',
        impact: 'Operational disruption if key person leaves',
        probability: 'Low',
        mitigation: 'Retention agreement, management development plan',
        owner: 'Management Team',
        status: 'resolved',
        dueDate: '2024-08-10',
        createdAt: '2024-07-25'
      },
      {
        id: 4,
        title: 'Regulatory Changes',
        description: 'Pending industry regulations may impact business model',
        category: 'legal',
        level: 'medium',
        impact: 'Potential compliance costs and operational changes',
        probability: 'Medium',
        mitigation: 'Monitor regulatory developments, prepare compliance plan',
        owner: 'Legal Team',
        status: 'monitoring',
        dueDate: '2024-09-01',
        createdAt: '2024-08-02'
      }
    ];
    setRisks(sampleRisks);
  };

  const calculateRiskSummary = useCallback(() => {
    const summary = {
      total: risks.length,
      byLevel: {},
      byCategory: {},
      avgScore: 0
    };

    risks.forEach(risk => {
      // Count by level
      summary.byLevel[risk.level] = (summary.byLevel[risk.level] || 0) + 1;
      
      // Count by category
      summary.byCategory[risk.category] = (summary.byCategory[risk.category] || 0) + 1;
    });

    // Calculate average risk score
    const totalScore = risks.reduce((sum, risk) => sum + RISK_LEVELS[risk.level].score, 0);
    summary.avgScore = risks.length > 0 ? (totalScore / risks.length).toFixed(1) : 0;

    setRiskSummary(summary);
  }, [risks]);

  const updateRiskStatus = (riskId, newStatus) => {
    if (readonly) return;

    setRisks(prev => prev.map(risk => 
      risk.id === riskId ? { ...risk, status: newStatus } : risk
    ));

    onUpdate?.({
      type: 'risk_status_updated',
      riskId,
      status: newStatus
    });
  };

  const filteredRisks = risks.filter(risk => 
    selectedCategory === 'all' || risk.category === selectedCategory
  );

  const getStatusBadge = (status) => {
    const statusConfig = {
      identified: { label: 'Identified', color: 'bg-gray-100 text-gray-800' },
      mitigating: { label: 'Mitigating', color: 'bg-yellow-100 text-yellow-800' },
      monitoring: { label: 'Monitoring', color: 'bg-blue-100 text-blue-800' },
      resolved: { label: 'Resolved', color: 'bg-green-100 text-green-800' }
    };
    
    return statusConfig[status] || statusConfig.identified;
  };

  return (
    <div className="space-y-6">
      {/* Risk Summary Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Risks</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{riskSummary.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-destructive" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">High/Critical</p>
                <p className="text-2xl font-bold text-destructive">
                  {(riskSummary.byLevel?.high || 0) + (riskSummary.byLevel?.critical || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-primary" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Avg Risk Score</p>
                <p className="text-2xl font-bold text-primary">{riskSummary.avgScore}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-success" />
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Resolved</p>
                <p className="text-2xl font-bold text-success">
                  {risks.filter(r => r.status === 'resolved').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Category Filter */}
      <Card>
        <CardHeader>
          <CardTitle>Risk Assessment</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2 mb-6">
            <Button
              variant={selectedCategory === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory('all')}
            >
              All Risks
            </Button>
            {Object.entries(RISK_CATEGORIES).map(([key, category]) => {
              const Icon = category.icon;
              return (
                <Button
                  key={key}
                  variant={selectedCategory === key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(key)}
                  className="flex items-center space-x-1"
                >
                  <Icon className="h-4 w-4" />
                  <span>{category.name}</span>
                </Button>
              );
            })}
          </div>

          {/* Risk List */}
          <div className="space-y-4">
            {filteredRisks.map(risk => {
              const category = RISK_CATEGORIES[risk.category];
              const level = RISK_LEVELS[risk.level];
              const status = getStatusBadge(risk.status);
              const Icon = category.icon;

              return (
                <div 
                  key={risk.id}
                  className={cn(
                    'border rounded-lg p-4 space-y-3',
                    category.borderColor,
                    category.bgColor
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <Icon className={cn('h-5 w-5 mt-0.5', category.color)} />
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-white">{risk.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{risk.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={level.color}>{level.label}</Badge>
                      <Badge className={status.color}>{status.label}</Badge>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">Impact</p>
                      <p className="text-gray-600 dark:text-gray-400">{risk.impact}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">Probability</p>
                      <p className="text-gray-600 dark:text-gray-400">{risk.probability}</p>
                    </div>
                    <div>
                      <p className="font-medium text-gray-700 dark:text-gray-300">Owner</p>
                      <p className="text-gray-600 dark:text-gray-400">{risk.owner}</p>
                    </div>
                  </div>

                  <div>
                    <p className="font-medium text-gray-700 dark:text-gray-300 text-sm">Mitigation Strategy</p>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">{risk.mitigation}</p>
                  </div>

                  {!readonly && (
                    <div className="flex items-center space-x-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => updateRiskStatus(risk.id, 'mitigating')}
                        disabled={risk.status === 'mitigating'}
                      >
                        Start Mitigation
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => updateRiskStatus(risk.id, 'resolved')}
                        disabled={risk.status === 'resolved'}
                      >
                        Mark Resolved
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
