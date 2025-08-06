import React from 'react';
import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle, Info } from 'lucide-react';
import { cn } from '../utils/cn';

/**
 * Fintech-grade Data Visualization Components
 * Designed for financial services with accessibility and compliance in mind
 */

// Risk Level Indicator with clear visual hierarchy
export function RiskIndicator({ level, score, className = '' }) {
  const getRiskConfig = (riskLevel) => {
    switch (riskLevel) {
      case 'low':
        return {
          color: 'text-green-700 dark:text-green-400',
          bgColor: 'bg-green-50 dark:bg-green-900/20',
          borderColor: 'border-green-200 dark:border-green-800',
          icon: CheckCircle,
          label: 'Low Risk'
        };
      case 'medium':
        return {
          color: 'text-yellow-700 dark:text-yellow-400',
          bgColor: 'bg-yellow-50 dark:bg-yellow-900/20',
          borderColor: 'border-yellow-200 dark:border-yellow-800',
          icon: Minus,
          label: 'Medium Risk'
        };
      case 'high':
        return {
          color: 'text-red-700 dark:text-red-400',
          bgColor: 'bg-red-50 dark:bg-red-900/20',
          borderColor: 'border-red-200 dark:border-red-800',
          icon: AlertTriangle,
          label: 'High Risk'
        };
      default:
        return {
          color: 'text-gray-700 dark:text-gray-400',
          bgColor: 'bg-gray-50 dark:bg-gray-900/20',
          borderColor: 'border-gray-200 dark:border-gray-800',
          icon: Info,
          label: 'Unknown'
        };
    }
  };

  const config = getRiskConfig(level);
  const Icon = config.icon;

  return (
    <div className={cn(
      'inline-flex items-center px-3 py-2 rounded-lg border text-sm font-medium',
      config.color,
      config.bgColor,
      config.borderColor,
      className
    )}>
      <Icon className="w-4 h-4 mr-2" />
      <span>{config.label}</span>
      {score !== undefined && (
        <span className="ml-2 px-2 py-0.5 bg-white dark:bg-gray-800 rounded text-xs font-mono">
          {score}%
        </span>
      )}
    </div>
  );
}

