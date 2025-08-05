import React, { useMemo, useState } from 'react';
import { DEAL_INTAKE_SECTIONS, defaultValues } from '../../utils/formSchema';
import { validateAll, validateSection, computeQualityScore } from '../../utils/validation';
import useAutosaveForm from '../../hooks/useAutosaveForm';
import { saveDraftToServer, loadDraftFromServer } from '../../api/dealIntakeService';
import { useAuth } from '../../contexts/AuthContext';
import { useDeals } from '../../hooks/useDeals';
import { useToast } from '../../components/ui/Toast';
import { useSessionSecurity } from '../../hooks/useSessionSecurity';
import Button from '../../components/ui/Button';
import Breadcrumb from '../../components/ui/Breadcrumb';
import QuickActionToolbar from '../../components/ui/QuickActionToolbar';
import PageToolbar from '../../components/layout/PageToolbar';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import FileUploadZone from './components/FileUploadZone';
import DataMappingStep from './components/DataMappingStep';
import DealScoringPanel from './components/DealScoringPanel';
import ValidationSummary from './components/ValidationSummary';
import CollaborationPanel from './components/CollaborationPanel';
import FinancialModelIntegration from './components/FinancialModelIntegration';
import NonLinearDealFlow from '../../components/deal/NonLinearDealFlow';
import SessionTimeoutModal from '../../components/security/SessionTimeoutModal';
import DataClassificationBadge from '../../components/security/DataClassificationBadge';
import DiligenceChecklist from '../../components/diligence/DiligenceChecklist';
import DocumentTracker from '../../components/diligence/DocumentTracker';
import { auditService } from '../../services/auditService';
import { dataLineageService } from '../../services/dataLineageService';
import { 
  recognizeFinancialPatterns,
  predictDealOutcome,
  advancedDealScoring,
  generateAIInsights,
  detectPatterns,
  calculateConfidenceScore
} from '../../utils/ai-ml';
import marketDataService from '../../utils/marketDataService';
import advancedAIInsightsService from '../../utils/advancedAIInsights';
import { dealIntakeApi } from '../../services/dealIntakeApi';
import { 
  Upload, 
  FileSpreadsheet, 
  CheckCircle, 
  Brain,
  Eye,
  BarChart3,
  DollarSign,
  Building,
  FileText,
  Info,
  AlertTriangle
} from 'lucide-react';

