/**
 * Advanced Visual Workflow Designer
 * Phase 7.2: No-code workflow automation with drag-drop interface
 * Built on React Flow with custom node types and conditional logic
 */

import React, { useState, useCallback, useEffect } from 'react';
import {
  ReactFlow,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  MiniMap,
  Panel
} from '@reaflow/core';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Save, 
  Play, 
  Square, 
  Settings, 
  Plus, 
  Trash2, 
  Upload,
  Zap,
  Clock,
  Mail,
  FileText,
  CheckCircle,
  GitBranch,
  Database,
  Users
} from 'lucide-react';
import { workflowEngine, NODE_TYPES, EXECUTION_STATUS } from '@/services/workflowEngine';
import { enterpriseManager } from '@/utils/enterprise';

// Custom Node Components
const CustomNode = ({ data, type, selected }) => {
  const getNodeIcon = () => {
    switch (type) {
      case NODE_TYPES.START: return <Play className="w-4 h-4" />;
      case NODE_TYPES.END: return <Square className="w-4 h-4" />;
      case NODE_TYPES.TASK: return <CheckCircle className="w-4 h-4" />;
      case NODE_TYPES.APPROVAL: return <Users className="w-4 h-4" />;
      case NODE_TYPES.CONDITION: return <GitBranch className="w-4 h-4" />;
      case NODE_TYPES.INTEGRATION: return <Zap className="w-4 h-4" />;
      case NODE_TYPES.TIMER: return <Clock className="w-4 h-4" />;
      case NODE_TYPES.NOTIFICATION: return <Mail className="w-4 h-4" />;
      case NODE_TYPES.DOCUMENT: return <FileText className="w-4 h-4" />;
      case NODE_TYPES.DATA_TRANSFORM: return <Database className="w-4 h-4" />;
      default: return <CheckCircle className="w-4 h-4" />;
    }
  };

  const getNodeColor = () => {
    switch (type) {
      case NODE_TYPES.START: return 'bg-green-100 border-green-300';
      case NODE_TYPES.END: return 'bg-red-100 border-red-300';
      case NODE_TYPES.TASK: return 'bg-blue-100 border-blue-300';
      case NODE_TYPES.APPROVAL: return 'bg-orange-100 border-orange-300';
      case NODE_TYPES.CONDITION: return 'bg-purple-100 border-purple-300';
      case NODE_TYPES.INTEGRATION: return 'bg-yellow-100 border-yellow-300';
      case NODE_TYPES.TIMER: return 'bg-gray-100 border-gray-300';
      case NODE_TYPES.NOTIFICATION: return 'bg-indigo-100 border-indigo-300';
      case NODE_TYPES.DOCUMENT: return 'bg-pink-100 border-pink-300';
      case NODE_TYPES.DATA_TRANSFORM: return 'bg-teal-100 border-teal-300';
      default: return 'bg-gray-100 border-gray-300';
    }
  };

  return (
    <div className={`
      px-4 py-2 rounded-lg border-2 min-w-32 text-center
      ${getNodeColor()}
      ${selected ? 'ring-2 ring-blue-500' : ''}
      transition-all duration-200 hover:shadow-md
    `}>
      <div className="flex items-center justify-center gap-2 mb-1">
        {getNodeIcon()}
        <span className="text-sm font-medium">
          {data.title || type.replace('_', ' ').toUpperCase()}
        </span>
      </div>
      {data.description && (
        <div className="text-xs text-gray-600 truncate">
          {data.description}
        </div>
      )}
      {data.status && (
        <Badge variant="outline" className="mt-1 text-xs">
          {data.status}
        </Badge>
      )}
    </div>
  );
};

