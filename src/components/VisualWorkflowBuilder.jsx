/**
 * Visual Workflow Builder
 * Phase 7.2: React Flow-based drag-drop workflow designer
 * Multi-tenant workflow designer with 50+ pre-built components
 */

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import ReactFlow, {
  Controls,
  Background,
  applyEdgeChanges,
  applyNodeChanges,
  addEdge,
  MiniMap,
  Panel,
  ReactFlowProvider,
  useReactFlow,
  MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';

// Custom node components
import StartNode from './workflowNodes/StartNode';
import EndNode from './workflowNodes/EndNode';
import TaskNode from './workflowNodes/TaskNode';
import DecisionNode from './workflowNodes/DecisionNode';
import {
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
} from './workflowNodes/index';

// UI Components
import { Button } from '../../components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Badge } from '../../components/ui/badge';
import { Separator } from '../../components/ui/separator';
import { 
  Save, 
  Play, 
  Pause, 
  Square, 
  Download, 
  Upload, 
  Settings, 
  Trash2,
  Copy,
  Eye,
  Search,
  Layers,
  GitBranch,
  Zap,
  Clock,
  Mail,
  MessageSquare,
  FileText,
  Database,
  Globe,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

// Node type definitions
const nodeTypes = {
  start: StartNode,
  end: EndNode,
  task: TaskNode,
  decision: DecisionNode,
  parallel: ParallelNode,
  merge: MergeNode,
  delay: DelayNode,
  script: ScriptNode,
  email: EmailNode,
  slack: SlackNode,
  docusign: DocuSignNode,
  salesforce: SalesforceNode,
  webhook: WebhookNode,
  api_call: ApiCallNode,
  due_diligence: DueDiligenceNode,
  loi_generation: LOIGenerationNode,
  contract_review: ContractReviewNode,
  financial_model: FinancialModelNode,
  approval_workflow: ApprovalWorkflowNode
};

// Node categories for the sidebar
const nodeCategories = {
  core: {
    name: 'Core',
    icon: <Layers className="w-4 h-4" />,
    nodes: [
      { type: 'start', label: 'Start', icon: <Play className="w-4 h-4" />, color: '#10B981' },
      { type: 'end', label: 'End', icon: <Square className="w-4 h-4" />, color: '#EF4444' },
      { type: 'task', label: 'Task', icon: <CheckCircle className="w-4 h-4" />, color: '#3B82F6' },
      { type: 'decision', label: 'Decision', icon: <GitBranch className="w-4 h-4" />, color: '#F59E0B' },
      { type: 'parallel', label: 'Parallel', icon: <Layers className="w-4 h-4" />, color: '#8B5CF6' },
      { type: 'merge', label: 'Merge', icon: <GitBranch className="w-4 h-4" />, color: '#8B5CF6' },
      { type: 'delay', label: 'Delay', icon: <Clock className="w-4 h-4" />, color: '#6B7280' },
      { type: 'script', label: 'Script', icon: <Zap className="w-4 h-4" />, color: '#F97316' }
    ]
  },
  integrations: {
    name: 'Integrations',
    icon: <Globe className="w-4 h-4" />,
    nodes: [
      { type: 'email', label: 'Email', icon: <Mail className="w-4 h-4" />, color: '#DC2626' },
      { type: 'slack', label: 'Slack', icon: <MessageSquare className="w-4 h-4" />, color: '#4A154B' },
      { type: 'docusign', label: 'DocuSign', icon: <FileText className="w-4 h-4" />, color: '#FFB800' },
      { type: 'salesforce', label: 'Salesforce', icon: <Database className="w-4 h-4" />, color: '#1798C1' },
      { type: 'webhook', label: 'Webhook', icon: <Zap className="w-4 h-4" />, color: '#059669' },
      { type: 'api_call', label: 'API Call', icon: <Globe className="w-4 h-4" />, color: '#7C3AED' }
    ]
  },
  mna: {
    name: 'M&A Processes',
    icon: <FileText className="w-4 h-4" />,
    nodes: [
      { type: 'due_diligence', label: 'Due Diligence', icon: <Search className="w-4 h-4" />, color: '#DC2626' },
      { type: 'loi_generation', label: 'LOI Generation', icon: <FileText className="w-4 h-4" />, color: '#059669' },
      { type: 'contract_review', label: 'Contract Review', icon: <Eye className="w-4 h-4" />, color: '#7C3AED' },
      { type: 'financial_model', label: 'Financial Model', icon: <Database className="w-4 h-4" />, color: '#F59E0B' },
      { type: 'approval_workflow', label: 'Approval', icon: <CheckCircle className="w-4 h-4" />, color: '#10B981' }
    ]
  }
};

// Default edge style
const defaultEdgeOptions = {
  type: 'smoothstep',
  markerEnd: {
    type: MarkerType.ArrowClosed,
    width: 20,
    height: 20,
    color: '#374151'
  },
  style: { stroke: '#374151', strokeWidth: 2 }
};

const VisualWorkflowBuilder = ({ workflowId, initialWorkflow, onSave, onExecute }) => {
  const [nodes, setNodes] = useState(initialWorkflow?.nodes || []);
  const [edges, setEdges] = useState(initialWorkflow?.edges || []);
  const [selectedNode, setSelectedNode] = useState(null);
  const [selectedEdge, setSelectedEdge] = useState(null);
  const [workflowName, setWorkflowName] = useState(initialWorkflow?.name || 'Untitled Workflow');
  const [workflowDescription] = useState(initialWorkflow?.description || '');
  const [isExecuting, setIsExecuting] = useState(false);
  const [executionStatus, setExecutionStatus] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('core');
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [autoSave] = useState(true);
  const [validationErrors, setValidationErrors] = useState([]);

  const reactFlowWrapper = useRef(null);
  const { project, getViewport, fitView } = useReactFlow();

  // Workflow operations
  const handleSave = useCallback(async (isAutoSave = false) => {
    const workflow = {
      id: workflowId,
      name: workflowName,
      description: workflowDescription,
      nodes,
      edges,
      viewport: getViewport(),
      lastModified: new Date().toISOString(),
      version: (initialWorkflow?.version || 0) + 1
    };

    try {
      await onSave?.(workflow, isAutoSave);
      if (!isAutoSave) {
        // Show success message
        console.log('Workflow saved successfully');
      }
    } catch (error) {
      console.error('Failed to save workflow:', error);
    }
  }, [workflowId, workflowName, workflowDescription, nodes, edges, getViewport, initialWorkflow, onSave]);

  const validateWorkflow = useCallback(() => {
    const errors = [];
    
    // Check for start node
    const startNodes = nodes.filter(node => node.type === 'start');
    if (startNodes.length === 0) {
      errors.push('Workflow must have at least one start node');
    }
    
    // Check for end node
    const endNodes = nodes.filter(node => node.type === 'end');
    if (endNodes.length === 0) {
      errors.push('Workflow must have at least one end node');
    }
    
    // Check for orphaned nodes
    const connectedNodes = new Set();
    edges.forEach(edge => {
      connectedNodes.add(edge.source);
      connectedNodes.add(edge.target);
    });
    
    const orphanedNodes = nodes.filter(node => 
      node.type !== 'start' && !connectedNodes.has(node.id)
    );
    if (orphanedNodes.length > 0) {
      errors.push(`${orphanedNodes.length} orphaned nodes found`);
    }
    
    return errors;
  }, [nodes, edges]);

  // Auto-save functionality
  useEffect(() => {
    if (autoSave && (nodes.length > 0 || edges.length > 0)) {
      const timer = setTimeout(() => {
        handleSave(true); // Auto-save
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [nodes, edges, workflowName, workflowDescription, autoSave, handleSave]);

  // Workflow validation
  useEffect(() => {
    const errors = validateWorkflow();
    setValidationErrors(errors);
  }, [validateWorkflow]);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    []
  );

  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    []
  );

  const onConnect = useCallback(
    (connection) => {
      const edge = {
        ...connection,
        id: `edge-${connection.source}-${connection.target}`,
        ...defaultEdgeOptions
      };
      setEdges((eds) => addEdge(edge, eds));
    },
    []
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
    setSelectedEdge(null);
  }, []);

  const onEdgeClick = useCallback((event, edge) => {
    setSelectedEdge(edge);
    setSelectedNode(null);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    setSelectedEdge(null);
  }, []);

  // Drag and drop functionality
  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();

      const type = event.dataTransfer.getData('application/reactflow');
      if (typeof type === 'undefined' || !type) {
        return;
      }

      const position = project({
        x: event.clientX - reactFlowWrapper.current.getBoundingClientRect().left,
        y: event.clientY - reactFlowWrapper.current.getBoundingClientRect().top,
      });

      const newNode = {
        id: `${type}-${Date.now()}`,
        type,
        position,
        data: {
          label: `${type.charAt(0).toUpperCase() + type.slice(1)} Node`,
          config: getDefaultNodeConfig(type)
        }
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [project]
  );

  // Node configuration helpers
  const getDefaultNodeConfig = (type) => {
    const configs = {
      task: { assignee: '', priority: 'medium', dueDate: null },
      decision: { condition: { left: '', operator: '===', right: '' } },
      delay: { delay: 5000 },
      email: { to: '', subject: '', template: '' },
      slack: { channel: '', message: '' },
      docusign: { template: '', recipients: [] },
      due_diligence: { checklist: 'financial', assignees: [] },
      approval_workflow: { approvers: [], requiredApprovals: 1 }
    };
    return configs[type] || {};
  };

  // Node management
  const deleteSelectedNode = useCallback(() => {
    if (selectedNode) {
      setNodes((nds) => nds.filter((node) => node.id !== selectedNode.id));
      setEdges((eds) => eds.filter((edge) => 
        edge.source !== selectedNode.id && edge.target !== selectedNode.id
      ));
      setSelectedNode(null);
    }
  }, [selectedNode]);

  const duplicateSelectedNode = useCallback(() => {
    if (selectedNode) {
      const newNode = {
        ...selectedNode,
        id: `${selectedNode.type}-${Date.now()}`,
        position: {
          x: selectedNode.position.x + 50,
          y: selectedNode.position.y + 50
        }
      };
      setNodes((nds) => nds.concat(newNode));
    }
  }, [selectedNode]);

  const updateNodeData = useCallback((nodeId, newData) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId ? { ...node, data: { ...node.data, ...newData } } : node
      )
    );
  }, []);

  // Workflow operations
  const handleExecute = async () => {
    if (validationErrors.length > 0) {
      alert('Please fix validation errors before executing the workflow');
      return;
    }

    setIsExecuting(true);
    try {
      const workflow = { nodes, edges, name: workflowName };
      const execution = await onExecute?.(workflow);
      setExecutionStatus(execution);
    } catch (error) {
      console.error('Failed to execute workflow:', error);
    } finally {
      setIsExecuting(false);
    }
  };

  // Filtered node categories for search
  const filteredCategories = useMemo(() => {
    if (!searchTerm) return nodeCategories;
    
    const filtered = {};
    Object.entries(nodeCategories).forEach(([key, category]) => {
      const filteredNodes = category.nodes.filter(node => 
        node.label.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (filteredNodes.length > 0) {
        filtered[key] = { ...category, nodes: filteredNodes };
      }
    });
    
    return filtered;
  }, [searchTerm]);

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold">Workflow Builder</h2>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setShowMiniMap(!showMiniMap)}
              >
                <Eye className="w-4 h-4" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => fitView()}
              >
                <Layers className="w-4 h-4" />
              </Button>
            </div>
          </div>
          
          <div className="space-y-2">
            <Input
              placeholder="Workflow name"
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
            />
            <Input
              placeholder="Search nodes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        {/* Node Categories */}
        <div className="flex-1 overflow-y-auto">
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-3 m-2">
              {Object.entries(nodeCategories).map(([key, category]) => (
                <TabsTrigger key={key} value={key} className="text-xs">
                  {category.icon}
                  <span className="ml-1">{category.name}</span>
                </TabsTrigger>
              ))}
            </TabsList>
            
            {Object.entries(filteredCategories).map(([key, category]) => (
              <TabsContent key={key} value={key} className="p-2 space-y-2">
                {category.nodes.map((node) => (
                  <Card
                    key={node.type}
                    className="cursor-move hover:bg-gray-50 transition-colors"
                    draggable
                    onDragStart={(event) => {
                      event.dataTransfer.setData('application/reactflow', node.type);
                      event.dataTransfer.effectAllowed = 'move';
                    }}
                  >
                    <CardContent className="p-3">
                      <div className="flex items-center gap-2">
                        <div 
                          className="w-8 h-8 rounded flex items-center justify-center text-white"
                          style={{ backgroundColor: node.color }}
                        >
                          {node.icon}
                        </div>
                        <div>
                          <div className="font-medium text-sm">{node.label}</div>
                          <div className="text-xs text-gray-500 capitalize">{node.type}</div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>
            ))}
          </Tabs>
        </div>

        {/* Properties Panel */}
        {(selectedNode || selectedEdge) && (
          <div className="border-t border-gray-200 p-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">
                  {selectedNode ? 'Node Properties' : 'Edge Properties'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {selectedNode && (
                  <>
                    <div>
                      <Label>Label</Label>
                      <Input
                        value={selectedNode.data.label}
                        onChange={(e) => updateNodeData(selectedNode.id, { label: e.target.value })}
                      />
                    </div>
                    {/* Additional node-specific properties would go here */}
                    <div className="flex gap-2 pt-2">
                      <Button size="sm" variant="outline" onClick={duplicateSelectedNode}>
                        <Copy className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="destructive" onClick={deleteSelectedNode}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Main Canvas */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="bg-white border-b border-gray-200 p-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button onClick={handleSave} disabled={isExecuting}>
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            <Button 
              onClick={handleExecute} 
              disabled={isExecuting || validationErrors.length > 0}
              variant="default"
            >
              {isExecuting ? (
                <Pause className="w-4 h-4 mr-2" />
              ) : (
                <Play className="w-4 h-4 mr-2" />
              )}
              {isExecuting ? 'Executing...' : 'Execute'}
            </Button>
            <Separator orientation="vertical" className="h-6" />
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Upload className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {validationErrors.length > 0 && (
              <Badge variant="destructive" className="gap-1">
                <AlertCircle className="w-3 h-3" />
                {validationErrors.length} errors
              </Badge>
            )}
            {executionStatus && (
              <Badge variant="secondary">
                Status: {executionStatus.status}
              </Badge>
            )}
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Canvas */}
        <div className="flex-1" ref={reactFlowWrapper}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onEdgeClick={onEdgeClick}
            onPaneClick={onPaneClick}
            onDrop={onDrop}
            onDragOver={onDragOver}
            nodeTypes={nodeTypes}
            defaultEdgeOptions={defaultEdgeOptions}
            fitView
            attributionPosition="bottom-left"
          >
            <Background />
            <Controls />
            {showMiniMap && <MiniMap />}
            
            {/* Validation errors panel */}
            {validationErrors.length > 0 && (
              <Panel position="top-right">
                <Card className="w-64">
                  <CardHeader>
                    <CardTitle className="text-sm text-destructive">Validation Errors</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="text-sm space-y-1">
                      {validationErrors.map((error, index) => (
                        <li key={index} className="text-destructive flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {error}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              </Panel>
            )}
          </ReactFlow>
        </div>
      </div>
    </div>
  );
};

// Wrapper component with ReactFlowProvider
const VisualWorkflowBuilderWrapper = (props) => (
  <ReactFlowProvider>
    <VisualWorkflowBuilder {...props} />
  </ReactFlowProvider>
);

export default VisualWorkflowBuilderWrapper;
