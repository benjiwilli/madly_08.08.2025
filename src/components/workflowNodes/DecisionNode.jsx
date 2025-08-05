/**
 * Decision Node Component
 * Phase 7.2: Conditional logic branching node
 */

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardContent } from '../../../ui/card';
import { Badge } from '../../../ui/badge';
import { GitBranch } from 'lucide-react';

const DecisionNode = ({ data, selected }) => {
  const { config } = data;
  const condition = config?.condition;

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Card className={`min-w-48 border-yellow-500 ${selected ? 'ring-2 ring-blue-500' : ''}`}>
        <CardContent className="p-3">
          <div className="flex items-center justify-center gap-2 text-yellow-600 mb-2">
            <GitBranch className="w-4 h-4" />
            <span className="text-sm font-medium">{data.label || 'Decision'}</span>
          </div>
          
          {condition && (
            <div className="text-xs text-gray-600 text-center">
              <Badge variant="outline" className="text-xs">
                {condition.left} {condition.operator} {condition.right}
              </Badge>
            </div>
          )}
        </CardContent>
      </Card>
      <Handle type="source" position={Position.Bottom} id="true" />
      <Handle type="source" position={Position.Right} id="false" />
    </>
  );
};

export default memo(DecisionNode);