// Readiness Score Gauge with financial precision
export function ReadinessGauge({ score, size = 'md', showLabel = true, className = '' }) {
  const sizeConfig = {
    sm: { width: 80, height: 80, strokeWidth: 8, fontSize: 'text-lg' },
    md: { width: 120, height: 120, strokeWidth: 12, fontSize: 'text-2xl' },
    lg: { width: 160, height: 160, strokeWidth: 16, fontSize: 'text-4xl' }
  };

  const config = sizeConfig[size];
  const radius = (config.width - config.strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (score / 100) * circumference;

  const getScoreColor = (score) => {
    if (score >= 80) return '#10B981'; // green-500
    if (score >= 60) return '#3B82F6'; // blue-500
    if (score >= 40) return '#F59E0B'; // amber-500
    return '#EF4444'; // red-500
  };

  const getScoreLabel = (score) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    if (score >= 40) return 'Fair';
    return 'Needs Work';
  };

  return (
    <div className={cn('flex flex-col items-center', className)}>
      <div className="relative">
        <svg width={config.width} height={config.height} className="transform -rotate-90">
          {/* Background circle */}
          <circle
            cx={config.width / 2}
            cy={config.height / 2}
            r={radius}
            stroke="#E5E7EB"
            strokeWidth={config.strokeWidth}
            fill="transparent"
            className="dark:stroke-gray-700"
          />
          {/* Progress circle */}
          <circle
            cx={config.width / 2}
            cy={config.height / 2}
            r={radius}
            stroke={getScoreColor(score)}
            strokeWidth={config.strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        
        {/* Score display */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={cn('font-bold text-gray-900 dark:text-white', config.fontSize)}>
            {score}%
          </span>
          {showLabel && (
            <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">
              {getScoreLabel(score)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// Trend Indicator for financial metrics
export function TrendIndicator({ 
  value, 
  previousValue, 
  format = 'number',
  precision = 1,
  showPercentage = true,
  className = '' 
}) {
  const change = value - previousValue;
  const percentageChange = previousValue !== 0 ? (change / previousValue) * 100 : 0;
  
  const isPositive = change > 0;
  const isNeutral = change === 0;
  
  const formatValue = (val) => {
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
        }).format(val);
      case 'percentage':
        return `${val.toFixed(precision)}%`;
      default:
        return val.toLocaleString('en-US', {
          minimumFractionDigits: precision,
          maximumFractionDigits: precision
        });
    }
  };

  const TrendIcon = isNeutral ? Minus : isPositive ? TrendingUp : TrendingDown;
  
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <span className="font-medium text-gray-900 dark:text-white">
        {formatValue(value)}
      </span>
      
      <div className={cn(
        'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium',
        isPositive && 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400',
        isNeutral && 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400',
        !isPositive && !isNeutral && 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      )}>
        <TrendIcon className="w-3 h-3" />
        {showPercentage && !isNeutral && (
          <span>{Math.abs(percentageChange).toFixed(1)}%</span>
        )}
        {isNeutral && <span>No change</span>}
      </div>
    </div>
  );
}

// Multi-dimensional Score Breakdown
export function ScoreBreakdown({ scores, maxScore = 100, className = '' }) {
  const totalPossible = Object.keys(scores).length * maxScore;
  const totalActual = Object.values(scores).reduce((sum, score) => sum + score, 0);
  const overallPercentage = Math.round((totalActual / totalPossible) * 100);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Overall Score */}
      <div className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700">
        <span className="font-medium text-gray-900 dark:text-white">Overall Readiness</span>
        <div className="flex items-center gap-2">
          <span className="text-2xl font-bold text-gray-900 dark:text-white">
            {overallPercentage}%
          </span>
          <RiskIndicator 
            level={overallPercentage >= 80 ? 'low' : overallPercentage >= 60 ? 'medium' : 'high'}
          />
        </div>
      </div>

      {/* Individual Scores */}
      <div className="grid gap-3">
        {Object.entries(scores).map(([category, score]) => {
          const percentage = Math.round((score / maxScore) * 100);
          const barColor = percentage >= 80 ? 'bg-green-500' : 
                          percentage >= 60 ? 'bg-blue-500' : 
                          percentage >= 40 ? 'bg-yellow-500' : 'bg-red-500';
          
          return (
            <div key={category} className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-700 dark:text-gray-300 capitalize">
                  {category.replace(/_/g, ' ')}
                </span>
                <span className="font-mono text-gray-900 dark:text-white">
                  {percentage}%
                </span>
              </div>
              <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={cn('h-full transition-all duration-1000 ease-out', barColor)}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// Key Metrics Dashboard Card
export function MetricCard({ 
  title, 
  value, 
  previousValue,
  format = 'number',
  icon: Icon,
  trend = 'neutral',
  precision = 1,
  className = ''
}) {
  const trendConfig = {
    up: { color: 'text-success dark:text-green-400', bg: 'bg-green-50 dark:bg-green-900/20' },
    down: { color: 'text-destructive dark:text-red-400', bg: 'bg-red-50 dark:bg-red-900/20' },
    neutral: { color: 'text-gray-600 dark:text-gray-400', bg: 'bg-gray-50 dark:bg-gray-900/20' }
  };

  return (
    <div className={cn(
      'p-6 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800',
      className
    )}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-medium text-gray-600 dark:text-gray-400 uppercase tracking-wide">
          {title}
        </h3>
        {Icon && (
          <div className={cn('p-2 rounded-lg', trendConfig[trend].bg)}>
            <Icon className={cn('w-5 h-5', trendConfig[trend].color)} />
          </div>
        )}
      </div>
      
      <div className="space-y-2">
        <TrendIndicator 
          value={value}
          previousValue={previousValue || value}
          format={format}
          precision={precision}
          className="text-2xl"
        />
        
        {previousValue && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            vs. previous period
          </p>
        )}
      </div>
    </div>
  );
}

// Export all components
const DataVisualization = {
  RiskIndicator,
  ReadinessGauge,
  TrendIndicator,
  ScoreBreakdown,
  MetricCard
};

export default DataVisualization;
