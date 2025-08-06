import React from 'react';
import { CheckCircle, Clock, AlertTriangle, Loader2 } from 'lucide-react';
import { cn } from '../utils/cn';

/**
 * Enhanced Progress Indicator for Fintech UX
 * Provides clear visual feedback for multi-step processes
 * Follows accessibility guidelines and supports screen readers
 */
export default function ProgressIndicator({ 
  steps, 
  currentStep, 
  status = 'in-progress',
  showEstimatedTime = true,
  className = ''
}) {
  const getStepStatus = (stepIndex) => {
    if (stepIndex < currentStep) return 'completed';
    if (stepIndex === currentStep) return status;
    return 'pending';
  };

  const getStepIcon = (stepStatus, stepIndex) => {
    switch (stepStatus) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-success dark:text-green-400" />;
      case 'in-progress':
        return <Loader2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-spin" />;
      case 'error':
        return <AlertTriangle className="w-5 h-5 text-destructive dark:text-red-400" />;
      case 'pending':
      default:
        return (
          <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600 flex items-center justify-center">
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
              {stepIndex + 1}
            </span>
          </div>
        );
    }
  };

  const getConnectorClass = (stepIndex) => {
    const stepStatus = getStepStatus(stepIndex);
    return cn(
      'flex-1 h-0.5 mx-4',
      stepStatus === 'completed' 
        ? 'bg-green-600 dark:bg-green-400' 
        : 'bg-gray-200 dark:bg-gray-700'
    );
  };

  const totalEstimatedTime = showEstimatedTime 
    ? steps.reduce((total, step) => total + (step.estimatedMinutes || 0), 0)
    : 0;

  const completedTime = showEstimatedTime
    ? steps.slice(0, currentStep).reduce((total, step) => total + (step.estimatedMinutes || 0), 0)
    : 0;

  return (
    <div className={cn('w-full', className)} role="progressbar" aria-label="Assessment Progress">
      {/* Progress Header */}
      {showEstimatedTime && (
        <div className="flex items-center justify-between mb-6 text-sm text-gray-600 dark:text-gray-400">
          <span>
            Step {currentStep + 1} of {steps.length}
          </span>
          <span>
            {completedTime}m / {totalEstimatedTime}m estimated
          </span>
        </div>
      )}

      {/* Progress Bar */}
      <div className="relative mb-8">
        <div className="flex items-center">
          {steps.map((step, index) => {
            const stepStatus = getStepStatus(index);
            const isLast = index === steps.length - 1;

            return (
              <React.Fragment key={step.id || index}>
                {/* Step Circle */}
                <div className="relative flex flex-col items-center">
                  <div 
                    className={cn(
                      'w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300',
                      stepStatus === 'completed' && 'bg-green-50 dark:bg-green-900/20 border-green-600 dark:border-green-400',
                      stepStatus === 'in-progress' && 'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-600 dark:border-indigo-400',
                      stepStatus === 'error' && 'bg-red-50 dark:bg-red-900/20 border-red-600 dark:border-red-400',
                      stepStatus === 'pending' && 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600'
                    )}
                  >
                    {getStepIcon(stepStatus, index)}
                  </div>
                  
                  {/* Step Label */}
                  <div className="absolute top-12 text-center min-w-max">
                    <div 
                      className={cn(
                        'text-xs font-medium transition-colors',
                        stepStatus === 'completed' && 'text-green-700 dark:text-green-400',
                        stepStatus === 'in-progress' && 'text-indigo-700 dark:text-indigo-400',
                        stepStatus === 'error' && 'text-red-700 dark:text-red-400',
                        stepStatus === 'pending' && 'text-gray-500 dark:text-gray-400'
                      )}
                    >
                      {step.title}
                    </div>
                    {step.estimatedMinutes && showEstimatedTime && (
                      <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        ~{step.estimatedMinutes}m
                      </div>
                    )}
                  </div>
                </div>

                {/* Connector Line */}
                {!isLast && (
                  <div className={getConnectorClass(index)} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Current Step Details */}
      {steps[currentStep] && (
        <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
          <div className="flex items-start justify-between">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100">
                {steps[currentStep].title}
              </h4>
              {steps[currentStep].description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  {steps[currentStep].description}
                </p>
              )}
              {steps[currentStep].requirements && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                    Required Information:
                  </p>
                  <ul className="mt-1 text-sm text-gray-600 dark:text-gray-400 space-y-1">
                    {steps[currentStep].requirements.map((req, reqIndex) => (
                      <li key={reqIndex} className="flex items-center">
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full mr-2" />
                        {req}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {status === 'in-progress' && (
              <div className="flex items-center text-indigo-600 dark:text-indigo-400">
                <Clock className="w-4 h-4 mr-1" />
                <span className="text-sm">In Progress</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// Predefined step configurations for common fintech processes
export const ASSESSMENT_STEPS = [
  {
    id: 'financial',
    title: 'Financial Review',
    description: 'Evaluate financial statements, audit quality, and reporting systems',
    estimatedMinutes: 15,
    requirements: [
      'Latest audited financial statements',
      'Management reports and KPI dashboards',
      'Cash flow projections'
    ]
  },
  {
    id: 'operational',
    title: 'Operational Assessment',
    description: 'Review operational processes, systems, and efficiency metrics',
    estimatedMinutes: 12,
    requirements: [
      'Process documentation',
      'Technology system overview',
      'Operational metrics and benchmarks'
    ]
  },
  {
    id: 'legal',
    title: 'Legal & Compliance',
    description: 'Examine legal structure, contracts, and regulatory compliance',
    estimatedMinutes: 10,
    requirements: [
      'Corporate structure charts',
      'Material contracts summary',
      'Compliance certifications'
    ]
  },
  {
    id: 'commercial',
    title: 'Commercial Analysis',
    description: 'Assess market position, customer base, and growth prospects',
    estimatedMinutes: 8,
    requirements: [
      'Market analysis and positioning',
      'Customer concentration data',
      'Competitive landscape overview'
    ]
  },
  {
    id: 'management',
    title: 'Management Team',
    description: 'Evaluate leadership capabilities and succession planning',
    estimatedMinutes: 10,
    requirements: [
      'Management team profiles',
      'Succession planning documentation',
      'Governance structure overview'
    ]
  }
];
