/**
 * Workflow Monitoring Dashboard
 * Phase 7.2: Real-time workflow execution monitoring and management
 * Provides comprehensive workflow instance tracking and performance analytics
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Play, 
  Pause, 
  Square,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Filter,
  Search,
  Eye,
  Download
} from 'lucide-react';
import { workflowEngine, EXECUTION_STATUS } from '@/services/workflowEngine';
import { enterpriseManager } from '@/utils/enterprise';
import { formatDistanceToNow, format } from 'date-fns';

const WorkflowMonitoringDashboard = ({ dealId = null, organizationId = null }) => {
  // State management
  const [workflowInstances, setWorkflowInstances] = useState([]);
  const [selectedInstance, setSelectedInstance] = useState(null);
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    dealId: dealId || '',
    search: '',
    dateRange: '7d'
  });
  const [statistics, setStatistics] = useState({
    total: 0,
    running: 0,
    completed: 0,
    failed: 0,
    avgDuration: 0
  });
  const [showInstanceDetail, setShowInstanceDetail] = useState(false);
  const [executionLogs, setExecutionLogs] = useState([]);
  const [performanceMetrics, setPerformanceMetrics] = useState([]);

  // Load workflow instances
  const loadWorkflowInstances = useCallback(async () => {
    try {
      setLoading(true);
      
      const query = {
        ...filters,
        organizationId: organizationId || enterpriseManager.getCurrentOrganization()?.id
      };

      const instances = await workflowEngine.getWorkflowInstances(query);
      setWorkflowInstances(instances);

      // Calculate statistics
      const stats = {
        total: instances.length,
        running: instances.filter(i => i.status === EXECUTION_STATUS.RUNNING).length,
        completed: instances.filter(i => i.status === EXECUTION_STATUS.COMPLETED).length,
        failed: instances.filter(i => i.status === EXECUTION_STATUS.FAILED).length,
        avgDuration: calculateAverageDuration(instances)
      };
      setStatistics(stats);

    } catch (error) {
      console.error('Failed to load workflow instances:', error);
    } finally {
      setLoading(false);
    }
  }, [filters, organizationId]);

  // Load performance metrics
  const loadPerformanceMetrics = useCallback(async () => {
    try {
      const metrics = await workflowEngine.getPerformanceMetrics({
        organizationId: organizationId || enterpriseManager.getCurrentOrganization()?.id,
        dateRange: filters.dateRange
      });
      setPerformanceMetrics(metrics);
    } catch (error) {
      console.error('Failed to load performance metrics:', error);
    }
  }, [filters.dateRange, organizationId]);

  useEffect(() => {
    loadWorkflowInstances();
    loadPerformanceMetrics();
  }, [loadWorkflowInstances, loadPerformanceMetrics]);

  // Refresh every 30 seconds for running workflows
  useEffect(() => {
    const interval = setInterval(() => {
      const hasRunningWorkflows = workflowInstances.some(
        instance => instance.status === EXECUTION_STATUS.RUNNING
      );
      
      if (hasRunningWorkflows) {
        loadWorkflowInstances();
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [workflowInstances, loadWorkflowInstances]);

  const calculateAverageDuration = (instances) => {
    const completed = instances.filter(i => 
      i.status === EXECUTION_STATUS.COMPLETED && i.completed_at && i.started_at
    );
    
    if (completed.length === 0) return 0;
    
    const totalDuration = completed.reduce((sum, instance) => {
      const duration = new Date(instance.completed_at) - new Date(instance.started_at);
      return sum + duration;
    }, 0);
    
    return Math.round(totalDuration / completed.length / 1000 / 60); // minutes
  };

  const getStatusColor = (status) => {
    switch (status) {
      case EXECUTION_STATUS.RUNNING:
        return 'bg-blue-100 text-blue-800';
      case EXECUTION_STATUS.COMPLETED:
        return 'bg-green-100 text-green-800';
      case EXECUTION_STATUS.FAILED:
        return 'bg-red-100 text-red-800';
      case EXECUTION_STATUS.PAUSED:
        return 'bg-yellow-100 text-yellow-800';
      case EXECUTION_STATUS.CANCELLED:
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case EXECUTION_STATUS.RUNNING:
        return <Play className="w-4 h-4" />;
      case EXECUTION_STATUS.COMPLETED:
        return <CheckCircle className="w-4 h-4" />;
      case EXECUTION_STATUS.FAILED:
        return <AlertTriangle className="w-4 h-4" />;
      case EXECUTION_STATUS.PAUSED:
        return <Pause className="w-4 h-4" />;
      case EXECUTION_STATUS.CANCELLED:
        return <Square className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const calculateProgress = (instance) => {
    if (!instance.current_step || !instance.total_steps) return 0;
    return Math.round((instance.current_step / instance.total_steps) * 100);
  };

  const viewInstanceDetail = async (instance) => {
    try {
      setSelectedInstance(instance);
      
      // Load execution logs
      const logs = await workflowEngine.getExecutionLogs(instance.id);
      setExecutionLogs(logs);
      
      setShowInstanceDetail(true);
    } catch (error) {
      console.error('Failed to load instance details:', error);
    }
  };

  const controlWorkflow = async (instanceId, action) => {
    try {
      switch (action) {
        case 'pause':
          await workflowEngine.pauseWorkflow(instanceId);
          break;
        case 'resume':
          await workflowEngine.resumeWorkflow(instanceId);
          break;
        case 'cancel':
          await workflowEngine.cancelWorkflow(instanceId);
          break;
        case 'retry':
          await workflowEngine.retryWorkflow(instanceId);
          break;
        default:
          break;
      }
      
      // Refresh instances
      loadWorkflowInstances();
    } catch (error) {
      console.error(`Failed to ${action} workflow:`, error);
      alert(`Failed to ${action} workflow: ${error.message}`);
    }
  };

  const exportWorkflowData = async () => {
    try {
      const data = {
        instances: workflowInstances,
        statistics,
        metrics: performanceMetrics,
        exportedAt: new Date().toISOString()
      };
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `workflow-report-${format(new Date(), 'yyyy-MM-dd')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export workflow data:', error);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Workflow Monitoring</h2>
          <p className="text-gray-600">Real-time workflow execution tracking and analytics</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={loadWorkflowInstances} disabled={loading}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline" onClick={exportWorkflowData}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Total Workflows</p>
                <p className="text-2xl font-bold">{statistics.total}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Play className="w-4 h-4 text-blue-600" />
              <div>
                <p className="text-sm text-gray-600">Running</p>
                <p className="text-2xl font-bold text-blue-600">{statistics.running}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-green-600">{statistics.completed}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <div>
                <p className="text-sm text-gray-600">Failed</p>
                <p className="text-2xl font-bold text-red-600">{statistics.failed}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-600" />
              <div>
                <p className="text-sm text-gray-600">Avg Duration</p>
                <p className="text-2xl font-bold">{statistics.avgDuration}m</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              <span className="text-sm font-medium">Filters:</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4" />
              <Input
                placeholder="Search workflows..."
                value={filters.search}
                onChange={(e) => setFilters({ ...filters, search: e.target.value })}
                className="w-64"
              />
            </div>

            <Select
              value={filters.status}
              onValueChange={(value) => setFilters({ ...filters, status: value })}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value={EXECUTION_STATUS.RUNNING}>Running</SelectItem>
                <SelectItem value={EXECUTION_STATUS.COMPLETED}>Completed</SelectItem>
                <SelectItem value={EXECUTION_STATUS.FAILED}>Failed</SelectItem>
                <SelectItem value={EXECUTION_STATUS.PAUSED}>Paused</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={filters.dateRange}
              onValueChange={(value) => setFilters({ ...filters, dateRange: value })}
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1d">Last 24h</SelectItem>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 90 days</SelectItem>
              </SelectContent>
            </Select>

            {dealId && (
              <Input
                placeholder="Deal ID"
                value={filters.dealId}
                onChange={(e) => setFilters({ ...filters, dealId: e.target.value })}
                className="w-32"
              />
            )}
          </div>
        </CardContent>
      </Card>

      {/* Workflow Instances Table */}
      <Card>
        <CardHeader>
          <CardTitle>Workflow Instances</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">Loading workflow instances...</div>
          ) : workflowInstances.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No workflow instances found matching your criteria
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Workflow</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Deal</TableHead>
                  <TableHead>Started</TableHead>
                  <TableHead>Duration</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workflowInstances.map((instance) => (
                  <TableRow key={instance.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{instance.workflow_definition?.name || 'Unknown'}</div>
                        <div className="text-sm text-gray-500">v{instance.workflow_definition?.version}</div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <Badge className={getStatusColor(instance.status)}>
                        <div className="flex items-center gap-1">
                          {getStatusIcon(instance.status)}
                          {instance.status}
                        </div>
                      </Badge>
                    </TableCell>
                    
                    <TableCell>
                      <div className="w-20">
                        <Progress value={calculateProgress(instance)} className="h-2" />
                        <div className="text-xs text-gray-500 mt-1">
                          {instance.current_step || 0}/{instance.total_steps || 0}
                        </div>
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      {instance.context?.deal_id ? (
                        <span className="text-blue-600">#{instance.context.deal_id}</span>
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </TableCell>
                    
                    <TableCell>
                      <div className="text-sm">
                        {instance.started_at 
                          ? formatDistanceToNow(new Date(instance.started_at), { addSuffix: true })
                          : 'Not started'
                        }
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="text-sm">
                        {instance.completed_at && instance.started_at ? (
                          `${Math.round((new Date(instance.completed_at) - new Date(instance.started_at)) / 1000 / 60)}m`
                        ) : instance.started_at ? (
                          `${Math.round((new Date() - new Date(instance.started_at)) / 1000 / 60)}m`
                        ) : '-'}
                      </div>
                    </TableCell>
                    
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => viewInstanceDetail(instance)}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        
                        {instance.status === EXECUTION_STATUS.RUNNING && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => controlWorkflow(instance.id, 'pause')}
                          >
                            <Pause className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {instance.status === EXECUTION_STATUS.PAUSED && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => controlWorkflow(instance.id, 'resume')}
                          >
                            <Play className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {instance.status === EXECUTION_STATUS.FAILED && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => controlWorkflow(instance.id, 'retry')}
                          >
                            <RotateCcw className="w-4 h-4" />
                          </Button>
                        )}
                        
                        {[EXECUTION_STATUS.RUNNING, EXECUTION_STATUS.PAUSED].includes(instance.status) && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => controlWorkflow(instance.id, 'cancel')}
                          >
                            <Square className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* Instance Detail Dialog */}
      <Dialog open={showInstanceDetail} onOpenChange={setShowInstanceDetail}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>
              Workflow Instance Details: {selectedInstance?.workflow_definition?.name}
            </DialogTitle>
          </DialogHeader>
          
          {selectedInstance && (
            <Tabs defaultValue="overview" className="w-full">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="logs">Execution Logs</TabsTrigger>
                <TabsTrigger value="context">Context</TabsTrigger>
              </TabsList>
              
              <TabsContent value="overview" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm font-medium mb-1">Status</div>
                    <Badge className={getStatusColor(selectedInstance.status)}>
                      {selectedInstance.status}
                    </Badge>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium mb-1">Progress</div>
                    <div className="mt-1">
                      <Progress value={calculateProgress(selectedInstance)} />
                      <div className="text-sm text-gray-500">
                        Step {selectedInstance.current_step || 0} of {selectedInstance.total_steps || 0}
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium mb-1">Started At</div>
                    <div>{selectedInstance.started_at ? format(new Date(selectedInstance.started_at), 'PPpp') : 'Not started'}</div>
                  </div>
                  
                  <div>
                    <div className="text-sm font-medium mb-1">Completed At</div>
                    <div>{selectedInstance.completed_at ? format(new Date(selectedInstance.completed_at), 'PPpp') : 'Not completed'}</div>
                  </div>
                </div>
                
                {selectedInstance.error && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Error:</strong> {selectedInstance.error}
                    </AlertDescription>
                  </Alert>
                )}
              </TabsContent>
              
              <TabsContent value="logs">
                <ScrollArea className="h-96">
                  <div className="space-y-2">
                    {executionLogs.map((log, index) => (
                      <div key={index} className="p-2 bg-gray-50 rounded text-sm">
                        <div className="flex items-center justify-between mb-1">
                          <Badge variant="outline">{log.level}</Badge>
                          <span className="text-xs text-gray-500">
                            {format(new Date(log.timestamp), 'HH:mm:ss')}
                          </span>
                        </div>
                        <div>{log.message}</div>
                        {log.details && (
                          <pre className="text-xs mt-1 text-gray-600">
                            {JSON.stringify(log.details, null, 2)}
                          </pre>
                        )}
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="context">
                <ScrollArea className="h-96">
                  <pre className="text-sm">
                    {JSON.stringify(selectedInstance.context, null, 2)}
                  </pre>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default WorkflowMonitoringDashboard;
