/**
 * Start Node Component
 * Phase 7.2: Workflow start trigger node
 */

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardContent } from '../../../ui/card';
import { Play } from 'lucide-react';

const StartNode = ({ data, selected }) => {
  return (
    <>
      <Card className={`min-w-32 border-green-500 ${selected ? 'ring-2 ring-blue-500' : ''}`}>
        <CardContent className="p-3">
          <div className="flex items-center justify-center gap-2 text-green-600">
            <Play className="w-4 h-4" />
            <span className="text-sm font-medium">{data.label || 'Start'}</span>
          </div>
        </CardContent>
      </Card>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
};

export default memo(StartNode);
