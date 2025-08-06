/**
 * Institutional Demo Component
 * Demo script to showcase the Enterprise-grade components
 */

import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';

const InstitutionalDemo = ({ onStartDemo, onEndDemo }) => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [demoData, setDemoData] = useState({});

  const demoSteps = [
    {
      title: 'Enterprise DCF Engine',
      description: 'Advanced multi-stage DCF modeling with institutional accuracy',
      component: 'dcf',
      duration: 5000,
      highlights: [
        'Multi-stage growth modeling',
        'Advanced WACC calculations',
        'Terminal value optimization',
        'Sensitivity analysis'
      ]
    },
    {
      title: 'Monte Carlo Risk Analytics',
      description: '10,000+ scenario simulation with VaR calculations',
      component: 'risk',
      duration: 7000,
      highlights: [
        '10K+ Monte Carlo scenarios',
        'Value at Risk (VaR) calculations',
        'ESG factor integration',
        'Stress testing capabilities'
      ]
    },
    {
      title: 'Real-Time Market Intelligence',
      description: 'Live market data with AI-powered insights',
      component: 'market',
      duration: 6000,
      highlights: [
        'Bloomberg/FactSet integration',
        'Real-time comparable analysis',
        'AI-powered insights',
        'Market sentiment tracking'
      ]
    },
    {
      title: 'Enterprise LBO Suite',
      description: 'Comprehensive leveraged buyout modeling',
      component: 'lbo',
      duration: 8000,
      highlights: [
        'Sources & uses analysis',
        'Multi-tranche debt structure',
        'Covenant tracking',
        'IRR waterfall analysis'
      ]
    }
  ];

  const startDemo = () => {
    setIsRunning(true);
    setCurrentStep(0);
    onStartDemo();
  };

  const endDemo = () => {
    setIsRunning(false);
    setCurrentStep(0);
    onEndDemo();
  };

  useEffect(() => {
    if (!isRunning) return;

    const timer = setTimeout(() => {
      if (currentStep < demoSteps.length - 1) {
        setCurrentStep(prev => prev + 1);
      } else {
        endDemo();
      }
    }, demoSteps[currentStep]?.duration || 5000);

    return () => clearTimeout(timer);
  }, [isRunning, currentStep, demoSteps]);

  // Generate realistic demo data
  useEffect(() => {
    if (isRunning) {
      const step = demoSteps[currentStep];
      const baseData = {
        timestamp: new Date(),
        step: currentStep + 1,
        totalSteps: demoSteps.length,
        component: step?.component
      };

      switch (step?.component) {
        case 'dcf':
          setDemoData({
            ...baseData,
            dcfValue: 2.8e9,
            wacc: 0.115,
            terminalValue: 1.9e9,
            pv: 0.9e9,
            growthStages: [
              { year: 1, growth: 0.15, revenue: 1.2e9 },
              { year: 2, growth: 0.12, revenue: 1.35e9 },
              { year: 3, growth: 0.10, revenue: 1.48e9 }
            ]
          });
          break;
        case 'risk':
          setDemoData({
            ...baseData,
            monteCarloResults: {
              scenarios: 10000,
              var95: 2.1e9,
              var99: 1.8e9,
              expectedValue: 2.65e9,
              probability: 0.85
            },
            esgScore: 8.2,
            riskFactors: ['Interest rate sensitivity', 'Market volatility']
          });
          break;
        case 'market':
          setDemoData({
            ...baseData,
            marketData: {
              sentiment: 'Positive',
              volatility: 0.18,
              peerMultiples: { median: 8.5, mean: 9.1 },
              marketCap: 45e9
            },
            aiInsights: [
              'Market timing is favorable for healthcare transactions',
              'Regulatory environment shows positive trends',
              'Peer valuations suggest upside potential'
            ]
          });
          break;
        case 'lbo':
          setDemoData({
            ...baseData,
            lboResults: {
              equityIRR: 0.224,
              moic: 2.8,
              leverage: 4.2,
              debtPaydown: 0.65
            },
            debtStructure: [
              { tranche: 'Senior Credit', amount: 1.2e9, rate: 0.045 },
              { tranche: 'Sub Debt', amount: 0.8e9, rate: 0.095 }
            ]
          });
          break;
        default:
          break;
      }
    }
  }, [isRunning, currentStep]);

  if (!isRunning && currentStep === 0) {
    return (
      <div className="bg-gradient-to-br from-blue-600 to-purple-700 text-white rounded-xl p-8 text-center">
        <div className="mb-6">
          <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🚀</span>
          </div>
          <h2 className="text-2xl font-bold mb-2">Institutional Suite Demo</h2>
          <p className="text-blue-100">
            Experience enterprise-grade financial modeling capabilities in action
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          {demoSteps.map((step, index) => (
            <div key={index} className="bg-white/10 rounded-lg p-4 text-left">
              <h3 className="font-semibold mb-2">{step.title}</h3>
              <p className="text-sm text-blue-100 mb-3">{step.description}</p>
              <ul className="text-xs space-y-1">
                {step.highlights.map((highlight, i) => (
                  <li key={i} className="flex items-center">
                    <div className="w-1 h-1 bg-blue-300 rounded-full mr-2"></div>
                    {highlight}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <button
          onClick={startDemo}
          className="bg-white text-primary px-8 py-3 rounded-lg font-semibold hover:bg-primary/5 transition-colors"
        >
          Start Interactive Demo
        </button>
      </div>
    );
  }

  if (isRunning) {
    const step = demoSteps[currentStep];
    const progress = ((currentStep + 1) / demoSteps.length) * 100;

    return (
      <div className="bg-white rounded-xl border border-border p-8">
        {/* Demo Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-2xl font-bold text-foreground">{step.title}</h2>
              <p className="text-muted-foreground">{step.description}</p>
            </div>
            <button
              onClick={endDemo}
              className="px-4 py-2 text-muted-foreground hover:text-foreground border border-border rounded-lg"
            >
              End Demo
            </button>
          </div>
          
          {/* Progress Bar */}
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-blue-600 h-2 rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-sm text-muted-foreground mt-2">
            <span>Step {currentStep + 1} of {demoSteps.length}</span>
            <span>{Math.round(progress)}% Complete</span>
          </div>
        </div>

        {/* Demo Content */}
        <div className="space-y-6">
          {/* Key Highlights */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">Key Features</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {step.highlights.map((highlight, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 bg-primary/5 rounded-lg">
                  <div className="w-2 h-2 bg-primary/50 rounded-full"></div>
                  <span className="text-foreground">{highlight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Live Demo Data */}
          <div>
            <h3 className="text-lg font-semibold text-foreground mb-3">Live Results</h3>
            <div className="bg-muted/50 rounded-lg p-6">
              <pre className="text-sm text-foreground overflow-x-auto">
                {JSON.stringify(demoData, null, 2)}
              </pre>
            </div>
          </div>

          {/* Component Preview */}
          <div className="bg-gradient-to-r from-gray-100 to-gray-200 rounded-lg p-8 text-center">
            <div className="animate-pulse">
              <div className="w-full h-40 bg-white rounded-lg shadow-sm flex items-center justify-center">
                <div className="text-center">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-2xl">
                      {step.component === 'dcf' && '📊'}
                      {step.component === 'risk' && '⚠️'}
                      {step.component === 'market' && '🌐'}
                      {step.component === 'lbo' && '🏦'}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    {step.title} Component Active
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-success/5 border border-success/20 rounded-xl p-8 text-center">
      <div className="w-16 h-16 bg-success/10 rounded-full flex items-center justify-center mx-auto mb-4">
        <span className="text-2xl">✅</span>
      </div>
      <h2 className="text-2xl font-bold text-green-900 mb-2">Demo Complete!</h2>
      <p className="text-success mb-6">
        You've experienced all four enterprise-grade components
      </p>
      <button
        onClick={startDemo}
        className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
      >
        Run Demo Again
      </button>
    </div>
  );
};

InstitutionalDemo.propTypes = {
  onStartDemo: PropTypes.func,
  onEndDemo: PropTypes.func
};

InstitutionalDemo.defaultProps = {
  onStartDemo: () => {},
  onEndDemo: () => {}
};

export default InstitutionalDemo;
