import { v4 as uuidv4 } from 'uuid';

class AuditService {
  constructor() {
    this.auditLog = [];
    this.sessionId = uuidv4();
    this.userId = null;
    this.dealContext = null;
  }

  setUser(userId, userRole = null) {
    this.userId = userId;
    this.userRole = userRole;
  }

  setDealContext(dealId, dealName = null) {
    this.dealContext = { dealId, dealName };
  }

  logEvent(eventType, details = {}) {
    const auditEntry = {
      id: uuidv4(),
      timestamp: new Date().toISOString(),
      sessionId: this.sessionId,
      userId: this.userId,
      userRole: this.userRole,
      dealContext: this.dealContext,
      eventType,
      action: details.action || 'unknown',
      resource: details.resource || null,
      resourceId: details.resourceId || null,
      previousValue: details.previousValue || null,
      newValue: details.newValue || null,
      ipAddress: this.getClientIP(),
      userAgent: navigator.userAgent,
      riskLevel: this.calculateRiskLevel(eventType, details),
      compliance: {
        requiresReview: this.requiresComplianceReview(eventType, details),
        retentionYears: this.getRetentionPeriod(eventType),
        dataClassification: details.dataClassification || 'internal'
      },
      businessContext: {
        workflowStage: details.workflowStage || null,
        documentVersion: details.documentVersion || null,
        approvalStatus: details.approvalStatus || null,
        financialImpact: details.financialImpact || null
      },
      technicalMetadata: {
        component: details.component || null,
        method: details.method || null,
        errorCode: details.errorCode || null,
        executionTime: details.executionTime || null
      }
    };

    this.auditLog.push(auditEntry);
    
    // Send to audit storage (implement based on backend)
    this.persistAuditEntry(auditEntry);
    
    // Real-time monitoring for high-risk events
    if (auditEntry.riskLevel === 'high' || auditEntry.riskLevel === 'critical') {
      this.alertSecurityTeam(auditEntry);
    }

    return auditEntry.id;
  }

  // Financial calculation audit
  logFinancialCalculation(calculationType, inputs, outputs, formula = null) {
    return this.logEvent('financial_calculation', {
      action: 'calculate',
      resource: 'financial_model',
      calculationType,
      inputs: JSON.stringify(inputs),
      outputs: JSON.stringify(outputs),
      formula,
      dataClassification: 'confidential',
      component: 'valuation_engine'
    });
  }

  // Data access audit
  logDataAccess(resourceType, resourceId, accessType = 'read') {
    return this.logEvent('data_access', {
      action: accessType,
      resource: resourceType,
      resourceId,
      dataClassification: this.getDataClassification(resourceType),
      component: 'data_layer'
    });
  }

  // Document version audit
  logDocumentChange(documentId, documentType, changeType, version) {
    return this.logEvent('document_change', {
      action: changeType,
      resource: 'document',
      resourceId: documentId,
      newValue: version,
      documentType,
      dataClassification: 'restricted',
      component: 'document_manager'
    });
  }

  // User action audit
  logUserAction(action, details = {}) {
    return this.logEvent('user_action', {
      action,
      ...details,
      component: 'user_interface'
    });
  }

  // System event audit
  logSystemEvent(eventType, details = {}) {
    return this.logEvent('system_event', {
      action: eventType,
      ...details,
      component: 'system'
    });
  }

  // Security event audit
  logSecurityEvent(eventType, details = {}) {
    return this.logEvent('security_event', {
      action: eventType,
      ...details,
      dataClassification: 'secret',
      component: 'security_layer'
    });
  }

  calculateRiskLevel(eventType, details) {
    const highRiskEvents = [
      'data_export', 'bulk_delete', 'permission_change', 
      'security_event', 'financial_calculation'
    ];
    
    const criticalEvents = [
      'unauthorized_access', 'data_breach', 'system_compromise'
    ];

    if (criticalEvents.includes(eventType)) return 'critical';
    if (highRiskEvents.includes(eventType)) return 'high';
    if (details.dataClassification === 'secret' || details.dataClassification === 'restricted') return 'medium';
    return 'low';
  }

  requiresComplianceReview(eventType, details) {
    const reviewRequiredEvents = [
      'financial_calculation', 'data_export', 'document_change',
      'permission_change', 'security_event'
    ];
    
    return reviewRequiredEvents.includes(eventType) || 
           details.dataClassification === 'secret' ||
           details.financialImpact > 1000000; // $1M threshold
  }

  getRetentionPeriod(eventType) {
    const retentionPolicies = {
      'financial_calculation': 7, // SEC requirement
      'data_access': 3,
      'document_change': 7,
      'user_action': 3,
      'security_event': 10,
      'system_event': 1
    };
    
    return retentionPolicies[eventType] || 3;
  }

  getDataClassification(resourceType) {
    const classifications = {
      'deal': 'secret',
      'financial_model': 'restricted',
      'valuation': 'restricted',
      'user_profile': 'confidential',
      'system_log': 'internal'
    };
    
    return classifications[resourceType] || 'internal';
  }

  getClientIP() {
    // In production, this would come from the server
    return 'client-side-unavailable';
  }

  async persistAuditEntry(entry) {
    try {
      // Send to backend audit service
      await fetch('/api/audit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(entry)
      });
    } catch (error) {
      console.error('Failed to persist audit entry:', error);
      // Fallback to local storage for critical events
      if (entry.riskLevel === 'critical' || entry.riskLevel === 'high') {
        const localAudit = JSON.parse(localStorage.getItem('audit_fallback') || '[]');
        localAudit.push(entry);
        localStorage.setItem('audit_fallback', JSON.stringify(localAudit));
      }
    }
  }

  alertSecurityTeam(entry) {
    // Real-time security alerting
    console.warn('High-risk audit event:', entry);
    // In production, send to security monitoring system
  }

  // Generate compliance reports
  generateComplianceReport(startDate, endDate, filters = {}) {
    const filteredEvents = this.auditLog.filter(entry => {
      const entryDate = new Date(entry.timestamp);
      const inDateRange = entryDate >= new Date(startDate) && entryDate <= new Date(endDate);
      
      if (!inDateRange) return false;
      
      if (filters.eventType && entry.eventType !== filters.eventType) return false;
      if (filters.userId && entry.userId !== filters.userId) return false;
      if (filters.dealId && entry.dealContext?.dealId !== filters.dealId) return false;
      if (filters.riskLevel && entry.riskLevel !== filters.riskLevel) return false;
      
      return true;
    });

    return {
      summary: {
        totalEvents: filteredEvents.length,
        highRiskEvents: filteredEvents.filter(e => e.riskLevel === 'high').length,
        criticalEvents: filteredEvents.filter(e => e.riskLevel === 'critical').length,
        complianceReviewRequired: filteredEvents.filter(e => e.compliance.requiresReview).length
      },
      events: filteredEvents,
      generatedAt: new Date().toISOString()
    };
  }
}

export const auditService = new AuditService();
export default auditService;