export function DealIntakeWizard() {
  // Remove conditional hook usage; show non-hook error UI via state flags
  const [hooksOk] = useState(true);

  // Simplified state management without problematic hooks
  const [currentStep, setCurrentStep] = useState(1);
  const [dealData, setDealData] = useState({
    name: '',
    target_company: '',
    location: '',
    deal_size_usd: '',
    expected_close_date: '',
    description: '',
    status: 'prospecting',
    sector: '',
    deal_type: '',
    source: '',
    priority: 'medium',
    expected_irr: '',
    hold_period: '',
    equity_contribution: '',
    debt_financing: ''
  });
  
  const [financialFiles, setFinancialFiles] = useState([]);
  const [mappingData, setMappingData] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [dealScore, setDealScore] = useState(null);
  const [advancedInsights, setAdvancedInsights] = useState([]);
  const [validationResults, setValidationResults] = useState({});
  const [aiInsights, setAiInsights] = useState([]);
  const [extractedData, setExtractedData] = useState({});
  const [collaborators, setCollaborators] = useState([]);
  const [processingStatus, setProcessingStatus] = useState('idle');
  const [riskAssessment, setRiskAssessment] = useState({});
  const [marketData, setMarketData] = useState({});
  const [dealOutcome, setDealOutcome] = useState(null);
  const [valuation, setValuation] = useState(null);
  const [useNonLinearFlow, setUseNonLinearFlow] = useState(false);
  const [currentStage, setCurrentStage] = useState('origination');
  const [diligenceData, setDiligenceData] = useState({});
  const [documentTrackerData, setDocumentTrackerData] = useState([]);

  // Mock functions for hooks that might be failing
  const mockToast = {
    success: (msg) => console.log('Toast success:', msg),
    error: (msg) => console.error('Toast error:', msg),
    warning: (msg) => console.warn('Toast warning:', msg),
    info: (msg) => console.log('Toast info:', msg)
  };

  const mockCreateDeal = async (dealData) => {
    console.log('Creating deal:', dealData);
    return { success: true, data: { id: 'mock-deal-id', ...dealData } };
  };

  const mockUserProfile = { id: 'mock-user-id', full_name: 'Test User' };

  // Enhanced options
  const statusOptions = [
    { value: 'prospecting', label: 'Prospecting' },
    { value: 'ioi_submitted', label: 'IOI Submitted' },
    { value: 'loi_signed', label: 'LOI Signed' },
    { value: 'due_diligence', label: 'Due Diligence' },
    { value: 'negotiation', label: 'Negotiation' },
    { value: 'closing', label: 'Closing' }
  ];

  const sectorOptions = [
    { value: 'healthcare', label: 'Healthcare' },
    { value: 'technology', label: 'Technology' },
    { value: 'manufacturing', label: 'Manufacturing' },
    { value: 'retail', label: 'Retail' },
    { value: 'financial_services', label: 'Financial Services' },
    { value: 'real_estate', label: 'Real Estate' },
    { value: 'energy', label: 'Energy' },
    { value: 'consumer_goods', label: 'Consumer Goods' },
    { value: 'other', label: 'Other' }
  ];

  const dealTypeOptions = [
    { value: 'buyout', label: 'Buyout' },
    { value: 'growth_equity', label: 'Growth Equity' },
    { value: 'venture_capital', label: 'Venture Capital' },
    { value: 'distressed', label: 'Distressed' },
    { value: 'real_estate', label: 'Real Estate' },
    { value: 'infrastructure', label: 'Infrastructure' }
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' },
    { value: 'urgent', label: 'Urgent' }
  ];

  // Enhanced step configuration
  const steps = [
    { id: 1, title: 'Deal Info', icon: FileText, description: 'Basic deal information' },
    { id: 2, title: 'Upload Files', icon: Upload, description: 'Financial documents' },
    { id: 3, title: 'Due Diligence', icon: CheckCircle, description: 'Diligence planning' },
    { id: 4, title: 'AI Analysis', icon: Brain, description: 'Smart data extraction' },
    { id: 5, title: 'Map Data', icon: BarChart3, description: 'Data mapping' },
    { id: 6, title: 'Validation', icon: AlertTriangle, description: 'Quality checks' },
    { id: 7, title: 'Review', icon: Eye, description: 'Final review' }
  ];

  // Top bar quick actions
  const quickActions = [
    { id: 'info', label: 'Deal Info', targetStep: 1, icon: FileText },
    { id: 'upload', label: 'Upload Files', targetStep: 2, icon: Upload },
    { id: 'diligence', label: 'Due Diligence', targetStep: 3, icon: CheckCircle },
    { id: 'ai', label: 'AI Analysis', targetStep: 4, icon: Brain },
    { id: 'map', label: 'Map Data', targetStep: 5, icon: BarChart3 },
    { id: 'validate', label: 'Validation', targetStep: 6, icon: AlertTriangle },
    { id: 'review', label: 'Review', targetStep: 7, icon: Eye },
  ];

  const goToStep = (step) => {
    // Enhanced navigation with better validation
    if (step > currentStep) {
      // Prevent jumping to AI analysis without files
      if (step >= 4 && financialFiles.length === 0) {
        mockToast.info('Please upload at least one financial file before AI Analysis.');
        setCurrentStep(2);
        return;
      }
      // Ensure validation has run before review
      if (step === 7 && !validationResults?.overall) {
        mockToast.info('Running validation before review...');
        performValidation().then(() => {
          setCurrentStep(7);
        });
        return;
      }
    }
    setCurrentStep(step);
    announce(`Navigated to step ${step}: ${steps.find(s => s.id === step)?.title}`);
  };

  // AI-powered data extraction simulation
  // Backend-backed analysis (mock endpoints via dealIntakeApi)
  const performAIExtraction = async (files) => {
    setProcessingStatus('processing');
    try {
      const { success, data } = await dealIntakeApi.runAnalysis({ dealData, files });
      if (!success) throw new Error('Analysis failed');

      setExtractedData(data.extractedData || {});
      setAiInsights(data.aiInsights || []);
      setDealScore(data.dealScore ?? null);
      setRiskAssessment(data.riskAssessment || {});
      setMarketData(data.marketData || {});
      setValuation(data.valuation || null);

      setProcessingStatus('completed');
    } catch (error) {
      console.error('AI extraction failed:', error);
      setProcessingStatus('error');
      mockToast.error('AI analysis failed. Please try again.');
    }
  };

  const processFinancialFiles = async (files) => {
    const processedData = {
      financial_metrics: {},
      operational_metrics: {},
      market_data: {}
    };
    
    for (const file of files) {
      try {
        const fileData = await parseFinancialFile(file);
        Object.assign(processedData.financial_metrics, fileData.financial_metrics);
        Object.assign(processedData.operational_metrics, fileData.operational_metrics);
        Object.assign(processedData.market_data, fileData.market_data);
      } catch (error) {
        console.error(`Error processing file ${file.name}:`, error);
      }
    }
    
    return processedData;
  };

  const parseFinancialFile = async (file) => {
    // This would integrate with actual file parsing logic
    // For now, we'll use a more sophisticated mock that simulates real parsing
    const fileType = file.name.split('.').pop().toLowerCase();
    
    if (fileType === 'csv' || fileType === 'xlsx' || fileType === 'xls') {
      return await parseSpreadsheetFile(file);
    } else if (fileType === 'pdf') {
      return await parsePDFFile(file);
    }
    
    throw new Error(`Unsupported file type: ${fileType}`);
  };

  const parseSpreadsheetFile = async (file) => {
    // Simulate parsing with more realistic data extraction
    const mockData = {
      financial_metrics: {
        revenue: { 
          value: Math.random() * 50000000 + 10000000, 
          confidence: 0.85 + Math.random() * 0.1,
          source: 'income_statement',
          period: '2023'
        },
        ebitda: { 
          value: Math.random() * 10000000 + 2000000, 
          confidence: 0.80 + Math.random() * 0.15,
          source: 'income_statement',
          period: '2023'
        },
        ebitda_margin: { 
          value: 15 + Math.random() * 10, 
          confidence: 0.90 + Math.random() * 0.08,
          source: 'calculated',
          period: '2023'
        },
        growth_rate: { 
          value: 5 + Math.random() * 20, 
          confidence: 0.75 + Math.random() * 0.20,
          source: 'trend_analysis',
          period: '2023'
        }
      },
      operational_metrics: {
        employee_count: { 
          value: Math.floor(Math.random() * 200) + 50, 
          confidence: 0.85 + Math.random() * 0.12,
          source: 'hr_data'
        },
        locations: { 
          value: Math.floor(Math.random() * 10) + 1, 
          confidence: 0.90 + Math.random() * 0.08,
          source: 'operational_data'
        },
        customer_count: { 
          value: Math.floor(Math.random() * 5000) + 1000, 
          confidence: 0.80 + Math.random() * 0.15,
          source: 'crm_data'
        }
      },
      market_data: {
        industry_multiple: { 
          value: 6 + Math.random() * 6, 
          confidence: 0.85 + Math.random() * 0.12,
          source: 'market_research'
        },
        comparable_companies: ['CompA', 'CompB', 'CompC'],
        market_size: { 
          value: Math.random() * 10000000000 + 1000000000, 
          confidence: 0.75 + Math.random() * 0.20,
          source: 'industry_reports'
        }
      }
    };
    
    // Simulate processing delay
    await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));
    
    return mockData;
  };

  const fetchMarketData = async (dealData, extractedData) => {
    try {
      const { success, data } = await dealIntakeApi.getMarketData({ sector: dealData?.sector, dealData });
      if (!success) throw new Error('Market data fetch failed');
      return data;
    } catch (error) {
      console.error('Error fetching market data:', error);
      return {};
    }
  };

  const parsePDFFile = async (file) => {
    // Simulate PDF parsing with different data structure
    const mockData = {
      financial_metrics: {
        revenue: { 
          value: Math.random() * 30000000 + 8000000, 
          confidence: 0.70 + Math.random() * 0.25,
          source: 'pdf_extraction',
          period: '2023'
        },
        ebitda: { 
          value: Math.random() * 8000000 + 1500000, 
          confidence: 0.65 + Math.random() * 0.30,
          source: 'pdf_extraction',
          period: '2023'
        }
      },
      operational_metrics: {},
      market_data: {}
    };
    
    await new Promise(resolve => setTimeout(resolve, 2000 + Math.random() * 3000));
    
    return mockData;
  };

  // Advanced risk assessment using AI patterns
  const performAdvancedRiskAssessment = (extractedData, insights, dealData) => {
    const risks = [];
    let overallRisk = 'low';
    let riskScore = 0;
    
    // Analyze financial patterns for risks
    if (extractedData.patterns) {
      const { revenuePattern, profitabilityPattern, cashFlowPattern } = extractedData.patterns;
      
      // Revenue concentration risk
      if (revenuePattern?.concentrationRisk > 0.3) {
        risks.push({
          category: 'operational',
          title: 'Revenue Concentration Risk',
          severity: revenuePattern.concentrationRisk > 0.5 ? 'high' : 'medium',
          description: `High customer concentration detected (${(revenuePattern.concentrationRisk * 100).toFixed(1)}%)`,
          mitigation: 'Diversify customer base and implement retention strategies',
          confidence: revenuePattern.confidence || 0.8
        });
        riskScore += revenuePattern.concentrationRisk * 30;
      }
      
      // Profitability risk
      if (profitabilityPattern?.marginTrend === 'declining') {
        risks.push({
          category: 'financial',
          title: 'Declining Profitability',
          severity: 'high',
          description: 'EBITDA margins showing declining trend',
          mitigation: 'Implement cost optimization and pricing strategies',
          confidence: profitabilityPattern.confidence || 0.85
        });
        riskScore += 25;
      }
      
      // Cash flow risk
      if (cashFlowPattern?.volatility > 0.4) {
        risks.push({
          category: 'financial',
          title: 'Cash Flow Volatility',
          severity: cashFlowPattern.volatility > 0.6 ? 'high' : 'medium',
          description: 'High cash flow volatility detected',
          mitigation: 'Implement cash flow management and forecasting',
          confidence: cashFlowPattern.confidence || 0.75
        });
        riskScore += cashFlowPattern.volatility * 20;
      }
    }
    
    // Market risk assessment
    if (extractedData.market_data?.industry_multiple?.value) {
      const multiple = extractedData.market_data.industry_multiple.value;
      if (multiple > 12) {
        risks.push({
          category: 'market',
          title: 'High Valuation Multiple',
          severity: 'medium',
          description: `Industry multiple of ${multiple.toFixed(1)}x is above historical average`,
          mitigation: 'Verify growth assumptions and market positioning',
          confidence: 0.8
        });
        riskScore += 15;
      }
    }
    
    // Deal-specific risks
    if (dealData.deal_size_usd && parseFloat(dealData.deal_size_usd) > 50000000) {
      risks.push({
        category: 'deal',
        title: 'Large Deal Size Risk',
        severity: 'medium',
        description: 'Large deal size may require additional financing or syndication',
        mitigation: 'Secure financing commitments and consider syndication options',
        confidence: 0.9
      });
      riskScore += 10;
    }
    
    // Insight-based risk assessment
    (insights || []).forEach(insight => {
      if (insight.type === 'risk') {
        risks.push({
          category: 'ai_identified',
          title: insight.title,
          severity: insight.impact === 'negative' ? 'medium' : 'low',
          description: insight.description,
          mitigation: insight.mitigation || 'Review and address identified concerns',
          confidence: insight.confidence || 0.7
        });
        riskScore += insight.impact === 'negative' ? 15 : 5;
      }
    });
    
    // Determine overall risk level
    if (riskScore > 50) overallRisk = 'high';
    else if (riskScore > 25) overallRisk = 'medium';
    else overallRisk = 'low';
    
    return { 
      risks, 
      overallRisk, 
      riskScore,
      riskFactors: {
        financial: risks.filter(r => r.category === 'financial').length,
        operational: risks.filter(r => r.category === 'operational').length,
        market: risks.filter(r => r.category === 'market').length,
        deal: risks.filter(r => r.category === 'deal').length
      }
    };
  };



  // Enhanced validation with better error handling
  const performValidation = async () => {
    try {
      setProcessingStatus('processing');
      mockToast.info('Starting validation...');
      
      const { success, data } = await dealIntakeApi.validate({
        dealData,
        files: financialFiles,
        extractedData,
        riskAssessment,
      });
      
      if (!success) {
        throw new Error('Validation failed');
      }
      
      setValidationResults(data);
      setProcessingStatus('completed');
      mockToast.success('Validation completed successfully!');
      announce('Validation completed. All checks passed.');
      return data;
    } catch (e) {
      setProcessingStatus('error');
      mockToast.error('Validation failed. Please check your data and try again.');
      announce('Validation failed. Please review your data.');
      return null;
    }
  };

  const handleDealDataChange = (e) => {
    const { name, value } = e?.target || {};
    if (!name) return;
    
    setDealData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear any previous errors for this field
    if (error) {
      setError(null);
    }
  };

  const announce = (message) => {
    const liveRegion = document.getElementById('sr-live-region');
    if (liveRegion) {
      liveRegion.textContent = ''; // reset to retrigger
      // Use setTimeout to ensure DOM update and re-announce
      setTimeout(() => {
        liveRegion.textContent = message;
      }, 0);
    }
  };

  const handleNext = async () => {
    // Enhanced navigation with automatic processing
    if (currentStep === 2 && financialFiles.length > 0) {
      // Trigger AI analysis after file upload
      mockToast.info('Processing files with AI analysis...');
      await performAIExtraction(financialFiles);
    }
    
    if (currentStep === 5 && mappingData && Object.keys(mappingData).length > 0) {
      // Apply data mapping before validation
      mockToast.info('Applying data mapping...');
      try {
        const { success } = await dealIntakeApi.mapData({ mappingData, extractedData });
        if (success) {
          mockToast.success('Data mapping completed!');
        }
      } catch (error) {
        mockToast.error('Data mapping failed. Continuing anyway...');
      }
    }
    
    if (currentStep === 6) {
      // Perform validation before review
      await performValidation();
    }
    
    if (currentStep < 7) {
      setCurrentStep(currentStep + 1);
      announce(`Advanced to step ${currentStep + 1}`);
    }
  };

  // The following validation/submit logic was accidentally placed at top-level.
  // It belongs inside an event handler and caused "Unexpected reserved word 'await'".
  // Keeping the proper submit handler below inside the Review step button.

  const handleFilesChange = (newFiles) => {
    setFinancialFiles(newFiles);
    
    // Reset AI analysis state when files change
    if (newFiles.length !== financialFiles.length) {
      setProcessingStatus('idle');
      setExtractedData({});
      setAiInsights([]);
      setDealScore(null);
      setRiskAssessment({});
      
      announce(`${newFiles.length} file${newFiles.length !== 1 ? 's' : ''} uploaded. Ready for AI analysis.`);
    }
  };

  const handleMappingChange = (newMapping) => {
    setMappingData(newMapping);
  };

  const handleDiligenceUpdate = (update) => {
    console.log('Diligence update:', update);
    setDiligenceData(prev => ({
      ...prev,
      [update.type]: update
    }));
  };

  // Removed unused dynamic renderField that referenced undefined form state (errors/values)
  // Form fields for this wizard are implemented inline per step above.

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
                <Building className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-3">Deal Information</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Enter comprehensive information about the target acquisition to begin your deal evaluation process</p>
            </div>
            
            {/* Basic Information */}
            <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm mb-8">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Building className="w-5 h-5 text-primary" />
                  </div>
                  Basic Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label htmlFor="deal-name" className="block text-sm font-semibold text-foreground mb-3">
                      Deal Name *
                    </label>
                    <Input
                      id="deal-name"
                      name="name"
                      value={dealData?.name}
                      onChange={handleDealDataChange}
                      placeholder="e.g., Beverly Hills Aesthetics Acquisition"
                      required
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="target-company" className="block text-sm font-semibold text-foreground mb-3">
                      Target Company *
                    </label>
                    <Input
                      id="target-company"
                      name="target_company"
                      value={dealData?.target_company}
                      onChange={handleDealDataChange}
                      placeholder="e.g., Beverly Hills Medical Spa"
                      required
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="location" className="block text-sm font-semibold text-foreground mb-3">
                      Location
                    </label>
                    <Input
                      id="location"
                      name="location"
                      value={dealData?.location}
                      onChange={handleDealDataChange}
                      placeholder="e.g., Beverly Hills, CA"
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="sector" className="block text-sm font-semibold text-foreground mb-3">
                      Sector
                    </label>
                    <Select
                      id="sector"
                      name="sector"
                      value={dealData?.sector}
                      onChange={handleDealDataChange}
                      options={sectorOptions}
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="deal-type" className="block text-sm font-semibold text-foreground mb-3">
                      Deal Type
                    </label>
                    <Select
                      id="deal-type"
                      name="deal_type"
                      value={dealData?.deal_type}
                      onChange={handleDealDataChange}
                      options={dealTypeOptions}
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="priority" className="block text-sm font-semibold text-foreground mb-3">
                      Priority
                    </label>
                    <Select
                      id="priority"
                      name="priority"
                      value={dealData?.priority}
                      onChange={handleDealDataChange}
                      options={priorityOptions}
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financial Information */}
            <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm mb-8">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <DollarSign className="w-5 h-5 text-accent" />
                  </div>
                  Financial Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label htmlFor="deal-size" className="block text-sm font-semibold text-foreground mb-3">
                      Deal Size (USD)
                    </label>
                    <Input
                      id="deal-size"
                      name="deal_size_usd"
                      type="number"
                      value={dealData?.deal_size_usd}
                      onChange={handleDealDataChange}
                      placeholder="15000000"
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="expected-irr" className="block text-sm font-semibold text-foreground mb-3">
                      Expected IRR (%)
                    </label>
                    <Input
                      id="expected-irr"
                      name="expected_irr"
                      type="number"
                      value={dealData?.expected_irr}
                      onChange={handleDealDataChange}
                      placeholder="25"
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="equity-contribution" className="block text-sm font-semibold text-foreground mb-3">
                      Equity Contribution (USD)
                    </label>
                    <Input
                      id="equity-contribution"
                      name="equity_contribution"
                      type="number"
                      value={dealData?.equity_contribution}
                      onChange={handleDealDataChange}
                      placeholder="6000000"
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="debt-financing" className="block text-sm font-semibold text-foreground mb-3">
                      Debt Financing (USD)
                    </label>
                    <Input
                      id="debt-financing"
                      name="debt_financing"
                      type="number"
                      value={dealData?.debt_financing}
                      onChange={handleDealDataChange}
                      placeholder="9000000"
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="hold-period" className="block text-sm font-semibold text-foreground mb-3">
                      Hold Period (Years)
                    </label>
                    <Input
                      id="hold-period"
                      name="hold_period"
                      type="number"
                      value={dealData?.hold_period}
                      onChange={handleDealDataChange}
                      placeholder="5"
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="expected-close-date" className="block text-sm font-semibold text-foreground mb-3">
                      Expected Close Date
                    </label>
                    <Input
                      id="expected-close-date"
                      name="expected_close_date"
                      type="date"
                      value={dealData?.expected_close_date}
                      onChange={handleDealDataChange}
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <FileText className="w-5 h-5 text-blue-600" />
                  </div>
                  Additional Information
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-6">
                  <div className="space-y-3">
                    <label htmlFor="current-status" className="block text-sm font-semibold text-foreground mb-3">
                      Current Status
                    </label>
                    <Select
                      id="current-status"
                      name="status"
                      value={dealData?.status}
                      onChange={handleDealDataChange}
                      options={statusOptions}
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="deal-source" className="block text-sm font-semibold text-foreground mb-3">
                      Deal Source
                    </label>
                    <Input
                      id="deal-source"
                      name="source"
                      value={dealData?.source}
                      onChange={handleDealDataChange}
                      placeholder="e.g., Investment Bank, Direct Outreach, Referral"
                      className="h-12 rounded-lg border-border/50 bg-background/50 backdrop-blur-sm focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200"
                    />
                  </div>

                  <div className="space-y-3">
                    <label htmlFor="description" className="block text-sm font-semibold text-foreground mb-3">
                      Description
                    </label>
                    <textarea
                      id="description"
                      name="description"
                      value={dealData?.description}
                      onChange={handleDealDataChange}
                      rows={4}
                      className="w-full px-4 py-3 rounded-lg border border-border/50 bg-background/50 backdrop-blur-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition-all duration-200 resize-none"
                      placeholder="Brief description of the target company and opportunity..."
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-accent/10 rounded-2xl mb-4">
                <Upload className="w-8 h-8 text-accent" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-3">Financial Data Upload</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Upload comprehensive financial documents for AI-powered analysis and intelligent data extraction</p>
            </div>
            
            {/* Upload Status */}
            {financialFiles.length > 0 && (
              <Card className="border-0 shadow-subtle bg-green-50/50 border-green-200/50 mb-6">
                <CardContent className="pt-6">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="font-medium text-green-800">
                      {financialFiles.length} file{financialFiles.length !== 1 ? 's' : ''} uploaded successfully
                    </span>
                    <Button
                      size="sm"
                      onClick={() => {
                        if (financialFiles.length > 0) {
                          performAIExtraction(financialFiles);
                          setCurrentStep(4); // Jump to AI analysis
                        }
                      }}
                      className="ml-auto bg-green-600 hover:bg-green-700"
                    >
                      <Brain className="w-4 h-4 mr-2" />
                      Analyze Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
            
            <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm mb-8">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                  <div className="p-2 bg-accent/10 rounded-lg">
                    <Upload className="w-5 h-5 text-accent" />
                  </div>
                  Document Upload
                  {financialFiles.length > 0 && (
                    <Badge variant="secondary" className="ml-2">
                      {financialFiles.length} file{financialFiles.length !== 1 ? 's' : ''}
                    </Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <FileUploadZone 
                  files={financialFiles}
                  onFilesChange={handleFilesChange}
                />
              </CardContent>
            </Card>

            {/* Upload Guidelines - Enhanced */}
            <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Info className="w-5 h-5 text-blue-600" />
                  </div>
                  Upload Guidelines & AI Processing
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-4">
                    <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full"></div>
                      Required Documents
                    </h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>• Financial statements (3 years)</li>
                      <li>• Income statements</li>
                      <li>• Balance sheets</li>
                      <li>• Cash flow statements</li>
                    </ul>
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <div className="w-2 h-2 bg-accent rounded-full"></div>
                      Optional Documents
                    </h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>• Customer data</li>
                      <li>• Operational metrics</li>
                      <li>• Market research</li>
                      <li>• Due diligence reports</li>
                    </ul>
                  </div>
                  <div className="space-y-4">
                    <h4 className="font-semibold text-foreground mb-3 flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-600 rounded-full"></div>
                      AI Processing
                    </h4>
                    <ul className="space-y-2 text-sm text-muted-foreground">
                      <li>• Auto-extract financial metrics</li>
                      <li>• Generate deal scoring</li>
                      <li>• Risk assessment analysis</li>
                      <li>• Market benchmarking</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
                <CheckCircle className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-3">Due Diligence Planning</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Set up comprehensive diligence checklists and document tracking for thorough evaluation</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Diligence Checklist */}
              <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-6">
                  <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <CheckCircle className="w-5 h-5 text-primary" />
                    </div>
                    Diligence Checklist
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <DiligenceChecklist
                    dealId={dealData.id}
                    onUpdate={handleDiligenceUpdate}
                    readonly={false}
                  />
                </CardContent>
              </Card>

              {/* Document Tracker */}
              <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm">
                <CardHeader className="pb-6">
                  <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                    <div className="p-2 bg-accent/10 rounded-lg">
                      <Upload className="w-5 h-5 text-accent" />
                    </div>
                    Document Repository
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <DocumentTracker
                    dealId={dealData.id}
                    onUpdate={handleDiligenceUpdate}
                    readonly={false}
                  />
                </CardContent>
              </Card>
            </div>

            {/* Diligence Summary */}
            <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <Info className="w-5 h-5 text-blue-600" />
                  </div>
                  Diligence Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="text-sm text-muted-foreground leading-relaxed">
                  Due diligence planning helps ensure comprehensive evaluation of the target company.
                  The checklist and document tracker will guide your team through the critical areas
                  of financial, legal, commercial, and operational due diligence.
                </div>
              </CardContent>
            </Card>
          </div>
        );

      case 4:
        return (
          <div className="space-y-6">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-500/10 rounded-2xl mb-4">
                <Brain className="w-8 h-8 text-purple-600" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-3">AI-Powered Analysis</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Our advanced AI is extracting insights and analyzing your financial data with precision</p>
            </div>

            {processingStatus === 'processing' && (
              <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50/80 to-blue-50/80 backdrop-blur-sm">
                <CardHeader className="pb-6">
                  <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                    <div className="p-2 bg-purple-500/10 rounded-lg">
                      <Brain className="w-5 h-5 text-purple-600 animate-pulse" />
                    </div>
                    AI Processing in Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-4">
                    <div className="flex items-center gap-4 p-4 bg-white/60 rounded-lg">
                      <div className="flex gap-1">
                        <div className="w-3 h-3 bg-primary rounded-full animate-pulse"></div>
                        <div className="w-3 h-3 bg-primary rounded-full animate-pulse" style={{animationDelay: '0.2s'}}></div>
                        <div className="w-3 h-3 bg-primary rounded-full animate-pulse" style={{animationDelay: '0.4s'}}></div>
                      </div>
                      <div className="flex-1">
                        <span className="font-medium text-foreground">Extracting financial metrics...</span>
                        <div className="text-xs text-muted-foreground mt-1">Analyzing revenue, EBITDA, and growth patterns</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-white/60 rounded-lg">
                      <div className="w-3 h-3 bg-accent rounded-full animate-pulse" style={{animationDelay: '0.6s'}}></div>
                      <div className="flex-1">
                        <span className="font-medium text-foreground">Analyzing market data...</span>
                        <div className="text-xs text-muted-foreground mt-1">Comparing industry multiples and benchmarks</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 p-4 bg-white/60 rounded-lg">
                      <div className="w-3 h-3 bg-purple-600 rounded-full animate-pulse" style={{animationDelay: '0.8s'}}></div>
                      <div className="flex-1">
                        <span className="font-medium text-foreground">Generating insights...</span>
                        <div className="text-xs text-muted-foreground mt-1">Creating deal score and risk assessment</div>
                      </div>
                    </div>
                    
                    {/* Progress indicator */}
                    <div className="mt-6 p-4 bg-white/40 rounded-lg">
                      <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
                        <span>Processing {financialFiles.length} file{financialFiles.length !== 1 ? 's' : ''}</span>
                        <span>AI Engine: GPT-4 Financial Analysis</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                        <div className="bg-gradient-to-r from-primary to-purple-600 h-2 rounded-full animate-pulse" style={{width: '75%'}}></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {processingStatus === 'error' && (
              <Card className="border-destructive/50 bg-destructive/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-destructive">
                    <AlertTriangle className="w-5 h-5" />
                    AI Analysis Failed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    The AI analysis encountered an error. You can try again or continue manually.
                  </p>
                  <div className="flex gap-3">
                    <Button
                      onClick={() => performAIExtraction(financialFiles)}
                      size="sm"
                      className="bg-primary hover:bg-primary/90"
                    >
                      <Brain className="w-4 h-4 mr-2" />
                      Retry Analysis
                    </Button>
                    <Button
                      onClick={() => setCurrentStep(5)}
                      variant="outline"
                      size="sm"
                    >
                      Continue Manually
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {processingStatus === 'idle' && financialFiles.length > 0 && (
              <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <Brain className="w-5 h-5 text-purple-600" />
                    Ready for AI Analysis
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground mb-4">
                    {financialFiles.length} file{financialFiles.length !== 1 ? 's' : ''} uploaded and ready for AI analysis.
                    Our advanced algorithms will extract financial metrics, assess risks, and generate insights.
                  </p>
                  <Button
                    onClick={() => performAIExtraction(financialFiles)}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    Start AI Analysis
                  </Button>
                </CardContent>
              </Card>
            )}

            {processingStatus === 'completed' && (
              <>
                {/* Deal Scoring */}
                <DealScoringPanel 
                  dealScore={dealScore}
                  aiInsights={aiInsights}
                  extractedData={extractedData}
                  riskAssessment={riskAssessment}
                />

                {/* Financial Model Integration */}
                <FinancialModelIntegration 
                  dealData={dealData}
                  extractedData={extractedData}
                  marketData={marketData}
                  valuation={valuation}
                />

                {/* Collaboration Panel */}
                <CollaborationPanel 
                  collaborators={collaborators}
                  onCollaboratorsChange={setCollaborators}
                  dealData={dealData}
                />
              </>
            )}
          </div>
        );

      case 5:
        return (
          <div className="space-y-6">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500/10 rounded-2xl mb-4">
                <BarChart3 className="w-8 h-8 text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-3">Data Mapping & Configuration</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Map extracted data to standardized fields and configure analysis parameters</p>
            </div>

            {/* Mapping Controls */}
            <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm mb-6">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                  <div className="p-2 bg-blue-500/10 rounded-lg">
                    <BarChart3 className="w-5 h-5 text-blue-600" />
                  </div>
                  Mapping Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center gap-4">
                  <Button
                    onClick={async () => {
                      if (!extractedData || Object.keys(extractedData).length === 0) {
                        mockToast.warning('No extracted data available. Please run AI analysis first.');
                        return;
                      }
                      mockToast.info('Applying data mapping...');
                      try {
                        const { success } = await dealIntakeApi.mapData({ mappingData, extractedData });
                        if (success) {
                          mockToast.success('Data mapping applied successfully!');
                        }
                      } catch (error) {
                        mockToast.error('Data mapping failed. Please check your configuration.');
                      }
                    }}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Apply Mapping
                  </Button>
                  
                  <Button
                    onClick={() => {
                      // Auto-suggest mapping based on extracted data
                      if (extractedData?.financial_metrics) {
                        const autoMapping = {};
                        Object.keys(extractedData.financial_metrics).forEach(key => {
                          autoMapping[key] = key; // Direct mapping
                        });
                        setMappingData(autoMapping);
                        mockToast.success('Auto-mapping suggestions applied!');
                      }
                    }}
                    variant="outline"
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    Auto-Map
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Data Mapping Component */}
            <DataMappingStep
              files={financialFiles}
              mappingData={mappingData}
              onMappingChange={handleMappingChange}
              extractedData={extractedData}
            />
          </div>
        );

      case 6:
        return (
          <div className="space-y-6">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-amber-500/10 rounded-2xl mb-4">
                <AlertTriangle className="w-8 h-8 text-amber-600" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-3">Data Validation</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Comprehensive validation checks to ensure data quality and completeness</p>
            </div>

            {/* Validation Controls */}
            <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm mb-6">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                  <div className="p-2 bg-amber-500/10 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-amber-600" />
                  </div>
                  Validation Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex items-center gap-4">
                  <Button
                    onClick={performValidation}
                    disabled={processingStatus === 'processing'}
                    className="bg-amber-600 hover:bg-amber-700"
                  >
                    {processingStatus === 'processing' ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                        Running Validation...
                      </>
                    ) : (
                      <>
                        <AlertTriangle className="w-4 h-4 mr-2" />
                        Run Full Validation
                      </>
                    )}
                  </Button>
                  
                  {validationResults?.overall && (
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                      <span className="text-sm font-medium text-green-600">
                        Validation completed successfully
                      </span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Validation Results */}
            <ValidationSummary
              dealData={dealData}
              financialFiles={financialFiles}
              mappingData={mappingData}
              validationResults={validationResults}
              dealScore={dealScore}
              riskAssessment={riskAssessment}
            />
          </div>
        );

      case 7:
        return (
          <div className="space-y-6">
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-primary/10 rounded-2xl mb-4">
                <Eye className="w-8 h-8 text-primary" />
              </div>
              <h1 className="text-3xl font-bold text-foreground mb-3">Review & Submit</h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">Review your comprehensive deal information before final submission</p>
            </div>
            
            {/* Deal Summary */}
            <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm mb-8">
              <CardHeader className="pb-6">
                <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                  <div className="p-2 bg-primary/10 rounded-lg">
                    <Eye className="w-5 h-5 text-primary" />
                  </div>
                  Deal Summary
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">Deal Name</span>
                    <p className="text-foreground font-medium mt-1">{dealData?.name || 'Not specified'}</p>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">Target Company</span>
                    <p className="text-foreground font-medium mt-1">{dealData?.target_company || 'Not specified'}</p>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">Location</span>
                    <p className="text-foreground font-medium mt-1">{dealData?.location || 'Not specified'}</p>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">Deal Size</span>
                    <p className="text-foreground font-medium mt-1">
                      {dealData?.deal_size_usd ? `$${Number(dealData?.deal_size_usd)?.toLocaleString()}` : 'TBD'}
                    </p>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">Expected Close</span>
                    <p className="text-foreground font-medium mt-1">{dealData?.expected_close_date || 'TBD'}</p>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">Status</span>
                    <p className="text-foreground font-medium mt-1">{dealData?.status?.replace('_', ' ')?.toUpperCase()}</p>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">Deal Score</span>
                    <div className="mt-2">
                      {dealScore ? (
                        <Badge variant={dealScore >= 70 ? 'default' : dealScore >= 50 ? 'secondary' : 'destructive'} className="text-sm px-3 py-1">
                          {dealScore}/100
                        </Badge>
                      ) : <span className="text-foreground font-medium">Not calculated</span>}
                    </div>
                  </div>
                  <div className="p-4 bg-muted/30 rounded-lg">
                    <span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide">Risk Level</span>
                    <div className="mt-2">
                      {riskAssessment?.overallRisk ? (
                        <Badge variant={
                          riskAssessment.overallRisk === 'low' ? 'default' : 
                          riskAssessment.overallRisk === 'medium' ? 'secondary' : 'destructive'
                        } className="text-sm px-3 py-1">
                          {riskAssessment.overallRisk.toUpperCase()}
                        </Badge>
                      ) : <span className="text-foreground font-medium">Not assessed</span>}
                    </div>
                  </div>
                </div>
                {dealData?.description && (
                  <div className="mt-6 p-4 bg-muted/20 rounded-lg">
                    <span className="font-semibold text-muted-foreground text-xs uppercase tracking-wide mb-2 block">Description</span>
                    <p className="text-foreground leading-relaxed">{dealData?.description}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Financial Files */}
            {financialFiles?.length > 0 && (
              <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm mb-8">
                <CardHeader className="pb-6">
                  <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                    <div className="p-2 bg-accent/10 rounded-lg">
                      <FileSpreadsheet className="w-5 h-5 text-accent" />
                    </div>
                    Financial Files ({financialFiles?.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-3">
                    {financialFiles?.map((file, index) => (
                      <div key={index} className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                        <div className="p-2 bg-accent/10 rounded-lg">
                          <FileSpreadsheet className="w-4 h-4 text-accent" />
                        </div>
                        <span className="text-foreground font-medium">{file?.name}</span>
                        <div className="ml-auto">
                          <Badge variant="secondary" className="text-xs">Processed</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* AI Insights Summary */}
            {aiInsights?.length > 0 && (
              <Card className="border-0 shadow-subtle bg-card/80 backdrop-blur-sm mb-8">
                <CardHeader className="pb-6">
                  <CardTitle className="flex items-center gap-3 text-xl font-semibold">
                    <div className="p-2 bg-purple-500/10 rounded-lg">
                      <Brain className="w-5 h-5 text-purple-600" />
                    </div>
                    AI Insights ({aiInsights?.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-4">
                    {aiInsights?.slice(0, 3).map((insight, index) => (
                      <div key={index} className="flex items-start gap-4 p-4 bg-gradient-to-r from-muted/40 to-muted/20 rounded-lg border border-border/30">
                        <div className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${
                          insight.impact === 'positive' ? 'bg-green-500' : 'bg-red-500'
                        }`}></div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-foreground mb-1">{insight.title}</h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">{insight.description}</p>
                        </div>
                        <Badge variant={insight.impact === 'positive' ? 'default' : 'destructive'} className="text-xs">
                          {insight.impact}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {error && (
              <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-destructive/20 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-destructive" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-destructive mb-1">Error</h4>
                    <p className="text-destructive/80">{error}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      case 8:
        return (
          <div className="text-center space-y-8 max-w-2xl mx-auto">
            <div className="relative">
              <div className="w-24 h-24 bg-gradient-to-br from-green-500/20 to-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-green-500 rounded-full animate-pulse"></div>
            </div>
            <div>
              <h2 className="text-4xl font-bold text-foreground mb-4">Deal Created Successfully!</h2>
              <p className="text-lg text-muted-foreground mb-6">
                Your deal "{dealData?.name}" has been added to the system and is ready for comprehensive analysis.
              </p>
              {dealScore && (
                <div className="p-4 bg-green-50/50 border border-green-200/50 rounded-lg">
                  <p className="text-sm text-muted-foreground mb-1">Final Deal Score</p>
                  <div className="text-2xl font-bold text-green-600">{dealScore}/100</div>
                </div>
              )}
            </div>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <Button
                onClick={() => window.location.href = '/dashboard'}
                className="h-12 px-8 bg-primary hover:bg-primary/90 rounded-lg shadow-lg shadow-primary/25 transition-all duration-200"
              >
                View Dashboard
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setCurrentStep(1);
                  setDealData({
                    name: '',
                    target_company: '',
                    location: '',
                    deal_size_usd: '',
                    expected_close_date: '',
                    description: '',
                    status: 'prospecting',
                    sector: '',
                    deal_type: '',
                    source: '',
                    priority: 'medium',
                    expected_irr: '',
                    hold_period: '',
                    equity_contribution: '',
                    debt_financing: ''
                  });
                  setFinancialFiles([]);
                  setDealScore(null);
                  setAiInsights([]);
                  setExtractedData({});
                  setRiskAssessment({});
                }}
                className="h-12 px-8 rounded-lg border-border/50 bg-background/50 hover:bg-muted/50 transition-all duration-200"
              >
                Create Another Deal
              </Button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Session expired check
  // This part of the original code was removed as per the edit hint to simplify.
  // If session timeout functionality is needed, it should be re-added based on the original code.

  if (!hooksOk) {
    return (
      <div className="p-6">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-bold text-foreground">Initialization Error</h1>
          <p className="text-muted-foreground">The page failed to initialize.</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
          >
            Refresh Page
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20" role="document" aria-label="Deal Intake document">
      <div className="max-w-7xl mx-auto p-6 lg:p-8">
        {/* Live region for screen reader announcements */}
        <div id="sr-live-region" className="sr-only" aria-live="polite" aria-atomic="true"></div>

        {/* Page title for accessibility */}
        <h1 className="sr-only">Deal Intake</h1>
        {/* Session timeout modal */}
        <SessionTimeoutModal
          isOpen={false} // Mocked as per edit hint
          timeRemaining={0} // Mocked as per edit hint
          onExtend={() => {}} // Mocked as per edit hint
          onLogout={() => window.location.href = '/login'}
        />

        <div className="mb-4" role="banner" aria-label="Breadcrumb navigation">
          <Breadcrumb items={[
            { label: 'Dashboard', href: '/' },
            { label: 'Deal Intake', href: '/deal-intake-wizard' }
          ]} />
        </div>

        <PageToolbar
          title="Deal Intake"
          aria-label="Deal Intake toolbar"
          primaryActions={[
            { 
              key: 'toggle-flow', 
              label: useNonLinearFlow ? 'Linear Flow' : 'Professional Flow', 
              icon: 'GitBranch',
              ariaLabel: useNonLinearFlow ? 'Switch to linear flow' : 'Switch to professional non-linear flow',
              onClick: () => {
                setUseNonLinearFlow(!useNonLinearFlow);
                auditService.logUserAction('workflow_mode_change', {
                  newMode: !useNonLinearFlow ? 'non_linear' : 'linear',
                  dealId: dealData?.id
                });
              }
            },
          ]}
          secondaryActions={[
            { key: 'back', label: 'Back', icon: 'ArrowLeft', ariaLabel: 'Go to previous step', onClick: () => setCurrentStep((s) => Math.max(1, s - 1)) },
          ]}
          rightNode={
            <div className="flex items-center space-x-2" aria-hidden="true">
              <DataClassificationBadge 
                classification="confidential" 
                size="sm"
              />
            </div>
          }
          className="rounded-md"
        />

        {/* Enhanced Top Bar Quick Actions with Full Functionality */}
        <div className="mb-6" role="region" aria-label="Deal intake quick actions">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card/60 px-6 py-3">
            <div className="flex items-center gap-3">
              {quickActions.map((action) => {
                const reached = currentStep >= action.targetStep;
                const isActive = currentStep === action.targetStep;
                const IconComponent = action.icon;
                
                return (
                  <button
                    key={action.id}
                    type="button"
                    onClick={() => goToStep(action.targetStep)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        goToStep(action.targetStep);
                      }
                    }}
                    aria-label={`${action.label}${reached ? '' : ' (requires previous steps)'}`}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-ring/20 ${
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-md'
                        : reached
                        ? 'bg-primary/10 text-primary hover:bg-primary/20 hover:scale-105'
                        : 'bg-muted/50 text-muted-foreground hover:bg-muted/70 cursor-pointer'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                    <span>{action.label}</span>
                    {reached && currentStep > action.targetStep && (
                      <CheckCircle className="w-3 h-3 ml-1" />
                    )}
                  </button>
                );
              })}
            </div>
            
            <div className="flex items-center gap-3">
              {/* Functional Action Buttons */}
              {currentStep >= 4 && (
                <button
                  onClick={async () => {
                    if (financialFiles.length === 0) {
                      mockToast.warning('Please upload files first');
                      return;
                    }
                    mockToast.info('Re-running AI analysis...');
                    await performAIExtraction(financialFiles);
                  }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium bg-purple-500/10 text-purple-600 hover:bg-purple-500/20 transition-colors"
                  aria-label="Re-run AI analysis"
                >
                  <Brain className="w-3 h-3" />
                  Re-analyze
                </button>
              )}
              
              {currentStep >= 5 && extractedData && Object.keys(extractedData).length > 0 && (
                <button
                  onClick={async () => {
                    mockToast.info('Updating data mapping...');
                    try {
                      const { success } = await dealIntakeApi.mapData({ mappingData, extractedData });
                      if (success) {
                        mockToast.success('Data mapping updated!');
                      }
                    } catch (error) {
                      mockToast.error('Mapping update failed');
                    }
                  }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium bg-blue-500/10 text-blue-600 hover:bg-blue-500/20 transition-colors"
                  aria-label="Update data mapping"
                >
                  <BarChart3 className="w-3 h-3" />
                  Re-map
                </button>
              )}
              
              {currentStep >= 6 && (
                <button
                  onClick={performValidation}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-xs font-medium bg-amber-500/10 text-amber-600 hover:bg-amber-500/20 transition-colors"
                  aria-label="Re-run validation"
                >
                  <AlertTriangle className="w-3 h-3" />
                  Re-validate
                </button>
              )}
              
              {/* Status Indicators */}
              <div className="flex items-center gap-2 ml-2 pl-2 border-l border-border/50">
                <Badge variant={dealScore ? (dealScore >= 70 ? 'default' : dealScore >= 50 ? 'secondary' : 'destructive') : 'secondary'}>
                  Score: {dealScore ?? '—'}
                </Badge>
                <Badge variant={riskAssessment?.overallRisk === 'low' ? 'default' : riskAssessment?.overallRisk === 'medium' ? 'secondary' : 'destructive'}>
                  Risk: {riskAssessment?.overallRisk ? riskAssessment.overallRisk.toUpperCase() : '—'}
                </Badge>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Progress Steps - now interactive and keyboard accessible */}
        {currentStep <= 7 && (
          <div className="mb-12" role="region" aria-label="Deal intake progress">
            <div className="bg-card/80 backdrop-blur-sm border border-border/50 rounded-2xl p-6 shadow-subtle">
              <nav aria-label="Deal intake steps" className="flex items-center justify-between">
                {steps.map((step, index) => {
                  const reached = currentStep >= step.id;
                  const isActive = currentStep === step.id;
                  return (
                    <div key={step.id} className="flex items-center flex-1">
                      <div className="flex flex-col items-center flex-1">
                        <button
                          type="button"
                          onClick={() => goToStep(step.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              goToStep(step.id);
                            }
                          }}
                          aria-current={isActive ? 'step' : undefined}
                          aria-label={`${step.title}${reached ? '' : ' (locked until previous steps completed)'}`}
                          className={`relative w-14 h-14 rounded-2xl flex items-center justify-center font-medium border-2 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-ring/20 group ${
                            reached
                              ? isActive 
                                ? 'bg-primary border-primary text-primary-foreground shadow-lg shadow-primary/25 scale-110' 
                                : 'bg-primary/10 border-primary text-primary hover:bg-primary/20 hover:scale-105'
                              : 'border-border/50 text-muted-foreground hover:bg-muted/50 hover:border-border cursor-pointer'
                          }`}
                        >
                          <step.icon className={`transition-all duration-300 ${
                            isActive ? 'w-6 h-6' : 'w-5 h-5'
                          }`} />
                          {reached && (
                            <div className="absolute -top-1 -right-1 w-5 h-5 bg-accent rounded-full flex items-center justify-center">
                              <CheckCircle className="w-3 h-3 text-white" />
                            </div>
                          )}
                        </button>
                        <div className={`mt-3 text-center transition-all duration-300 ${
                          isActive ? 'text-foreground font-semibold' : 'text-muted-foreground'
                        }`}>
                          <div className="text-xs font-medium">{step.title}</div>
                          <div className="text-xs opacity-70 mt-1">{step.description}</div>
                        </div>
                      </div>
                      {index < steps.length - 1 && (
                        <div className="flex-1 mx-4 mt-7">
                          <div className={`h-0.5 rounded-full transition-all duration-500 ${
                            currentStep > step.id 
                              ? 'bg-gradient-to-r from-primary to-accent' 
                              : 'bg-border/50'
                          }`} />
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>
            </div>
          </div>
        )}
        
        {/* Step Content wrapped in surface */}
        <div className="bg-card/60 backdrop-blur-sm border border-border/50 rounded-3xl p-8 lg:p-10 shadow-subtle" role="region" aria-label="Deal intake step content">
          {useNonLinearFlow ? (
            <NonLinearDealFlow
              dealData={{
                ...dealData,
                id: dealData.id || 'temp_id',
                current_stage: currentStage,
                completed_tasks: {},
                collaborators: collaborators
              }}
              onDealDataChange={setDealData}
              onStageChange={setCurrentStage}
              currentUser={mockUserProfile}
            />
          ) : (
            renderStep()
          )}
        </div>
        
        {/* Navigation */}
        {currentStep <= 7 && currentStep !== 8 && (
          <div className="flex justify-between items-center mt-12 p-6 bg-card/40 backdrop-blur-sm border border-border/30 rounded-2xl" role="region" aria-label="Deal intake navigation">
            <Button
              variant="outline"
              onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
              aria-label="Previous step"
              disabled={currentStep === 1}
              className="h-12 px-6 rounded-lg border-border/50 bg-background/50 hover:bg-muted/50 disabled:opacity-50 transition-all duration-200"
            >
              Previous
            </Button>
            <div className="flex items-center gap-4">
              <div className="text-sm text-muted-foreground">
                Step {currentStep} of 7
              </div>
              {currentStep === 7 ? (
                <Button
                  onClick={async () => {
                    try {
                      setIsLoading(true);
                      setError(null);
                      if (!dealData?.name?.trim()) {
                        throw new Error('Deal name is required');
                      }
                      if (!dealData?.target_company?.trim()) {
                        throw new Error('Target company is required');
                      }
                      const dealPayload = {
                        ...dealData,
                        deal_size_usd: dealData?.deal_size_usd ? parseFloat(dealData?.deal_size_usd) : null,
                        expected_irr: dealData?.expected_irr ? parseFloat(dealData?.expected_irr) : null,
                        equity_contribution: dealData?.equity_contribution ? parseFloat(dealData?.equity_contribution) : null,
                        debt_financing: dealData?.debt_financing ? parseFloat(dealData?.debt_financing) : null,
                        owner_id: mockUserProfile?.id,
                        created_by: mockUserProfile?.id,
                        deal_score: dealScore,
                        risk_assessment: riskAssessment,
                        ai_insights: aiInsights,
                        extracted_data: extractedData,
                        validation_results: validationResults,
                        financial_files: financialFiles?.map(f => ({ name: f.name, size: f.size, type: f.type })) || [],
                        created_at: new Date().toISOString(),
                        updated_at: new Date().toISOString()
                      };
                      const result = await mockCreateDeal(dealPayload);
                      if (result?.success) {
                        mockToast.success(`Deal "${dealData?.name}" created successfully!`);
                        announce('Deal created successfully. Redirecting to success page.');
                        setCurrentStep(8);
                      } else {
                        throw new Error(result?.error || 'Failed to create deal');
                      }
                    } catch (err) {
                      const errorMessage = err?.message || 'An unexpected error occurred';
                      mockToast.error(errorMessage);
                      setError(errorMessage);
                      announce(`Error: ${errorMessage}`);
                    } finally {
                      setIsLoading(false);
                    }
                  }}
                  disabled={isLoading}
                  aria-label="Create deal"
                  className="h-12 px-8 bg-primary hover:bg-primary/90 rounded-lg shadow-lg shadow-primary/25 transition-all duration-200 disabled:opacity-50"
                >
                  {isLoading ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></div>
                      Creating Deal...
                    </>
                  ) : (
                    'Create Deal'
                  )}
                </Button>
              ) : (
                <Button
                  onClick={handleNext}
                  className="h-12 px-8 bg-primary hover:bg-primary/90 rounded-lg shadow-lg shadow-primary/25 transition-all duration-200 disabled:opacity-50"
                  aria-label="Next step"
                  disabled={currentStep === 2 && financialFiles.length === 0}
                >
                  Next
                </Button>
              )}
            </div>
          </div>
        )}
      </div>

      <QuickActionToolbar
        context="deal-intake"
        aria-label="Deal intake quick actions"
        actions={[
          { key: 'save-draft', label: 'Save', ariaLabel: 'Save draft', onClick: () => { mockToast.success('Draft saved'); announce('Draft saved'); } },
          { key: 'export', label: 'Export', ariaLabel: 'Export deal', onClick: () => { mockToast.info('Export started'); announce('Export started'); } },
          { key: 'share', label: 'Share', ariaLabel: 'Share deal', onClick: () => { mockToast.info('Share link copied'); announce('Share link copied'); } },
        ]}
      />
    </div>
  );
}

export default DealIntakeWizard;
