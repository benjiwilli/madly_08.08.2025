import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/Card';
import { Badge } from '../../../components/ui/Badge';
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Info,
  FileText,
  DollarSign,
  Users,
  Clock,
  AlertCircle
} from 'lucide-react';

const ValidationSummary = ({ dealData, financialFiles, mappingData, validationResults, dealScore, riskAssessment }) => {
  const getValidationIcon = (isValid) => {
    return isValid ? (
      <CheckCircle className="w-5 h-5 text-success" />
    ) : (
      <XCircle className="w-5 h-5 text-destructive" />
    );
  };

  const getValidationColor = (isValid) => {
    return isValid ? 'border-success/20 bg-success/5' : 'border-destructive/20 bg-destructive/5';
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const validationCategories = [
    {
      id: 'deal_info',
      title: 'Deal Information',
      icon: FileText,
      description: 'Basic deal details and requirements'
    },
    {
      id: 'financial_data',
      title: 'Financial Data',
      icon: DollarSign,
      description: 'Financial documents and data quality'
    },
    {
      id: 'compliance',
      title: 'Compliance & Risk',
      icon: Shield,
      description: 'Regulatory compliance and risk assessment'
    }
  ];

  const qualityChecks = [
    {
      id: 'data_completeness',
      title: 'Data Completeness',
      description: 'All required fields are filled',
      status: dealData.name && dealData.target_company ? 'passed' : 'failed',
      details: dealData.name && dealData.target_company ? 
        'All required deal information is complete' : 
        'Missing required deal name or target company'
    },
    {
      id: 'file_upload',
      title: 'File Upload',
      description: 'Financial documents uploaded',
      status: financialFiles.length > 0 ? 'passed' : 'failed',
      details: financialFiles.length > 0 ? 
        `${financialFiles.length} file(s) uploaded successfully` : 
        'No financial files uploaded'
    },
    {
      id: 'data_mapping',
      title: 'Data Mapping',
      description: 'Financial data properly mapped',
      status: Object.keys(mappingData).length > 0 ? 'passed' : 'warning',
      details: Object.keys(mappingData).length > 0 ? 
        `${Object.keys(mappingData).length} fields mapped` : 
        'Data mapping not completed'
    },
    {
      id: 'deal_size',
      title: 'Deal Size Validation',
      description: 'Deal size meets minimum requirements',
      status: dealData.deal_size_usd && parseFloat(dealData.deal_size_usd) >= 1000000 ? 'passed' : 'failed',
      details: dealData.deal_size_usd && parseFloat(dealData.deal_size_usd) >= 1000000 ? 
        `Deal size of ${formatCurrency(dealData.deal_size_usd)} meets requirements` : 
        'Deal size should be at least $1M'
    },
    {
      id: 'risk_assessment',
      title: 'Risk Assessment',
      description: 'Risk level is acceptable',
      status: riskAssessment?.overallRisk === 'low' || riskAssessment?.overallRisk === 'medium' ? 'passed' : 'warning',
      details: riskAssessment?.overallRisk ? 
        `Risk level: ${riskAssessment.overallRisk.toUpperCase()}` : 
        'Risk assessment not completed'
    },
    {
      id: 'deal_score',
      title: 'Deal Score',
      description: 'Deal score meets minimum threshold',
      status: dealScore && dealScore >= 50 ? 'passed' : 'warning',
      details: dealScore ? 
        `Deal score: ${dealScore}/100` : 
        'Deal score not calculated'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'passed':
        return 'text-success bg-success/10';
      case 'failed':
        return 'text-destructive bg-destructive/10';
      case 'warning':
        return 'text-warning bg-warning/10';
      default:
        return 'text-muted-foreground bg-muted';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'passed':
        return <CheckCircle className="w-4 h-4" />;
      case 'failed':
        return <XCircle className="w-4 h-4" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <Info className="w-4 h-4" />;
    }
  };

  const overallStatus = qualityChecks.every(check => check.status === 'passed') ? 'passed' :
    qualityChecks.some(check => check.status === 'failed') ? 'failed' : 'warning';

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-foreground mb-2">Validation Summary</h2>
        <p className="text-muted-foreground">Review quality checks and validation results</p>
      </div>

      {/* Overall Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Overall Validation Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center gap-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${getStatusColor(overallStatus)}`}>
              {getStatusIcon(overallStatus)}
            </div>
            <div className="text-center">
              <h3 className="text-xl font-semibold capitalize">
                {overallStatus === 'passed' ? 'All Checks Passed' :
                 overallStatus === 'failed' ? 'Validation Failed' : 'Warnings Detected'}
              </h3>
              <p className="text-muted-foreground">
                {qualityChecks.filter(c => c.status === 'passed').length} of {qualityChecks.length} checks passed
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quality Checks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            Quality Checks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {qualityChecks.map((check) => (
              <div key={check.id} className={`p-4 rounded-lg border ${getValidationColor(check.status === 'passed')}`}>
                <div className="flex items-start gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusColor(check.status)}`}>
                    {getStatusIcon(check.status)}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-foreground">{check.title}</h4>
                      <Badge variant={
                        check.status === 'passed' ? 'default' :
                        check.status === 'failed' ? 'destructive' : 'secondary'
                      } className="text-xs">
                        {check.status.toUpperCase()}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mb-2">{check.description}</p>
                    <p className="text-sm text-muted-foreground">{check.details}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Validation Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            Validation Categories
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {validationCategories.map((category) => {
              const result = validationResults[category.id];
              const isValid = result?.valid;
              const issues = result?.issues || [];
              
              return (
                <div key={category.id} className={`p-4 rounded-lg border ${getValidationColor(isValid)}`}>
                  <div className="flex items-start gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${getStatusColor(isValid ? 'passed' : 'failed')}`}>
                      {getValidationIcon(isValid)}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground mb-1">{category.title}</h4>
                      <p className="text-sm text-muted-foreground mb-2">{category.description}</p>
                      {issues.length > 0 && (
                        <div className="space-y-1">
                          {issues.map((issue, index) => (
                            <p key={index} className="text-sm text-destructive flex items-center gap-1">
                              <AlertCircle className="w-3 h-3" />
                              {issue}
                            </p>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Recommendations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {!dealData.name && (
              <div className="flex items-start gap-3 p-3 bg-warning/5 border border-warning/20 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-800">Add Deal Name</h4>
                  <p className="text-sm text-warning">A descriptive deal name helps with organization and tracking.</p>
                </div>
              </div>
            )}
            
            {!dealData.target_company && (
              <div className="flex items-start gap-3 p-3 bg-warning/5 border border-warning/20 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-800">Specify Target Company</h4>
                  <p className="text-sm text-warning">Target company name is required for deal identification.</p>
                </div>
              </div>
            )}
            
            {financialFiles.length === 0 && (
              <div className="flex items-start gap-3 p-3 bg-destructive/5 border border-destructive/20 rounded-lg">
                <XCircle className="w-5 h-5 text-destructive mt-0.5" />
                <div>
                  <h4 className="font-medium text-red-800">Upload Financial Documents</h4>
                  <p className="text-sm text-destructive">Financial statements are required for deal analysis and scoring.</p>
                </div>
              </div>
            )}
            
            {dealData.deal_size_usd && parseFloat(dealData.deal_size_usd) < 1000000 && (
              <div className="flex items-start gap-3 p-3 bg-warning/5 border border-warning/20 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-800">Review Deal Size</h4>
                  <p className="text-sm text-warning">Deal size below $1M may not meet investment criteria.</p>
                </div>
              </div>
            )}
            
            {riskAssessment?.overallRisk === 'high' && (
              <div className="flex items-start gap-3 p-3 bg-destructive/5 border border-destructive/20 rounded-lg">
                <XCircle className="w-5 h-5 text-destructive mt-0.5" />
                <div>
                  <h4 className="font-medium text-red-800">High Risk Detected</h4>
                  <p className="text-sm text-destructive">This deal has high-risk factors that require additional review.</p>
                </div>
              </div>
            )}
            
            {dealScore && dealScore < 50 && (
              <div className="flex items-start gap-3 p-3 bg-warning/5 border border-warning/20 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-warning mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-800">Low Deal Score</h4>
                  <p className="text-sm text-warning">Deal score of {dealScore}/100 suggests this may not be an optimal investment opportunity.</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ValidationSummary; 