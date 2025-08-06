import React, { useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Icon from '../../../components/AppIcon.jsx';

/**
 * Advanced Workflow Validation Engine
 * Provides comprehensive validation with detailed feedback and suggestions
 */
const WorkflowValidationPanel = ({ workflow, onFix, onValidate }) => {
  
  // Comprehensive validation engine
  const validationResults = useMemo(() => {
    if (!workflow || !workflow.nodes) {
      return {
        isValid: false,
        errors: [{ type: 'critical', message: 'No workflow defined', code: 'WORKFLOW_MISSING' }],
        warnings: [],
        suggestions: [],
        score: 0
      };
    }

    const errors = [];
    const warnings = [];
    const suggestions = [];
    const { nodes, edges } = workflow;

    // 1. Basic Structure Validation
    if (nodes.length === 0) {
      errors.push({
        type: 'critical',
        message: 'Workflow must contain at least one node',
        code: 'NO_NODES',
        fix: 'Add nodes from the palette'
      });
    }

    // 2. Start Node Validation
    const startNodes = nodes.filter(n => n.type === 'Start');
    if (startNodes.length === 0) {
      errors.push({
        type: 'critical',
        message: 'Workflow must have exactly one Start node',
        code: 'NO_START_NODE',
        fix: 'Add a Start node from the palette'
      });
    } else if (startNodes.length > 1) {
      errors.push({
        type: 'critical',
        message: 'Workflow cannot have multiple Start nodes',
        code: 'MULTIPLE_START_NODES',
        fix: 'Remove extra Start nodes'
      });
    }

    // 3. End Node Validation
    const endNodes = nodes.filter(n => n.type === 'End');
    if (endNodes.length === 0) {
      warnings.push({
        type: 'warning',
        message: 'Workflow should have at least one End node',
        code: 'NO_END_NODE',
        fix: 'Add an End node to properly terminate the workflow'
      });
    }

    // 4. Node Connection Validation
    nodes.forEach(node => {
      const incomingEdges = edges.filter(e => e.to.nodeId === node.id);
      const outgoingEdges = edges.filter(e => e.from.nodeId === node.id);

      // Start nodes shouldn't have incoming edges
      if (node.type === 'Start' && incomingEdges.length > 0) {
        errors.push({
          type: 'error',
          message: `Start node "${node.label}" has incoming connections`,
          code: 'START_HAS_INPUT',
          nodeId: node.id,
          fix: 'Remove incoming connections from Start node'
        });
      }

      // End nodes shouldn't have outgoing edges
      if (node.type === 'End' && outgoingEdges.length > 0) {
        errors.push({
          type: 'error',
          message: `End node "${node.label}" has outgoing connections`,
          code: 'END_HAS_OUTPUT',
          nodeId: node.id,
          fix: 'Remove outgoing connections from End node'
        });
      }

      // Non-start nodes should have incoming edges
      if (node.type !== 'Start' && incomingEdges.length === 0) {
        warnings.push({
          type: 'warning',
          message: `Node "${node.label}" is not reachable (no incoming connections)`,
          code: 'UNREACHABLE_NODE',
          nodeId: node.id,
          fix: 'Connect this node to the workflow'
        });
      }

      // Non-end nodes should have outgoing edges
      if (node.type !== 'End' && outgoingEdges.length === 0) {
        warnings.push({
          type: 'warning',
          message: `Node "${node.label}" leads nowhere (no outgoing connections)`,
          code: 'DEAD_END_NODE',
          nodeId: node.id,
          fix: 'Add connections from this node or make it an End node'
        });
      }
    });

    // 5. Edge Validation
    edges.forEach((edge, index) => {
      const fromNode = nodes.find(n => n.id === edge.from.nodeId);
      const toNode = nodes.find(n => n.id === edge.to.nodeId);

      if (!fromNode) {
        errors.push({
          type: 'error',
          message: `Edge ${index + 1} references non-existent source node`,
          code: 'INVALID_EDGE_SOURCE',
          edgeId: edge.id,
          fix: 'Remove this invalid edge'
        });
      }

      if (!toNode) {
        errors.push({
          type: 'error',
          message: `Edge ${index + 1} references non-existent target node`,
          code: 'INVALID_EDGE_TARGET',
          edgeId: edge.id,
          fix: 'Remove this invalid edge'
        });
      }
    });

    // 6. Cycle Detection
    const detectCycles = () => {
      const visited = new Set();
      const recursionStack = new Set();
      
      const hasCycle = (nodeId) => {
        if (recursionStack.has(nodeId)) return true;
        if (visited.has(nodeId)) return false;
        
        visited.add(nodeId);
        recursionStack.add(nodeId);
        
        const outgoingEdges = edges.filter(e => e.from.nodeId === nodeId);
        for (const edge of outgoingEdges) {
          if (hasCycle(edge.to.nodeId)) return true;
        }
        
        recursionStack.delete(nodeId);
        return false;
      };
      
      for (const node of nodes) {
        if (hasCycle(node.id)) {
          return true;
        }
      }
      return false;
    };

    if (detectCycles()) {
      errors.push({
        type: 'error',
        message: 'Workflow contains circular dependencies',
        code: 'CIRCULAR_DEPENDENCY',
        fix: 'Remove connections that create loops'
      });
    }

    // 7. Node Configuration Validation
    nodes.forEach(node => {
      const config = node.config || {};

      switch (node.type) {
        case 'Task':
          if (!config.name || config.name.trim() === '') {
            warnings.push({
              type: 'warning',
              message: `Task node "${node.label}" has no name configured`,
              code: 'MISSING_TASK_NAME',
              nodeId: node.id,
              fix: 'Configure task name in node properties'
            });
          }
          if (!config.assignee) {
            suggestions.push({
              type: 'suggestion',
              message: `Consider assigning "${node.label}" to a specific user or team`,
              code: 'SUGGEST_ASSIGNEE',
              nodeId: node.id
            });
          }
          break;

        case 'Approval':
          if (!config.approver) {
            warnings.push({
              type: 'warning',
              message: `Approval node "${node.label}" has no approver configured`,
              code: 'MISSING_APPROVER',
              nodeId: node.id,
              fix: 'Configure approver in node properties'
            });
          }
          break;

        case 'Webhook':
          if (!config.url) {
            errors.push({
              type: 'error',
              message: `Webhook node "${node.label}" has no URL configured`,
              code: 'MISSING_WEBHOOK_URL',
              nodeId: node.id,
              fix: 'Configure webhook URL in node properties'
            });
          } else if (!isValidUrl(config.url)) {
            errors.push({
              type: 'error',
              message: `Webhook node "${node.label}" has invalid URL`,
              code: 'INVALID_WEBHOOK_URL',
              nodeId: node.id,
              fix: 'Provide a valid HTTP/HTTPS URL'
            });
          }
          break;

        case 'Wait':
          if (config.waitType === 'duration' && (!config.duration || config.duration <= 0)) {
            warnings.push({
              type: 'warning',
              message: `Wait node "${node.label}" has invalid duration`,
              code: 'INVALID_WAIT_DURATION',
              nodeId: node.id,
              fix: 'Set a positive duration value'
            });
          }
          break;
        default:
          // Unknown node type - no specific validation needed
          break;
      }
    });

    // 8. Performance Suggestions
    if (nodes.length > 20) {
      suggestions.push({
        type: 'suggestion',
        message: 'Large workflow detected. Consider breaking into smaller sub-workflows',
        code: 'LARGE_WORKFLOW'
      });
    }

    if (nodes.filter(n => n.type === 'Approval').length > 5) {
      suggestions.push({
        type: 'suggestion',
        message: 'Multiple approval nodes may slow down the process',
        code: 'MANY_APPROVALS'
      });
    }

    // 9. Best Practice Suggestions
    const hasDocumentation = nodes.some(n => n.config?.description);
    if (!hasDocumentation) {
      suggestions.push({
        type: 'suggestion',
        message: 'Add descriptions to nodes for better documentation',
        code: 'MISSING_DOCUMENTATION'
      });
    }

    // Calculate overall score
    const totalIssues = errors.length + warnings.length;
    const maxScore = 100;
    const score = Math.max(0, maxScore - (errors.length * 20) - (warnings.length * 10));

    return {
      isValid: errors.length === 0,
      errors,
      warnings,
      suggestions,
      score,
      nodeCount: nodes.length,
      edgeCount: edges.length
    };
  }, [workflow]);

  // Helper function to validate URLs
  const isValidUrl = (string) => {
    try {
      new URL(string);
      return true;
    } catch (_) {
      return false;
    }
  };

  // Get icon for issue type
  const getIssueIcon = (type) => {
    switch (type) {
      case 'critical':
      case 'error':
        return 'AlertCircle';
      case 'warning':
        return 'AlertTriangle';
      case 'suggestion':
        return 'Lightbulb';
      default:
        return 'Info';
    }
  };

  // Get color for issue type
  const getIssueColor = (type) => {
    switch (type) {
      case 'critical':
        return 'text-destructive bg-destructive/5 border-destructive/20';
      case 'error':
        return 'text-destructive bg-destructive/5 border-destructive/20';
      case 'warning':
        return 'text-warning bg-warning/5 border-warning/20';
      case 'suggestion':
        return 'text-primary bg-primary/5 border-primary/20';
      default:
        return 'text-muted-foreground bg-muted/50 border-border';
    }
  };

  // Get score color
  const getScoreColor = (score) => {
    if (score >= 80) return 'text-success';
    if (score >= 60) return 'text-warning';
    return 'text-destructive';
  };

  // Handle fix action
  const handleFix = (issue) => {
    if (onFix) {
      onFix(issue);
    }
  };

  const allIssues = [
    ...validationResults.errors,
    ...validationResults.warnings,
    ...validationResults.suggestions
  ];

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg flex items-center gap-2">
            <Icon name="Shield" size={18} />
            Workflow Validation
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className={`text-lg font-bold ${getScoreColor(validationResults.score)}`}>
              {validationResults.score}/100
            </div>
            <Button size="sm" variant="outline" onClick={() => onValidate?.()}>
              <Icon name="RefreshCw" size={14} className="mr-1" />
              Re-validate
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-muted/50 rounded">
            <div className="text-lg font-bold text-foreground">{validationResults.nodeCount}</div>
            <div className="text-xs text-muted-foreground">Nodes</div>
          </div>
          <div className="text-center p-3 bg-muted/50 rounded">
            <div className="text-lg font-bold text-foreground">{validationResults.edgeCount}</div>
            <div className="text-xs text-muted-foreground">Connections</div>
          </div>
          <div className="text-center p-3 bg-destructive/5 rounded">
            <div className="text-lg font-bold text-destructive">{validationResults.errors.length}</div>
            <div className="text-xs text-destructive">Errors</div>
          </div>
          <div className="text-center p-3 bg-warning/5 rounded">
            <div className="text-lg font-bold text-warning">{validationResults.warnings.length}</div>
            <div className="text-xs text-warning">Warnings</div>
          </div>
        </div>

        {/* Status */}
        {validationResults.isValid ? (
          <div className="flex items-center gap-2 p-3 bg-success/5 border border-success/20 rounded">
            <Icon name="CheckCircle" size={16} className="text-success" />
            <span className="text-green-800 font-medium">Workflow is valid and ready to use!</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 p-3 bg-destructive/5 border border-destructive/20 rounded">
            <Icon name="XCircle" size={16} className="text-destructive" />
            <span className="text-red-800 font-medium">
              Workflow has {validationResults.errors.length} error(s) that must be fixed
            </span>
          </div>
        )}

        {/* Issues List */}
        {allIssues.length > 0 && (
          <div className="space-y-2 max-h-64 overflow-y-auto">
            <h4 className="font-medium text-sm">Issues & Suggestions</h4>
            {allIssues.map((issue, index) => (
              <div
                key={index}
                className={`flex items-start gap-3 p-3 rounded border ${getIssueColor(issue.type)}`}
              >
                <Icon name={getIssueIcon(issue.type)} size={16} className="mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{issue.message}</p>
                  {issue.fix && (
                    <p className="text-xs mt-1 opacity-80">Fix: {issue.fix}</p>
                  )}
                  {issue.code && (
                    <p className="text-xs mt-1 font-mono opacity-60">{issue.code}</p>
                  )}
                </div>
                {issue.fix && onFix && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleFix(issue)}
                    className="flex-shrink-0"
                  >
                    <Icon name="Wrench" size={12} />
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}

        {allIssues.length === 0 && validationResults.isValid && (
          <div className="text-center py-8 text-muted-foreground">
            <Icon name="CheckCircle2" size={32} className="mx-auto mb-2 text-green-500" />
            <p>Perfect! No issues found.</p>
            <p className="text-xs mt-1">Your workflow follows all best practices.</p>
          </div>
        )}

        {/* Quick Actions */}
        {(validationResults.errors.length > 0 || validationResults.warnings.length > 0) && (
          <div className="pt-3 border-t">
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  // Auto-fix common issues
                  const fixableIssues = allIssues.filter(issue => issue.fix && issue.code);
                  fixableIssues.forEach(issue => handleFix(issue));
                }}
                disabled={!onFix}
              >
                <Icon name="Zap" size={14} className="mr-1" />
                Auto-fix ({allIssues.filter(i => i.fix).length})
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  // Export validation report
                  const report = {
                    timestamp: new Date().toISOString(),
                    workflow: workflow.name || 'Untitled Workflow',
                    score: validationResults.score,
                    issues: allIssues
                  };
                  console.log('Validation Report:', report);
                }}
              >
                <Icon name="Download" size={14} className="mr-1" />
                Export Report
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default WorkflowValidationPanel;
