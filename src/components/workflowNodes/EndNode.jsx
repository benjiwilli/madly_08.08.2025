/**
 * End Node Component
 * Phase 7.2: Workflow termination node
 */

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardContent } from '../../../ui/card';
import { Square } from 'lucide-react';

const EndNode = ({ data, selected }) => {
  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Card className={`min-w-32 border-red-500 ${selected ? 'ring-2 ring-blue-500' : ''}`}>
        <CardContent className="p-3">
          <div className="flex items-center justify-center gap-2 text-destructive">
            <Square className="w-4 h-4" />
            <span className="text-sm font-medium">{data.label || 'End'}</span>
          </div>
        </CardContent>
      </Card>
    </>
  );
};

export default memo(EndNode);
