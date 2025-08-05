/**
 * Task Node Component
 * Phase 7.2: Custom node for workflow task management
 */

import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Card, CardContent } from '../../../ui/card';
import { Badge } from '../../../ui/badge';
import { CheckCircle, Clock, User, AlertTriangle } from 'lucide-react';

const TaskNode = ({ data, selected }) => {
  const { config } = data;
  const priority = config?.priority || 'medium';
  const assignee = config?.assignee || 'Unassigned';
  const dueDate = config?.dueDate;
  const status = config?.status || 'pending';

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'bg-red-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'in_progress': return <Clock className="w-4 h-4 text-blue-500" />;
      case 'overdue': return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  return (
    <>
      <Handle type="target" position={Position.Top} />
      <Card className={`min-w-48 ${selected ? 'ring-2 ring-blue-500' : ''}`}>
        <CardContent className="p-3">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              {getStatusIcon(status)}
              <span className="text-sm font-medium">{data.label}</span>
            </div>
            <div className={`w-2 h-2 rounded-full ${getPriorityColor(priority)}`} />
          </div>
          
          <div className="space-y-1 text-xs text-gray-600">
            <div className="flex items-center gap-1">
              <User className="w-3 h-3" />
              <span>{assignee}</span>
            </div>
            {dueDate && (
              <div className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>{new Date(dueDate).toLocaleDateString()}</span>
              </div>
            )}
          </div>
          
          <div className="mt-2">
            <Badge variant="secondary" className="text-xs">
              {priority} priority
            </Badge>
          </div>
        </CardContent>
      </Card>
      <Handle type="source" position={Position.Bottom} />
    </>
  );
};

export default memo(TaskNode);
