/**
 * Workflow Node Components
 * Phase 7.2: Placeholder components for remaining node types
 */

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardContent } from '../../../ui/card';

// Generic node wrapper
const createNodeComponent = (icon, label, color = 'gray') => {
  return memo(({ data, selected }) => (
    <>
      <Handle type="target" position={Position.Top} />
      <Card className={`min-w-48 border-${color}-500 ${selected ? 'ring-2 ring-blue-500' : ''}`}>
        <CardContent className="p-3">
          <div className={`flex items-center justify-center gap-2 text-${color}-600`}>
            {icon}
            <span className="text-sm font-medium">{data.label || label}</span>
          </div>
        </CardContent>
      </Card>
      <Handle type="source" position={Position.Bottom} />
    </>
  ));
};

// Export all node components
export const ParallelNode = createNodeComponent(
  <div className="w-4 h-4">⫸</div>, 
  'Parallel', 
  'purple'
);

export const MergeNode = createNodeComponent(
  <div className="w-4 h-4">⫷</div>, 
  'Merge', 
  'purple'
);

export const DelayNode = createNodeComponent(
  <div className="w-4 h-4">⏱</div>, 
  'Delay', 
  'gray'
);

export const ScriptNode = createNodeComponent(
  <div className="w-4 h-4">⚡</div>, 
  'Script', 
  'orange'
);

export const EmailNode = createNodeComponent(
  <div className="w-4 h-4">✉</div>, 
  'Email', 
  'red'
);

export const SlackNode = createNodeComponent(
  <div className="w-4 h-4">💬</div>, 
  'Slack', 
  'indigo'
);

export const DocuSignNode = createNodeComponent(
  <div className="w-4 h-4">📄</div>, 
  'DocuSign', 
  'yellow'
);

export const SalesforceNode = createNodeComponent(
  <div className="w-4 h-4">🔗</div>, 
  'Salesforce', 
  'blue'
);

export const WebhookNode = createNodeComponent(
  <div className="w-4 h-4">🔗</div>, 
  'Webhook', 
  'green'
);

export const ApiCallNode = createNodeComponent(
  <div className="w-4 h-4">🌐</div>, 
  'API Call', 
  'purple'
);

export const DueDiligenceNode = createNodeComponent(
  <div className="w-4 h-4">🔍</div>, 
  'Due Diligence', 
  'red'
);

export const LOIGenerationNode = createNodeComponent(
  <div className="w-4 h-4">📄</div>, 
  'LOI Generation', 
  'green'
);

export const ContractReviewNode = createNodeComponent(
  <div className="w-4 h-4">👁</div>, 
  'Contract Review', 
  'purple'
);

export const FinancialModelNode = createNodeComponent(
  <div className="w-4 h-4">💰</div>, 
  'Financial Model', 
  'yellow'
);

export const ApprovalWorkflowNode = createNodeComponent(
  <div className="w-4 h-4">✅</div>, 
  'Approval', 
  'green'
);

// Default exports for individual imports
const workflowNodes = {
  ParallelNode,
  MergeNode,
  DelayNode,
  ScriptNode,
  EmailNode,
  SlackNode,
  DocuSignNode,
  SalesforceNode,
  WebhookNode,
  ApiCallNode,
  DueDiligenceNode,
  LOIGenerationNode,
  ContractReviewNode,
  FinancialModelNode,
  ApprovalWorkflowNode
};

export default workflowNodes;