// Node types for React Flow
const nodeTypes = {
  [NODE_TYPES.START]: CustomNode,
  [NODE_TYPES.END]: CustomNode,
  [NODE_TYPES.TASK]: CustomNode,
  [NODE_TYPES.APPROVAL]: CustomNode,
  [NODE_TYPES.CONDITION]: CustomNode,
  [NODE_TYPES.INTEGRATION]: CustomNode,
  [NODE_TYPES.TIMER]: CustomNode,
  [NODE_TYPES.NOTIFICATION]: CustomNode,
  [NODE_TYPES.DOCUMENT]: CustomNode,
  [NODE_TYPES.DATA_TRANSFORM]: CustomNode
};

const AdvancedWorkflowDesigner = ({ 
  workflowId = null, 
  dealId = null,
  onSave,
  onExecute 
}) => {
  // State management
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [workflowName, setWorkflowName] = useState('New Workflow');
  const [workflowDescription, setWorkflowDescription] = useState('');
  const [workflowCategory, setWorkflowCategory] = useState('custom');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(null);
  const [showNodePalette, setShowNodePalette] = useState(true);
  const [showNodeInspector, setShowNodeInspector] = useState(false);
  const [showTemplateLibrary, setShowTemplateLibrary] = useState(false);
  const [workflows, setWorkflows] = useState([]);
  const [nodeIdCounter, setNodeIdCounter] = useState(1);

  // Node palette options
  const nodePaletteItems = [
    { type: NODE_TYPES.START, label: 'Start', icon: <Play className="w-4 h-4" /> },
    { type: NODE_TYPES.END, label: 'End', icon: <Square className="w-4 h-4" /> },
    { type: NODE_TYPES.TASK, label: 'Task', icon: <CheckCircle className="w-4 h-4" /> },
    { type: NODE_TYPES.APPROVAL, label: 'Approval', icon: <Users className="w-4 h-4" /> },
    { type: NODE_TYPES.CONDITION, label: 'Condition', icon: <GitBranch className="w-4 h-4" /> },
    { type: NODE_TYPES.INTEGRATION, label: 'Integration', icon: <Zap className="w-4 h-4" /> },
    { type: NODE_TYPES.TIMER, label: 'Timer', icon: <Clock className="w-4 h-4" /> },
    { type: NODE_TYPES.NOTIFICATION, label: 'Notification', icon: <Mail className="w-4 h-4" /> },
    { type: NODE_TYPES.DOCUMENT, label: 'Document', icon: <FileText className="w-4 h-4" /> },
    { type: NODE_TYPES.DATA_TRANSFORM, label: 'Transform', icon: <Database className="w-4 h-4" /> }
  ];

  // Load workflow data
  const loadWorkflow = useCallback(async (id) => {
    try {
      const workflow = await workflowEngine.getWorkflowDefinition(id);
      if (workflow) {
        setWorkflowName(workflow.name);
        setWorkflowDescription(workflow.description);
        setWorkflowCategory(workflow.category);
        
        if (workflow.definition) {
          setNodes(workflow.definition.nodes || []);
          setEdges(workflow.definition.edges || []);
        }
      }
    } catch (error) {
      console.error('Failed to load workflow:', error);
    }
  }, [setNodes, setEdges]);

  const loadWorkflowTemplates = useCallback(async () => {
    try {
      const templates = await workflowEngine.getWorkflowDefinitions({ isTemplate: true });
      setWorkflows(templates);
    } catch (error) {
      console.error('Failed to load workflow templates:', error);
    }
  }, []);

  useEffect(() => {
    if (workflowId) {
      loadWorkflow(workflowId);
    }
    loadWorkflowTemplates();
  }, [workflowId, loadWorkflow, loadWorkflowTemplates]);

  // Connection callback
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  // Node selection
  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setSelectedEdge(null);
    setShowNodeInspector(true);
  }, []);

  // Edge selection
  const onEdgeClick = useCallback((event, edge) => {
    setSelectedEdge(edge);
    setSelectedNode(null);
    setShowNodeInspector(true);
  }, []);

  // Add new node
  const addNode = useCallback((nodeType) => {
    const newNode = {
      id: `node_${nodeIdCounter}`,
      type: nodeType,
      position: { x: 250, y: 250 },
      data: {
        title: `${nodeType.replace('_', ' ')} ${nodeIdCounter}`,
        description: '',
        ...getDefaultNodeData(nodeType)
      }
    };

    setNodes((nds) => [...nds, newNode]);
    setNodeIdCounter(prev => prev + 1);
    setSelectedNode(newNode);
    setShowNodeInspector(true);
  }, [nodeIdCounter, setNodes]);

  const getDefaultNodeData = (nodeType) => {
    switch (nodeType) {
      case NODE_TYPES.TASK:
        return {
          assignee: '',
          priority: 'medium',
          duration: 1
        };
      case NODE_TYPES.APPROVAL:
        return {
          approvers: [],
          approval_type: 'any'
        };
      case NODE_TYPES.CONDITION:
        return {
          condition: {
            field: '',
            operator: 'equals',
            value: ''
          }
        };
      case NODE_TYPES.TIMER:
        return {
          delay: 5
        };
      case NODE_TYPES.NOTIFICATION:
        return {
          notification_type: 'email',
          recipients: [],
          subject: '',
          message: ''
        };
      default:
        return {};
    }
  };

  // Delete selected node or edge
  const deleteSelected = useCallback(() => {
    if (selectedNode) {
      setNodes((nds) => nds.filter((node) => node.id !== selectedNode.id));
      setEdges((eds) => eds.filter((edge) => 
        edge.source !== selectedNode.id && edge.target !== selectedNode.id
      ));
      setSelectedNode(null);
    }
    if (selectedEdge) {
      setEdges((eds) => eds.filter((edge) => edge.id !== selectedEdge.id));
      setSelectedEdge(null);
    }
    setShowNodeInspector(false);
  }, [selectedNode, selectedEdge, setNodes, setEdges]);

  // Update node data
  const updateNodeData = useCallback((nodeId, newData) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...newData } }
          : node
      )
    );
  }, [setNodes]);

  // Save workflow
  const saveWorkflow = async () => {
    try {
      const workflowData = {
        name: workflowName,
        description: workflowDescription,
        category: workflowCategory,
        definition: { nodes, edges },
        metadata: {
          nodeCount: nodes.length,
          edgeCount: edges.length,
          lastModified: new Date().toISOString()
        }
      };

      let result;
      if (workflowId) {
        result = await workflowEngine.updateWorkflowDefinition(workflowId, workflowData);
      } else {
        result = await workflowEngine.createWorkflowDefinition(workflowData);
      }

      if (onSave) {
        onSave(result);
      }

      console.log('Workflow saved successfully');
    } catch (error) {
      console.error('Failed to save workflow:', error);
    }
  };

  // Validate workflow
  const validateWorkflow = async () => {
    try {
      const validation = await workflowEngine.validateWorkflowDefinition({ nodes, edges });
      
      if (!validation.isValid) {
        alert(`Workflow validation failed:\n${validation.errors.join('\n')}`);
        return false;
      }

      if (validation.warnings.length > 0) {
        // Use window.confirm for browser compatibility
        const proceed = window.confirm(
          `Workflow has warnings:\n${validation.warnings.join('\n')}\n\nProceed anyway?`
        );
        if (!proceed) return false;
      }

      return true;
    } catch (error) {
      console.error('Failed to validate workflow:', error);
      return false;
    }
  };

  // Execute workflow
  const executeWorkflow = async () => {
    try {
      if (!dealId) {
        alert('Deal ID is required to execute workflow');
        return;
      }

      // Validate before execution
      const isValid = await validateWorkflow();
      if (!isValid) return;

      // Save workflow first if it has changes
      await saveWorkflow();

      setIsExecuting(true);
      const instance = await workflowEngine.startWorkflow(workflowId, dealId, {
        deal_id: dealId,
        initiated_by: enterpriseManager.currentUser?.id,
        initiated_at: new Date().toISOString()
      });

      setExecutionStatus(instance.status);
      
      if (onExecute) {
        onExecute(instance);
      }

      console.log('Workflow execution started:', instance.id);
    } catch (error) {
      console.error('Failed to execute workflow:', error);
      alert('Failed to execute workflow: ' + error.message);
    } finally {
      setIsExecuting(false);
    }
  };

  // Load template
  const loadTemplate = (template) => {
    setWorkflowName(template.name);
    setWorkflowDescription(template.description);
    setWorkflowCategory(template.category);
    
    if (template.definition) {
      setNodes(template.definition.nodes || []);
      setEdges(template.definition.edges || []);
    }
    
    setShowTemplateLibrary(false);
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b p-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Input
            value={workflowName}
            onChange={(e) => setWorkflowName(e.target.value)}
            className="text-lg font-semibold border-none px-0 focus:ring-0"
            placeholder="Workflow Name"
          />
          {executionStatus && (
            <Badge variant={executionStatus === EXECUTION_STATUS.COMPLETED ? 'success' : 'secondary'}>
              {executionStatus}
            </Badge>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowTemplateLibrary(true)}
          >
            <Upload className="w-4 h-4 mr-2" />
            Templates
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={validateWorkflow}
          >
            <Settings className="w-4 h-4 mr-2" />
            Validate
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={saveWorkflow}
          >
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
          <Button
            size="sm"
            onClick={executeWorkflow}
            disabled={isExecuting || !dealId}
          >
            <Play className="w-4 h-4 mr-2" />
            {isExecuting ? 'Executing...' : 'Execute'}
          </Button>
        </div>
      </div>

      <div className="flex-1 flex">
        {/* Node Palette */}
        {showNodePalette && (
          <div className="w-64 bg-white border-r p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Node Palette</h3>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowNodePalette(false)}
              >
                ×
              </Button>
            </div>
            
            <div className="space-y-2">
              {nodePaletteItems.map((item) => (
                <Button
                  key={item.type}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => addNode(item.type)}
                >
                  {item.icon}
                  <span className="ml-2">{item.label}</span>
                </Button>
              ))}
            </div>

            <div className="mt-6">
              <h4 className="font-medium mb-2">Workflow Info</h4>
              <div className="space-y-2 text-sm text-gray-600">
                <div>Nodes: {nodes.length}</div>
                <div>Edges: {edges.length}</div>
                <div>Category: {workflowCategory}</div>
              </div>
            </div>
          </div>
        )}

        {/* Main Canvas */}
        <div className="flex-1 relative">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            nodeTypes={nodeTypes}
            fitView
            snapToGrid
            snapGrid={[20, 20]}
          >
            <Controls />
            <MiniMap />
            <Background variant="dots" gap={20} size={1} />
            
            <Panel position="top-left">
              {!showNodePalette && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowNodePalette(true)}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              )}
            </Panel>

            <Panel position="top-right">
              <div className="flex gap-2">
                {(selectedNode || selectedEdge) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={deleteSelected}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </Panel>
          </ReactFlow>
        </div>

        {/* Node Inspector */}
        {showNodeInspector && (selectedNode || selectedEdge) && (
          <NodeInspector
            node={selectedNode}
            edge={selectedEdge}
            onUpdateNode={updateNodeData}
            onClose={() => setShowNodeInspector(false)}
          />
        )}
      </div>

      {/* Template Library Dialog */}
      <Dialog open={showTemplateLibrary} onOpenChange={setShowTemplateLibrary}>
        <DialogContent className="max-w-4xl max-h-[80vh]">
          <DialogHeader>
            <DialogTitle>Workflow Templates</DialogTitle>
          </DialogHeader>
          
          <ScrollArea className="h-96">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workflows.map((template) => (
                <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-lg">{template.name}</CardTitle>
                    <Badge variant="outline">{template.category}</Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-gray-600 mb-4">{template.description}</p>
                    <div className="flex justify-between items-center">
                      <div className="text-xs text-gray-500">
                        Version {template.version}
                      </div>
                      <Button
                        size="sm"
                        onClick={() => loadTemplate(template)}
                      >
                        Use Template
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Node Inspector Component
const NodeInspector = ({ node, edge, onUpdateNode, onClose }) => {
  const [nodeData, setNodeData] = useState(node?.data || {});

  useEffect(() => {
    if (node) {
      setNodeData(node.data || {});
    }
  }, [node, edge]);

  const handleSave = () => {
    if (node) {
      onUpdateNode(node.id, nodeData);
    }
    onClose();
  };

  if (!node && !edge) return null;

  return (
    <div className="w-80 bg-white border-l p-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold">
          {node ? `${node.type} Node` : 'Edge'} Inspector
        </h3>
        <Button variant="ghost" size="sm" onClick={onClose}>
          ×
        </Button>
      </div>

      {node && (
        <Tabs defaultValue="basic" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="basic">Basic</TabsTrigger>
            <TabsTrigger value="advanced">Advanced</TabsTrigger>
          </TabsList>
          
          <TabsContent value="basic" className="space-y-4">
            <div>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={nodeData.title || ''}
                onChange={(e) => setNodeData({ ...nodeData, title: e.target.value })}
              />
            </div>
            
            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={nodeData.description || ''}
                onChange={(e) => setNodeData({ ...nodeData, description: e.target.value })}
              />
            </div>

            {/* Node-specific fields */}
            {node.type === NODE_TYPES.TASK && (
              <>
                <div>
                  <Label htmlFor="assignee">Assignee</Label>
                  <Input
                    id="assignee"
                    value={nodeData.assignee || ''}
                    onChange={(e) => setNodeData({ ...nodeData, assignee: e.target.value })}
                  />
                </div>
                
                <div>
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={nodeData.priority || 'medium'}
                    onValueChange={(value) => setNodeData({ ...nodeData, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="duration">Duration (days)</Label>
                  <Input
                    id="duration"
                    type="number"
                    value={nodeData.duration || 1}
                    onChange={(e) => setNodeData({ ...nodeData, duration: parseInt(e.target.value) })}
                  />
                </div>
              </>
            )}

            {node.type === NODE_TYPES.TIMER && (
              <div>
                <Label htmlFor="delay">Delay (minutes)</Label>
                <Input
                  id="delay"
                  type="number"
                  value={nodeData.delay || 5}
                  onChange={(e) => setNodeData({ ...nodeData, delay: parseInt(e.target.value) })}
                />
              </div>
            )}

            {node.type === NODE_TYPES.NOTIFICATION && (
              <>
                <div>
                  <Label htmlFor="notification_type">Type</Label>
                  <Select
                    value={nodeData.notification_type || 'email'}
                    onValueChange={(value) => setNodeData({ ...nodeData, notification_type: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="email">Email</SelectItem>
                      <SelectItem value="slack">Slack</SelectItem>
                      <SelectItem value="teams">Teams</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Input
                    id="subject"
                    value={nodeData.subject || ''}
                    onChange={(e) => setNodeData({ ...nodeData, subject: e.target.value })}
                  />
                </div>

                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    value={nodeData.message || ''}
                    onChange={(e) => setNodeData({ ...nodeData, message: e.target.value })}
                    rows={4}
                  />
                </div>
              </>
            )}
          </TabsContent>
          
          <TabsContent value="advanced" className="space-y-4">
            <div>
              <Label>Raw Data (JSON)</Label>
              <Textarea
                value={JSON.stringify(nodeData, null, 2)}
                onChange={(e) => {
                  try {
                    setNodeData(JSON.parse(e.target.value));
                  } catch (err) {
                    // Invalid JSON, ignore
                  }
                }}
                rows={10}
                className="font-mono text-sm"
              />
            </div>
          </TabsContent>
        </Tabs>
      )}

      <div className="flex gap-2 mt-6">
        <Button onClick={handleSave} className="flex-1">
          Save Changes
        </Button>
        <Button variant="outline" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default AdvancedWorkflowDesigner;
