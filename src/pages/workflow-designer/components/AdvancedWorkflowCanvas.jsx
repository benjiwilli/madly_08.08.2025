import React, { useState, useRef, useCallback, useMemo } from 'react';
import { Card } from '../../../components/ui/Card.jsx';
import Button from '../../../components/ui/Button.jsx';
import Icon from '../../../components/AppIcon.jsx';

/**
 * Advanced Workflow Canvas with enhanced visual features
 * Built to complement the basic DragDropWorkflowCanvas in index.jsx
 * Provides grid snapping, visual connections, and better node styling
 */
const AdvancedWorkflowCanvas = ({ workflow, setWorkflow, readonly = false }) => {
  const [draggedNode, setDraggedNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [selectedNode, setSelectedNode] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const canvasRef = useRef(null);

  // Grid configuration
  const GRID_SIZE = 20;
  const NODE_WIDTH = 160;
  const NODE_HEIGHT = 80;

  // Node type configurations with enhanced styling
  const nodeConfigs = useMemo(() => ({
    Start: {
      color: 'bg-success/10 border-green-300 text-green-800',
      icon: 'Play',
      iconColor: 'text-success'
    },
    Task: {
      color: 'bg-primary/10 border-blue-300 text-blue-800',
      icon: 'CheckSquare',
      iconColor: 'text-primary'
    },
    Wait: {
      color: 'bg-warning/10 border-yellow-300 text-yellow-800',
      icon: 'Clock',
      iconColor: 'text-warning'
    },
    Approval: {
      color: 'bg-purple-100 border-purple-300 text-purple-800',
      icon: 'UserCheck',
      iconColor: 'text-primary'
    },
    Webhook: {
      color: 'bg-orange-100 border-orange-300 text-orange-800',
      icon: 'Zap',
      iconColor: 'text-warning'
    },
    End: {
      color: 'bg-destructive/10 border-red-300 text-red-800',
      icon: 'Square',
      iconColor: 'text-destructive'
    }
  }), []);

  // Snap to grid helper
  const snapToGrid = useCallback((x, y) => ({
    x: Math.round(x / GRID_SIZE) * GRID_SIZE,
    y: Math.round(y / GRID_SIZE) * GRID_SIZE
  }), []);

  // Calculate node positions for visual layout
  const getNodeVisualPosition = useCallback((node, index) => {
    if (node.position && node.position.x !== undefined) {
      return node.position;
    }
    // Auto-arrange nodes in a flow layout if no position is set
    const col = Math.floor(index / 4);
    const row = index % 4;
    return {
      x: col * (NODE_WIDTH + 40) + 40,
      y: row * (NODE_HEIGHT + 20) + 40
    };
  }, []);

  // Handle node drag start
  const handleMouseDown = useCallback((e, node) => {
    if (readonly) return;
    
    const rect = canvasRef.current.getBoundingClientRect();
    const nodePos = getNodeVisualPosition(node, workflow.nodes.indexOf(node));
    
    setDraggedNode(node);
    setDragOffset({
      x: e.clientX - rect.left - nodePos.x * zoom - pan.x,
      y: e.clientY - rect.top - nodePos.y * zoom - pan.y
    });
    setSelectedNode(node);
  }, [readonly, workflow.nodes, getNodeVisualPosition, zoom, pan]);

  // Handle node drag
  const handleMouseMove = useCallback((e) => {
    if (!draggedNode || readonly) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const rawX = (e.clientX - rect.left - dragOffset.x - pan.x) / zoom;
    const rawY = (e.clientY - rect.top - dragOffset.y - pan.y) / zoom;
    
    const snapped = snapToGrid(rawX, rawY);
    
    // Update the dragged node's position
    const updatedNodes = workflow.nodes.map(node => 
      node.id === draggedNode.id 
        ? { ...node, position: snapped }
        : node
    );
    
    setWorkflow({ ...workflow, nodes: updatedNodes });
  }, [draggedNode, readonly, dragOffset, pan, zoom, snapToGrid, workflow, setWorkflow]);

  // Handle drag end
  const handleMouseUp = useCallback(() => {
    setDraggedNode(null);
    setDragOffset({ x: 0, y: 0 });
  }, []);

  // Handle canvas zoom
  const handleZoom = useCallback((direction) => {
    const factor = direction === 'in' ? 1.2 : 0.8;
    setZoom(prev => Math.max(0.1, Math.min(3, prev * factor)));
  }, []);

  // Handle canvas pan
  const handleCanvasPan = useCallback((direction) => {
    const distance = 50;
    setPan(prev => ({
      x: prev.x + (direction === 'left' ? -distance : direction === 'right' ? distance : 0),
      y: prev.y + (direction === 'up' ? -distance : direction === 'down' ? distance : 0)
    }));
  }, []);

  // Reset view
  const resetView = useCallback(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, []);

  // Remove node
  const removeNode = useCallback((nodeId) => {
    if (readonly) return;
    
    const nodes = workflow.nodes.filter(n => n.id !== nodeId);
    const edges = workflow.edges.filter(e => e.from.nodeId !== nodeId && e.to.nodeId !== nodeId);
    setWorkflow({ ...workflow, nodes, edges });
    setSelectedNode(null);
  }, [readonly, workflow, setWorkflow]);

  // Render grid pattern
  const renderGrid = () => (
    <defs>
      <pattern
        id="grid"
        width={GRID_SIZE * zoom}
        height={GRID_SIZE * zoom}
        patternUnits="userSpaceOnUse"
      >
        <path
          d={`M ${GRID_SIZE * zoom} 0 L 0 0 0 ${GRID_SIZE * zoom}`}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="1"
        />
      </pattern>
    </defs>
  );

  // Render connection lines between nodes
  const renderConnections = () => {
    return workflow.edges.map((edge, index) => {
      const fromNode = workflow.nodes.find(n => n.id === edge.from.nodeId);
      const toNode = workflow.nodes.find(n => n.id === edge.to.nodeId);
      
      if (!fromNode || !toNode) return null;
      
      const fromPos = getNodeVisualPosition(fromNode, workflow.nodes.indexOf(fromNode));
      const toPos = getNodeVisualPosition(toNode, workflow.nodes.indexOf(toNode));
      
      const x1 = fromPos.x + NODE_WIDTH / 2;
      const y1 = fromPos.y + NODE_HEIGHT;
      const x2 = toPos.x + NODE_WIDTH / 2;
      const y2 = toPos.y;
      
      return (
        <g key={edge.id || index}>
          <path
            d={`M ${x1} ${y1} C ${x1} ${y1 + 20} ${x2} ${y2 - 20} ${x2} ${y2}`}
            fill="none"
            stroke="#6b7280"
            strokeWidth="2"
            markerEnd="url(#arrowhead)"
          />
        </g>
      );
    });
  };

  return (
    <Card className="h-96 relative overflow-hidden bg-muted/50">
      {/* Canvas Controls */}
      <div className="absolute top-2 left-2 z-10 flex gap-1">
        <Button size="sm" variant="secondary" onClick={() => handleZoom('in')}>
          <Icon name="ZoomIn" size={14} />
        </Button>
        <Button size="sm" variant="secondary" onClick={() => handleZoom('out')}>
          <Icon name="ZoomOut" size={14} />
        </Button>
        <Button size="sm" variant="secondary" onClick={resetView}>
          <Icon name="Home" size={14} />
        </Button>
      </div>

      {/* Canvas Info */}
      <div className="absolute top-2 right-2 z-10 text-xs bg-white px-2 py-1 rounded border">
        Zoom: {Math.round(zoom * 100)}% | Nodes: {workflow.nodes.length}
      </div>

      {/* Main Canvas */}
      <div
        ref={canvasRef}
        className="w-full h-full cursor-grab active:cursor-grabbing"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <svg
          width="100%"
          height="100%"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`
          }}
        >
          {renderGrid()}
          
          {/* Arrow marker definition */}
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="7"
              refX="9"
              refY="3.5"
              orient="auto"
            >
              <polygon
                points="0 0, 10 3.5, 0 7"
                fill="#6b7280"
              />
            </marker>
          </defs>
          
          {/* Grid background */}
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Connection lines */}
          {renderConnections()}
        </svg>

        {/* Nodes */}
        {workflow.nodes.map((node, index) => {
          const position = getNodeVisualPosition(node, index);
          const config = nodeConfigs[node.type] || nodeConfigs.Task;
          const isSelected = selectedNode?.id === node.id;
          
          return (
            <div
              key={node.id}
              className={`absolute border-2 rounded-lg p-3 cursor-pointer transition-all duration-200 ${config.color} ${
                isSelected ? 'ring-2 ring-blue-400 shadow-lg scale-105' : 'hover:shadow-md hover:scale-102'
              }`}
              style={{
                left: position.x * zoom + pan.x,
                top: position.y * zoom + pan.y,
                width: NODE_WIDTH * zoom,
                height: NODE_HEIGHT * zoom,
                transform: `scale(${zoom})`,
                transformOrigin: 'top left'
              }}
              onMouseDown={(e) => handleMouseDown(e, node)}
              onClick={() => setSelectedNode(node)}
            >
              <div className="flex items-center space-x-2 mb-1">
                <Icon name={config.icon} size={16} className={config.iconColor} />
                <span className="font-medium text-sm truncate">{node.type}</span>
              </div>
              
              <div className="text-xs text-muted-foreground truncate">
                {node.label || `${node.type} Node`}
              </div>
              
              {/* Node actions */}
              {!readonly && isSelected && (
                <div className="absolute -top-2 -right-2">
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeNode(node.id);
                    }}
                  >
                    <Icon name="X" size={12} />
                  </Button>
                </div>
              )}
              
              {/* Connection points */}
              {!readonly && (
                <>
                  <div className="absolute -top-1 left-1/2 w-2 h-2 bg-blue-400 rounded-full transform -translate-x-1/2 hover:bg-blue-600" />
                  <div className="absolute -bottom-1 left-1/2 w-2 h-2 bg-blue-400 rounded-full transform -translate-x-1/2 hover:bg-blue-600" />
                </>
              )}
            </div>
          );
        })}
      </div>

      {/* Status bar */}
      <div className="absolute bottom-0 left-0 right-0 bg-white border-t px-3 py-1 text-xs text-muted-foreground">
        {readonly ? 'Read-only mode' : 'Drag nodes to reposition • Click to select • Grid snapping enabled'}
      </div>
    </Card>
  );
};

export default AdvancedWorkflowCanvas;
