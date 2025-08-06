import React, { useState, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Input from '../../../components/ui/Input.jsx';
import Select from '../../../components/ui/Select.jsx';
import Icon from '../../../components/AppIcon.jsx';

/**
 * Enhanced Template Library with preview, categories, and custom templates
 */
const EnhancedTemplateLibrary = ({ onApply, onCreateFromCurrent, currentWorkflow }) => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Enhanced template library with categories and detailed info
  const templateLibrary = useMemo(() => ({
    'deal-management': {
      name: 'Deal Management',
      templates: [
        {
          id: 'standard-diligence',
          name: 'Standard Due Diligence',
          description: 'Complete due diligence workflow for M&A deals',
          category: 'deal-management',
          complexity: 'Medium',
          estimatedTime: '4-6 weeks',
          nodeCount: 12,
          features: ['Financial analysis', 'Legal review', 'Management interviews', 'IT assessment'],
          workflow: {
            id: 'standard-diligence',
            name: 'Standard Due Diligence',
            nodes: [
              { id: 'start', type: 'Start', label: 'Begin Due Diligence', position: { x: 100, y: 50 } },
              { id: 'financial', type: 'Task', label: 'Financial Analysis', position: { x: 100, y: 150 } },
              { id: 'legal', type: 'Task', label: 'Legal Review', position: { x: 300, y: 150 } },
              { id: 'mgmt', type: 'Task', label: 'Management Interviews', position: { x: 500, y: 150 } },
              { id: 'approve', type: 'Approval', label: 'IC Approval', position: { x: 300, y: 250 } },
              { id: 'end', type: 'End', label: 'Complete', position: { x: 300, y: 350 } }
            ],
            edges: [
              { id: 'e1', from: { nodeId: 'start', portId: 'out' }, to: { nodeId: 'financial', portId: 'in' } },
              { id: 'e2', from: { nodeId: 'start', portId: 'out' }, to: { nodeId: 'legal', portId: 'in' } },
              { id: 'e3', from: { nodeId: 'start', portId: 'out' }, to: { nodeId: 'mgmt', portId: 'in' } },
              { id: 'e4', from: { nodeId: 'financial', portId: 'out' }, to: { nodeId: 'approve', portId: 'in' } },
              { id: 'e5', from: { nodeId: 'legal', portId: 'out' }, to: { nodeId: 'approve', portId: 'in' } },
              { id: 'e6', from: { nodeId: 'mgmt', portId: 'out' }, to: { nodeId: 'approve', portId: 'in' } },
              { id: 'e7', from: { nodeId: 'approve', portId: 'out' }, to: { nodeId: 'end', portId: 'in' } }
            ]
          }
        },
        {
          id: 'fast-track-review',
          name: 'Fast Track Review',
          description: 'Accelerated review process for smaller deals',
          category: 'deal-management',
          complexity: 'Simple',
          estimatedTime: '1-2 weeks',
          nodeCount: 6,
          features: ['Simplified due diligence', 'Parallel reviews', 'Quick approval'],
          workflow: {
            id: 'fast-track-review',
            name: 'Fast Track Review',
            nodes: [
              { id: 'start', type: 'Start', label: 'Start Review', position: { x: 100, y: 50 } },
              { id: 'review', type: 'Task', label: 'Quick Review', position: { x: 100, y: 150 } },
              { id: 'approve', type: 'Approval', label: 'Quick Approval', position: { x: 100, y: 250 } },
              { id: 'end', type: 'End', label: 'Complete', position: { x: 100, y: 350 } }
            ],
            edges: [
              { id: 'e1', from: { nodeId: 'start', portId: 'out' }, to: { nodeId: 'review', portId: 'in' } },
              { id: 'e2', from: { nodeId: 'review', portId: 'out' }, to: { nodeId: 'approve', portId: 'in' } },
              { id: 'e3', from: { nodeId: 'approve', portId: 'out' }, to: { nodeId: 'end', portId: 'in' } }
            ]
          }
        }
      ]
    },
    'integration': {
      name: 'Post-Merger Integration',
      templates: [
        {
          id: 'pmi-standard',
          name: 'Standard PMI Workflow',
          description: 'Comprehensive post-merger integration process',
          category: 'integration',
          complexity: 'Complex',
          estimatedTime: '6-12 months',
          nodeCount: 18,
          features: ['System integration', 'Team merging', 'Cultural integration', 'Performance tracking'],
          workflow: {
            id: 'pmi-standard',
            name: 'Standard PMI Workflow',
            nodes: [
              { id: 'start', type: 'Start', label: 'Begin Integration', position: { x: 100, y: 50 } },
              { id: 'planning', type: 'Task', label: 'Integration Planning', position: { x: 100, y: 150 } },
              { id: 'systems', type: 'Task', label: 'System Integration', position: { x: 300, y: 150 } },
              { id: 'teams', type: 'Task', label: 'Team Integration', position: { x: 500, y: 150 } },
              { id: 'review', type: 'Approval', label: '90-Day Review', position: { x: 300, y: 250 } },
              { id: 'end', type: 'End', label: 'Integration Complete', position: { x: 300, y: 350 } }
            ],
            edges: [
              { id: 'e1', from: { nodeId: 'start', portId: 'out' }, to: { nodeId: 'planning', portId: 'in' } },
              { id: 'e2', from: { nodeId: 'planning', portId: 'out' }, to: { nodeId: 'systems', portId: 'in' } },
              { id: 'e3', from: { nodeId: 'planning', portId: 'out' }, to: { nodeId: 'teams', portId: 'in' } },
              { id: 'e4', from: { nodeId: 'systems', portId: 'out' }, to: { nodeId: 'review', portId: 'in' } },
              { id: 'e5', from: { nodeId: 'teams', portId: 'out' }, to: { nodeId: 'review', portId: 'in' } },
              { id: 'e6', from: { nodeId: 'review', portId: 'out' }, to: { nodeId: 'end', portId: 'in' } }
            ]
          }
        }
      ]
    },
    'compliance': {
      name: 'Compliance & Regulatory',
      templates: [
        {
          id: 'regulatory-approval',
          name: 'Regulatory Approval Process',
          description: 'Navigate regulatory requirements and approvals',
          category: 'compliance',
          complexity: 'Complex',
          estimatedTime: '3-6 months',
          nodeCount: 15,
          features: ['Regulatory filing', 'Compliance checks', 'Authority communications'],
          workflow: {
            id: 'regulatory-approval',
            name: 'Regulatory Approval Process',
            nodes: [
              { id: 'start', type: 'Start', label: 'Begin Regulatory Process', position: { x: 100, y: 50 } },
              { id: 'filing', type: 'Task', label: 'Prepare Filing', position: { x: 100, y: 150 } },
              { id: 'submit', type: 'Webhook', label: 'Submit to Authority', position: { x: 100, y: 250 } },
              { id: 'wait', type: 'Wait', label: 'Wait for Response', position: { x: 100, y: 350 } },
              { id: 'end', type: 'End', label: 'Approved', position: { x: 100, y: 450 } }
            ],
            edges: [
              { id: 'e1', from: { nodeId: 'start', portId: 'out' }, to: { nodeId: 'filing', portId: 'in' } },
              { id: 'e2', from: { nodeId: 'filing', portId: 'out' }, to: { nodeId: 'submit', portId: 'in' } },
              { id: 'e3', from: { nodeId: 'submit', portId: 'out' }, to: { nodeId: 'wait', portId: 'in' } },
              { id: 'e4', from: { nodeId: 'wait', portId: 'out' }, to: { nodeId: 'end', portId: 'in' } }
            ]
          }
        }
      ]
    }
  }), []);

  // Get all templates with search and filter
  const filteredTemplates = useMemo(() => {
    let allTemplates = [];
    
    Object.entries(templateLibrary).forEach(([categoryKey, category]) => {
      category.templates.forEach(template => {
        allTemplates.push({ ...template, categoryName: category.name });
      });
    });

    // Filter by category
    if (selectedCategory !== 'all') {
      allTemplates = allTemplates.filter(t => t.category === selectedCategory);
    }

    // Filter by search term
    if (searchTerm) {
      allTemplates = allTemplates.filter(t => 
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.features.some(f => f.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    return allTemplates;
  }, [templateLibrary, selectedCategory, searchTerm]);

  // Category options for select
  const categoryOptions = useMemo(() => [
    { value: 'all', label: 'All Categories' },
    ...Object.entries(templateLibrary).map(([key, category]) => ({
      value: key,
      label: category.name
    }))
  ], [templateLibrary]);

  // Get complexity color
  const getComplexityColor = (complexity) => {
    switch (complexity) {
      case 'Simple': return 'text-success bg-success/5 border-success/20';
      case 'Medium': return 'text-warning bg-warning/5 border-warning/20';
      case 'Complex': return 'text-destructive bg-destructive/5 border-destructive/20';
      default: return 'text-muted-foreground bg-muted/50 border-border';
    }
  };

  // Handle template application
  const handleApplyTemplate = (template) => {
    onApply(template.id, template.workflow);
    setPreviewTemplate(null);
  };

  // Create custom template modal
  const CreateTemplateModal = () => {
    const [templateName, setTemplateName] = useState('');
    const [templateDescription, setTemplateDescription] = useState('');
    const [templateCategory, setTemplateCategory] = useState('deal-management');

    const handleCreate = () => {
      if (!templateName || !currentWorkflow) return;

      const customTemplate = {
        id: `custom-${Date.now()}`,
        name: templateName,
        description: templateDescription,
        category: templateCategory,
        complexity: 'Custom',
        estimatedTime: 'Variable',
        nodeCount: currentWorkflow.nodes?.length || 0,
        features: ['Custom workflow', 'User created'],
        workflow: { ...currentWorkflow, name: templateName }
      };

      // In a real app, this would save to local storage or server
      console.log('Created custom template:', customTemplate);
      
      setShowCreateModal(false);
      setTemplateName('');
      setTemplateDescription('');
    };

    if (!showCreateModal) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <Card className="w-96 max-h-[80vh] overflow-y-auto">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              Create Template
              <Button size="sm" variant="ghost" onClick={() => setShowCreateModal(false)}>
                <Icon name="X" size={14} />
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Template Name"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="My Custom Workflow"
              required
            />
            
            <div className="space-y-1">
              <label className="text-sm font-medium">Description</label>
              <textarea
                value={templateDescription}
                onChange={(e) => setTemplateDescription(e.target.value)}
                placeholder="Describe what this workflow does..."
                className="w-full p-2 border rounded-md text-sm min-h-[80px] resize-y"
              />
            </div>

            <Select
              label="Category"
              value={templateCategory}
              onChange={setTemplateCategory}
              options={categoryOptions.filter(opt => opt.value !== 'all')}
            />

            <div className="bg-muted/50 p-3 rounded border">
              <p className="text-sm text-muted-foreground mb-2">Current Workflow Info:</p>
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Nodes: {currentWorkflow?.nodes?.length || 0}</li>
                <li>• Connections: {currentWorkflow?.edges?.length || 0}</li>
                <li>• Validation: {currentWorkflow ? 'Ready' : 'No workflow'}</li>
              </ul>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleCreate}
                disabled={!templateName || !currentWorkflow}
                className="flex-1"
              >
                Create Template
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowCreateModal(false)}
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  // Template preview modal
  const TemplatePreview = ({ template }) => {
    if (!template) return null;

    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Icon name="Eye" size={18} />
                {template.name}
              </CardTitle>
              <Button size="sm" variant="ghost" onClick={() => setPreviewTemplate(null)}>
                <Icon name="X" size={14} />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Template Info */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <h4 className="font-medium text-sm">Details</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>Category: {template.categoryName}</p>
                  <p>Estimated Time: {template.estimatedTime}</p>
                  <p>Nodes: {template.nodeCount}</p>
                  <span className={`inline-block px-2 py-1 rounded text-xs border ${getComplexityColor(template.complexity)}`}>
                    {template.complexity}
                  </span>
                </div>
              </div>
              
              <div className="space-y-2 md:col-span-2">
                <h4 className="font-medium text-sm">Description</h4>
                <p className="text-sm text-muted-foreground">{template.description}</p>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Features</h4>
              <div className="flex flex-wrap gap-2">
                {template.features.map((feature, index) => (
                  <span
                    key={index}
                    className="px-2 py-1 bg-primary/5 text-primary text-xs rounded border border-primary/20"
                  >
                    {feature}
                  </span>
                ))}
              </div>
            </div>

            {/* Workflow Preview */}
            <div className="space-y-2">
              <h4 className="font-medium text-sm">Workflow Structure</h4>
              <div className="bg-muted/50 p-4 rounded border min-h-[200px] relative overflow-hidden">
                <svg width="100%" height="200" className="absolute inset-0">
                  {/* Simple visualization of the workflow */}
                  {template.workflow.nodes.map((node, index) => {
                    const x = (node.position?.x || (index * 120 + 50)) * 0.5;
                    const y = (node.position?.y || 50) * 0.5;
                    
                    return (
                      <g key={node.id}>
                        <rect
                          x={x}
                          y={y}
                          width="80"
                          height="40"
                          rx="4"
                          fill="#e5e7eb"
                          stroke="#9ca3af"
                          strokeWidth="1"
                        />
                        <text
                          x={x + 40}
                          y={y + 25}
                          textAnchor="middle"
                          fontSize="10"
                          fill="#374151"
                        >
                          {node.type}
                        </text>
                      </g>
                    );
                  })}
                  
                  {/* Simple connections */}
                  {template.workflow.edges.map((edge, index) => {
                    const fromNode = template.workflow.nodes.find(n => n.id === edge.from.nodeId);
                    const toNode = template.workflow.nodes.find(n => n.id === edge.to.nodeId);
                    
                    if (!fromNode || !toNode) return null;
                    
                    const x1 = ((fromNode.position?.x || 50) + 40) * 0.5;
                    const y1 = ((fromNode.position?.y || 50) + 40) * 0.5;
                    const x2 = ((toNode.position?.x || 50) + 40) * 0.5;
                    const y2 = (toNode.position?.y || 50) * 0.5;
                    
                    return (
                      <line
                        key={edge.id}
                        x1={x1}
                        y1={y1}
                        x2={x2}
                        y2={y2}
                        stroke="#9ca3af"
                        strokeWidth="1"
                        markerEnd="url(#arrowhead)"
                      />
                    );
                  })}
                  
                  <defs>
                    <marker
                      id="arrowhead"
                      markerWidth="10"
                      markerHeight="7"
                      refX="9"
                      refY="3.5"
                      orient="auto"
                    >
                      <polygon points="0 0, 10 3.5, 0 7" fill="#9ca3af" />
                    </marker>
                  </defs>
                </svg>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-2">
              <Button onClick={() => handleApplyTemplate(template)} className="flex-1">
                <Icon name="Download" size={14} className="mr-1" />
                Use This Template
              </Button>
              <Button variant="outline" onClick={() => setPreviewTemplate(null)}>
                Close Preview
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  };

  return (
    <>
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <Icon name="FolderOpen" size={18} />
              Template Library
            </CardTitle>
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowCreateModal(true)}
              disabled={!currentWorkflow?.nodes?.length}
            >
              <Icon name="Plus" size={14} className="mr-1" />
              Create
            </Button>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex gap-2">
            <Select
              value={selectedCategory}
              onChange={setSelectedCategory}
              options={categoryOptions}
              className="flex-1"
            />
            <Input
              placeholder="Search templates..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
          </div>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
            {filteredTemplates.map((template) => (
              <div
                key={template.id}
                className="border rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                onClick={() => setPreviewTemplate(template)}
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-sm truncate">{template.name}</h4>
                  <span className={`px-2 py-1 rounded text-xs border ${getComplexityColor(template.complexity)}`}>
                    {template.complexity}
                  </span>
                </div>
                
                <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{template.description}</p>
                
                <div className="flex items-center justify-between">
                  <div className="text-xs text-muted-foreground">
                    {template.nodeCount} nodes • {template.estimatedTime}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={(e) => {
                        e.stopPropagation();
                        setPreviewTemplate(template);
                      }}
                    >
                      <Icon name="Eye" size={12} />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleApplyTemplate(template);
                      }}
                    >
                      <Icon name="Download" size={12} />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredTemplates.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Icon name="Search" size={32} className="mx-auto mb-2 text-gray-300" />
              <p>No templates found matching your criteria</p>
            </div>
          )}
        </CardContent>
      </Card>

      <TemplatePreview template={previewTemplate} />
      <CreateTemplateModal />
    </>
  );
};

export default EnhancedTemplateLibrary;
