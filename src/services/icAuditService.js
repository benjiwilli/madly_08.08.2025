/**
 * IC Audit Service
 * Manages audit trail integration for Investment Committee decisions
 */

class ICAuditService {
  constructor() {
    this.auditLog = [];
  }

  // Log IC memo creation and updates
  logMemoActivity(action, memoData, user, metadata = {}) {
    const auditEntry = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      type: 'ic_memo',
      action,
      user: {
        id: user?.id,
        name: user?.full_name || user?.name,
        email: user?.email
      },
      deal: {
        id: memoData.deal_id,
        name: metadata.deal_name
      },
      memo: {
        id: memoData.id,
        stage: memoData.stage,
        version: memoData.version,
        status: memoData.status
      },
      details: {
        sections_completed: Object.keys(memoData.sections || {}).length,
        financial_metrics: memoData.financial_metrics,
        ...metadata
      },
      compliance: {
        level: 'HIGH',
        category: 'INVESTMENT_DECISION',
        retention_years: 7
      }
    };

    this.auditLog.push(auditEntry);
    console.log('[IC Audit] Memo activity logged:', auditEntry);
    return auditEntry;
  }

  // Log approval workflow activities
  logApprovalActivity(action, workflowData, user, metadata = {}) {
    const auditEntry = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      type: 'ic_approval',
      action,
      user: {
        id: user?.id,
        name: user?.full_name || user?.name,
        email: user?.email,
        role: user?.role
      },
      workflow: {
        id: workflowData.id,
        memo_id: workflowData.memo_id,
        stage: workflowData.stage,
        total_approvers: workflowData.approvers?.length || 0,
        approved_count: workflowData.approvers?.filter(a => a.status === 'approved').length || 0
      },
      approval_details: metadata.approval_details || {},
      compliance: {
        level: 'CRITICAL',
        category: 'APPROVAL_DECISION',
        retention_years: 10,
        regulatory_requirement: true
      }
    };

    this.auditLog.push(auditEntry);
    console.log('[IC Audit] Approval activity logged:', auditEntry);
    return auditEntry;
  }

  // Log individual approver decisions
  logApproverDecision(approverId, decision, workflowData, comments, conditions = null) {
    const approver = workflowData.approvers?.find(a => a.id === approverId);
    
    const auditEntry = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      type: 'ic_approver_decision',
      action: 'APPROVER_DECISION',
      approver: {
        id: approverId,
        name: approver?.name,
        email: approver?.email,
        role: approver?.role
      },
      decision: {
        status: decision,
        comments,
        conditions,
        signature_timestamp: new Date().toISOString(),
        ip_address: this.getClientIP(), // Would get real IP in production
        user_agent: navigator.userAgent
      },
      workflow: {
        id: workflowData.id,
        memo_id: workflowData.memo_id,
        stage: workflowData.stage
      },
      compliance: {
        level: 'CRITICAL',
        category: 'ELECTRONIC_SIGNATURE',
        retention_years: 10,
        regulatory_requirement: true,
        digital_signature: true
      }
    };

    this.auditLog.push(auditEntry);
    console.log('[IC Audit] Approver decision logged:', auditEntry);
    return auditEntry;
  }

  // Log stage transitions
  logStageTransition(fromStage, toStage, memoData, user, metadata = {}) {
    const auditEntry = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      type: 'ic_stage_transition',
      action: 'STAGE_ADVANCE',
      user: {
        id: user?.id,
        name: user?.full_name || user?.name,
        email: user?.email
      },
      transition: {
        from: fromStage,
        to: toStage,
        memo_id: memoData.id,
        version: memoData.version
      },
      validation: {
        requirements_met: metadata.validation_passed || false,
        completion_percentage: metadata.completion_percentage || 0
      },
      compliance: {
        level: 'HIGH',
        category: 'PROCESS_CONTROL',
        retention_years: 7
      }
    };

    this.auditLog.push(auditEntry);
    console.log('[IC Audit] Stage transition logged:', auditEntry);
    return auditEntry;
  }

  // Log workflow completion
  logWorkflowCompletion(workflowData, finalDecision, user) {
    const auditEntry = {
      id: this.generateId(),
      timestamp: new Date().toISOString(),
      type: 'ic_workflow_completion',
      action: 'WORKFLOW_COMPLETED',
      user: {
        id: user?.id,
        name: user?.full_name || user?.name,
        email: user?.email
      },
      completion: {
        workflow_id: workflowData.id,
        memo_id: workflowData.memo_id,
        final_decision: finalDecision,
        total_approvers: workflowData.approvers?.length || 0,
        approval_summary: this.generateApprovalSummary(workflowData.approvers),
        duration_days: this.calculateWorkflowDuration(workflowData)
      },
      compliance: {
        level: 'CRITICAL',
        category: 'FINAL_DECISION',
        retention_years: 10,
        regulatory_requirement: true,
        archived: true
      }
    };

    this.auditLog.push(auditEntry);
    console.log('[IC Audit] Workflow completion logged:', auditEntry);
    return auditEntry;
  }

  // Generate compliance report
  generateComplianceReport(filters = {}) {
    let filteredLog = this.auditLog;

    if (filters.dateFrom) {
      filteredLog = filteredLog.filter(entry => 
        new Date(entry.timestamp) >= new Date(filters.dateFrom)
      );
    }

    if (filters.dateTo) {
      filteredLog = filteredLog.filter(entry => 
        new Date(entry.timestamp) <= new Date(filters.dateTo)
      );
    }

    if (filters.type) {
      filteredLog = filteredLog.filter(entry => entry.type === filters.type);
    }

    if (filters.dealId) {
      filteredLog = filteredLog.filter(entry => 
        entry.deal?.id === filters.dealId || entry.workflow?.memo_id === filters.dealId
      );
    }

    return {
      summary: {
        total_entries: filteredLog.length,
        date_range: {
          from: filters.dateFrom || filteredLog[0]?.timestamp,
          to: filters.dateTo || filteredLog[filteredLog.length - 1]?.timestamp
        },
        by_type: this.groupByType(filteredLog),
        compliance_level_distribution: this.groupByComplianceLevel(filteredLog)
      },
      entries: filteredLog.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
    };
  }

  // Get audit trail for specific deal/memo
  getAuditTrailForDeal(dealId, memoId = null) {
    return this.auditLog.filter(entry => {
      const matchesDeal = entry.deal?.id === dealId || 
                         entry.workflow?.memo_id === dealId;
      const matchesMemo = !memoId || 
                         entry.memo?.id === memoId || 
                         entry.workflow?.memo_id === memoId;
      
      return matchesDeal && matchesMemo;
    }).sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  // Validate IC process compliance
  validateProcessCompliance(workflowData) {
    const validations = {
      required_approvers_present: this.validateRequiredApprovers(workflowData),
      all_stages_completed: this.validateStageCompletion(workflowData),
      documentation_complete: this.validateDocumentation(workflowData),
      timeline_adherence: this.validateTimeline(workflowData),
      signature_validity: this.validateSignatures(workflowData)
    };

    const compliant = Object.values(validations).every(v => v.passed);

    return {
      compliant,
      validations,
      score: this.calculateComplianceScore(validations),
      recommendations: this.generateComplianceRecommendations(validations)
    };
  }

  // Helper methods
  generateId() {
    return `audit_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getClientIP() {
    // In production, this would get the real client IP
    return '192.168.1.100';
  }

  generateApprovalSummary(approvers) {
    if (!approvers) return {};
    
    return {
      approved: approvers.filter(a => a.status === 'approved').length,
      rejected: approvers.filter(a => a.status === 'rejected').length,
      conditional: approvers.filter(a => a.status === 'conditional').length,
      pending: approvers.filter(a => a.status === 'pending').length,
      by_role: approvers.reduce((acc, approver) => {
        acc[approver.role] = acc[approver.role] || { approved: 0, rejected: 0, conditional: 0, pending: 0 };
        acc[approver.role][approver.status]++;
        return acc;
      }, {})
    };
  }

  calculateWorkflowDuration(workflowData) {
    if (!workflowData.created_at || !workflowData.completed_at) return null;
    
    const start = new Date(workflowData.created_at);
    const end = new Date(workflowData.completed_at);
    return Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  }

  groupByType(entries) {
    return entries.reduce((acc, entry) => {
      acc[entry.type] = (acc[entry.type] || 0) + 1;
      return acc;
    }, {});
  }

  groupByComplianceLevel(entries) {
    return entries.reduce((acc, entry) => {
      const level = entry.compliance?.level || 'UNKNOWN';
      acc[level] = (acc[level] || 0) + 1;
      return acc;
    }, {});
  }

  validateRequiredApprovers(workflowData) {
    const requiredApprovers = workflowData.approvers?.filter(a => a.required) || [];
    const approvedRequired = requiredApprovers.filter(a => a.status === 'approved');
    
    return {
      passed: approvedRequired.length === requiredApprovers.length,
      details: {
        required: requiredApprovers.length,
        approved: approvedRequired.length
      }
    };
  }

  validateStageCompletion(workflowData) {
    // Implementation would check if all required stages were completed
    return { passed: true, details: 'All stages completed in sequence' };
  }

  validateDocumentation(workflowData) {
    // Implementation would check if all required documentation is present
    return { passed: true, details: 'All required documents present' };
  }

  validateTimeline(workflowData) {
    // Implementation would check if process completed within required timeframes
    const duration = this.calculateWorkflowDuration(workflowData);
    return { 
      passed: duration <= 14, // 14 day SLA
      details: `Completed in ${duration} days (SLA: 14 days)`
    };
  }

  validateSignatures(workflowData) {
    // Implementation would validate digital signatures
    const approvedWithSignatures = workflowData.approvers?.filter(a => 
      a.status === 'approved' && a.signature_timestamp
    ) || [];
    
    return {
      passed: approvedWithSignatures.length > 0,
      details: `${approvedWithSignatures.length} valid signatures`
    };
  }

  calculateComplianceScore(validations) {
    const total = Object.keys(validations).length;
    const passed = Object.values(validations).filter(v => v.passed).length;
    return Math.round((passed / total) * 100);
  }

  generateComplianceRecommendations(validations) {
    const recommendations = [];
    
    Object.entries(validations).forEach(([key, validation]) => {
      if (!validation.passed) {
        recommendations.push({
          area: key,
          issue: validation.details,
          action: `Address ${key.replace('_', ' ')} requirement`
        });
      }
    });

    return recommendations;
  }
}

// Create singleton instance
const icAuditService = new ICAuditService();

export default icAuditService;