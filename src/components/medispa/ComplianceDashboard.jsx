/**
 * MadLab Medispa Compliance Dashboard
 * Phase 3: Regulatory compliance monitoring and risk management
 * Created: 2025-08-05
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { LoadingSpinner } from '../ui/LoadingSpinner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/Tabs';
import { Progress } from '../ui/Progress';
import MedispaRegulatoryCompliance from '../../services/medispa/regulatoryCompliance';

const ComplianceDashboard = ({ companyId = null }) => {
  const [regulatoryService] = useState(() => new MedispaRegulatoryCompliance());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedCompanyId, setSelectedCompanyId] = useState(companyId);
  
  // Data states
  const [complianceStatus, setComplianceStatus] = useState(null);
  const [complianceReport, setComplianceReport] = useState(null);
  const [activeAlerts, setActiveAlerts] = useState([]);
  const [stateRequirements, setStateRequirements] = useState({});

  // Load initial data
  useEffect(() => {
    if (selectedCompanyId) {
      loadComplianceData();
    }
  }, [selectedCompanyId]);

  const loadComplianceData = useCallback(async () => {
    if (!selectedCompanyId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const [statusData, alertsData, reportData] = await Promise.all([
        regulatoryService.getComplianceStatus(selectedCompanyId),
        regulatoryService.monitorCompliance(selectedCompanyId),
        regulatoryService.generateComplianceReport(selectedCompanyId)
      ]);
      
      setComplianceStatus(statusData);
      setActiveAlerts(alertsData);
      setComplianceReport(reportData);

      // Load state requirements for unique states
      const uniqueStates = [...new Set(statusData.locationDetails.map(loc => loc.state))];
      const stateReqs = {};
      for (const state of uniqueStates) {
        stateReqs[state] = await regulatoryService.getStateRequirements(state);
      }
      setStateRequirements(stateReqs);
      
    } catch (err) {
      setError(err.message);
      console.error('Compliance data loading failed:', err);
    } finally {
      setLoading(false);
    }
  }, [selectedCompanyId, regulatoryService]);

  const handleRefresh = () => {
    loadComplianceData();
  };

  const formatCurrency = (value) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(value);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'compliant': return 'bg-green-100 text-green-800';
      case 'at_risk': return 'bg-yellow-100 text-yellow-800';
      case 'non_compliant': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'Low': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'High': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case 'critical': return '🚨';
      case 'warning': return '⚠️';
      default: return 'ℹ️';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <LoadingSpinner />
        <span className="ml-2">Loading compliance data...</span>
      </div>
    );
  }

  if (!selectedCompanyId) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
            Select a Medispa Company
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Choose a company to view regulatory compliance status
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Regulatory Compliance
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mt-1">
            Monitor regulatory compliance and manage risk across all locations
          </p>
        </div>
        <Button onClick={handleRefresh} disabled={loading}>
          Refresh Data
        </Button>
      </div>

      {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <p className="text-red-700">{error}</p>
          </CardContent>
        </Card>
      )}

      {/* Compliance Overview Cards */}
      {complianceStatus && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-2xl font-bold text-gray-900 dark:text-white">
                      {complianceStatus.overallScore}
                    </div>
                    <p className="text-gray-600 dark:text-gray-400 text-sm">Compliance Score</p>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                    <div className={`w-8 h-8 rounded-full ${complianceStatus.overallScore >= 80 ? 'bg-green-500' : complianceStatus.overallScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                  </div>
                </div>
                <Progress value={complianceStatus.overallScore} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold text-success">
                  {complianceStatus.compliantLocations}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">
                  of {complianceStatus.totalLocations} Compliant
                </p>
                <div className="mt-2">
                  <Badge className={getRiskColor(complianceStatus.riskLevel)}>
                    {complianceStatus.riskLevel} Risk
                  </Badge>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold text-destructive">
                  {complianceStatus.criticalIssues.length}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Critical Issues</p>
                <div className="text-xs text-gray-500 mt-1">
                  {complianceStatus.warnings.length} warnings
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="text-2xl font-bold text-orange-600">
                  {activeAlerts.length}
                </div>
                <p className="text-gray-600 dark:text-gray-400 text-sm">Active Alerts</p>
                <div className="text-xs text-gray-500 mt-1">
                  {activeAlerts.filter(a => a.type === 'critical').length} critical
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Active Alerts */}
          {activeAlerts.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <span>Active Compliance Alerts</span>
                  <Badge variant="destructive">{activeAlerts.length}</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-60 overflow-y-auto">
                  {activeAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-start space-x-3 p-3 border rounded-lg">
                      <span className="text-lg">{getAlertIcon(alert.type)}</span>
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-1">
                          <span className="font-semibold text-gray-900 dark:text-white">
                            {alert.message}
                          </span>
                          <div className="flex items-center space-x-2">
                            <Badge className={`${getPriorityColor(alert.priority)} text-white`}>
                              {alert.priority}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {alert.location}
                            </span>
                          </div>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {alert.remediation}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Due: {formatDate(alert.dueDate)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {/* Detailed Compliance Tabs */}
      <Tabs defaultValue="locations" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="locations">Locations</TabsTrigger>
          <TabsTrigger value="requirements">State Requirements</TabsTrigger>
          <TabsTrigger value="report">IC Report</TabsTrigger>
          <TabsTrigger value="mitigation">Mitigation Plan</TabsTrigger>
        </TabsList>

        {/* Locations Tab */}
        <TabsContent value="locations" className="space-y-6">
          {complianceStatus && (
            <Card>
              <CardHeader>
                <CardTitle>Location Compliance Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {complianceStatus.locationDetails.map((location, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <h4 className="font-semibold">{location.locationId}</h4>
                          <Badge className={getStatusColor(location.status)}>
                            {location.status.replace('_', ' ').toUpperCase()}
                          </Badge>
                          <span className="text-sm text-gray-500">{location.state}</span>
                        </div>
                        <div className="text-right">
                          <div className="font-semibold">{location.complianceScore}/100</div>
                          <div className="text-xs text-gray-500">Score</div>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Medical Director:</span>
                          <div className="font-medium">{location.medicalDirector || 'Not assigned'}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">License Expiry:</span>
                          <div className="font-medium">{formatDate(location.licenseExpiry)}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Insurance Expiry:</span>
                          <div className="font-medium">{formatDate(location.insuranceExpiry)}</div>
                        </div>
                      </div>

                      {(location.criticalIssues.length > 0 || location.warnings.length > 0) && (
                        <div className="mt-3 pt-3 border-t">
                          {location.criticalIssues.length > 0 && (
                            <div className="mb-2">
                              <span className="text-destructive font-medium text-sm">
                                Critical Issues ({location.criticalIssues.length}):
                              </span>
                              <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 ml-2">
                                {location.criticalIssues.map((issue, idx) => (
                                  <li key={idx}>{issue.message}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {location.warnings.length > 0 && (
                            <div>
                              <span className="text-yellow-600 font-medium text-sm">
                                Warnings ({location.warnings.length}):
                              </span>
                              <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 ml-2">
                                {location.warnings.map((warning, idx) => (
                                  <li key={idx}>{warning.message}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* State Requirements Tab */}
        <TabsContent value="requirements" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {Object.entries(stateRequirements).map(([state, requirements]) => (
              <Card key={state}>
                <CardHeader>
                  <CardTitle>{state} Requirements</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Medical Director:</span>
                      <div className="font-medium">
                        {requirements.medicalDirectorRequired ? 'Required' : 'Not Required'}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Min. Liability:</span>
                      <div className="font-medium">{formatCurrency(requirements.minimumLiability)}</div>
                    </div>
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Inspections:</span>
                      <div className="font-medium capitalize">{requirements.inspectionFrequency}</div>
                    </div>
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Last Updated:</span>
                      <div className="font-medium">{formatDate(requirements.lastUpdated)}</div>
                    </div>
                  </div>

                  {requirements.specialRequirements.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Special Requirements:</h4>
                      <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
                        {requirements.specialRequirements.map((req, idx) => (
                          <li key={idx}>{req}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {requirements.restrictedTreatments.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Treatment Restrictions:</h4>
                      <ul className="list-disc list-inside text-sm text-gray-600 dark:text-gray-400 space-y-1">
                        {requirements.restrictedTreatments.map((restriction, idx) => (
                          <li key={idx}>{restriction}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* IC Report Tab */}
        <TabsContent value="report" className="space-y-6">
          {complianceReport && (
            <>
              {/* Executive Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>Executive Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">
                        {complianceReport.executiveSummary.complianceScore}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">Overall Score</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-destructive">
                        {complianceReport.executiveSummary.criticalIssues}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">Critical Issues</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-success">
                        {complianceReport.executiveSummary.compliantLocations}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">Compliant Locations</p>
                    </div>
                    <div className="text-center">
                      <Badge className={getRiskColor(complianceReport.executiveSummary.overallRisk)}>
                        {complianceReport.executiveSummary.overallRisk} Risk
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Risk Assessment */}
              <Card>
                <CardHeader>
                  <CardTitle>Risk Assessment</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Overall Risk Level:</span>
                      <Badge className={getRiskColor(complianceReport.riskAssessment.overallRisk)}>
                        {complianceReport.riskAssessment.overallRisk}
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Risk Score:</span>
                      <span>{complianceReport.riskAssessment.riskScore}/100</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">Mitigation Priority:</span>
                      <Badge variant="outline">{complianceReport.riskAssessment.mitigationPriority}</Badge>
                    </div>
                  </div>

                  {complianceReport.riskAssessment.riskFactors.length > 0 && (
                    <div className="mt-6">
                      <h4 className="font-semibold mb-3">Risk Factors:</h4>
                      <div className="space-y-2">
                        {complianceReport.riskAssessment.riskFactors.map((factor, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium">{factor.factor.replace(/_/g, ' ').toUpperCase()}</span>
                              <Badge className={factor.impact === 'High' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}>
                                {factor.impact}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600 dark:text-gray-400">{factor.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Cost Estimate */}
              <Card>
                <CardHeader>
                  <CardTitle>Compliance Cost Estimate</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Cost Summary</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>One-time Costs:</span>
                          <span className="font-semibold">{formatCurrency(complianceReport.costEstimate.oneTimeCosts)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Annual Costs:</span>
                          <span className="font-semibold">{formatCurrency(complianceReport.costEstimate.annualCosts)}</span>
                        </div>
                        <div className="flex justify-between border-t pt-2">
                          <span className="font-semibold">Total First Year:</span>
                          <span className="font-semibold">{formatCurrency(complianceReport.costEstimate.totalFirstYear)}</span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-3">Cost Breakdown</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Insurance Premiums:</span>
                          <span>{formatCurrency(complianceReport.costEstimate.breakdown.insurancePremiums)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>License Renewals:</span>
                          <span>{formatCurrency(complianceReport.costEstimate.breakdown.licenseRenewals)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Inspections:</span>
                          <span>{formatCurrency(complianceReport.costEstimate.breakdown.inspections)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Training:</span>
                          <span>{formatCurrency(complianceReport.costEstimate.breakdown.training)}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>

        {/* Mitigation Plan Tab */}
        <TabsContent value="mitigation" className="space-y-6">
          {complianceReport && (
            <>
              {/* Mitigation Overview */}
              <Card>
                <CardHeader>
                  <CardTitle>Mitigation Plan Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-primary">
                        {complianceReport.mitigationPlan.actions.length}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">Actions Required</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-success">
                        {formatCurrency(complianceReport.mitigationPlan.totalEstimatedCost)}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">Total Cost</p>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-orange-600">
                        {complianceReport.mitigationPlan.estimatedTimeframe}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">Timeline</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Action Items */}
              <Card>
                <CardHeader>
                  <CardTitle>Required Actions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {complianceReport.mitigationPlan.actions.map((action, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-semibold">{action.action}</h4>
                          <Badge className={
                            action.priority === 'Critical' ? 'bg-red-100 text-red-800' :
                            action.priority === 'High' ? 'bg-orange-100 text-orange-800' :
                            'bg-yellow-100 text-yellow-800'
                          }>
                            {action.priority}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">Estimated Cost:</span>
                            <div className="font-medium">{formatCurrency(action.estimatedCost)}</div>
                          </div>
                          <div>
                            <span className="text-gray-600 dark:text-gray-400">Timeframe:</span>
                            <div className="font-medium">{action.timeframe} days</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Implementation Timeline */}
              <Card>
                <CardHeader>
                  <CardTitle>Implementation Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {complianceReport.timeline.map((phase, index) => (
                      <div key={index} className="flex items-center space-x-4">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-sm font-semibold">
                          {phase.phase}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium">{phase.action}</div>
                          <div className="text-sm text-gray-600 dark:text-gray-400">
                            {phase.startDate} - {phase.endDate} • {formatCurrency(phase.cost)}
                          </div>
                        </div>
                        <Badge className={
                          phase.priority === 'Critical' ? 'bg-red-100 text-red-800' :
                          phase.priority === 'High' ? 'bg-orange-100 text-orange-800' :
                          'bg-yellow-100 text-yellow-800'
                        }>
                          {phase.priority}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default ComplianceDashboard;