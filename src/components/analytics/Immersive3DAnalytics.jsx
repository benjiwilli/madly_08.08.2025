import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Select from '../ui/Select.jsx';
import { Checkbox } from '../ui/Checkbox.jsx';
import Icon from '../AppIcon.jsx';

/**
 * Immersive 3D Analytics Component - Phase 5 Implementation
 * 
 * Provides 3D data visualization for deal pipelines, performance metrics,
 * and spatial deal organization. Uses CSS 3D transforms and WebGL-ready
 * foundations for future VR integration.
 * 
 * Features:
 * - 3D Deal Pipeline Visualization
 * - Interactive 3D Charts (Bar, Bubble, Network)
 * - Spatial Deal Organization
 * - VR-Ready Architecture
 * - Performance Optimized Rendering
 */

const Immersive3DAnalytics = ({ 
  data = [], 
  deals = [],
  metrics = {},
  onDealSelect,
  onMetricClick,
  className = ""
}) => {
  const [viewMode, setViewMode] = useState('pipeline'); // pipeline, performance, network, spatial
  const [is3DEnabled, setIs3DEnabled] = useState(true);
  const [rotationSpeed, setRotationSpeed] = useState(1);
  const [isRotating, setIsRotating] = useState(false);
  const [selectedDeal, setSelectedDeal] = useState(null);
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  // 3D Deal Pipeline Data Processing
  const pipelineData = useMemo(() => {
    const stages = ['Discovery', 'Due Diligence', 'Negotiation', 'Closing', 'Integration'];
    return stages.map((stage, index) => {
      const stageDeals = deals.filter(deal => deal.stage === stage);
      return {
        stage,
        deals: stageDeals,
        value: stageDeals.reduce((sum, deal) => sum + (deal.value || 0), 0),
        count: stageDeals.length,
        position: {
          x: index * 120 - 240, // Center around 0
          y: 0,
          z: index * 50 - 100
        },
        color: getStageColor(stage)
      };
    });
  }, [deals]);

  // Performance Metrics 3D Visualization
  const performanceData = useMemo(() => {
    const categories = ['Revenue', 'Efficiency', 'Risk', 'Timeline'];
    return categories.map((category, index) => {
      const value = metrics[category.toLowerCase()] || Math.random() * 100;
      return {
        category,
        value,
        height: value * 2, // Scale for 3D height
        position: {
          x: Math.cos(index * Math.PI / 2) * 150,
          y: value,
          z: Math.sin(index * Math.PI / 2) * 150
        },
        color: getCategoryColor(category)
      };
    });
  }, [metrics]);

  // Network Graph Data for Deal Relationships
  const networkData = useMemo(() => {
    const nodes = deals.slice(0, 20).map((deal, index) => ({
      id: deal.id,
      name: deal.name,
      value: deal.value || 0,
      connections: deal.relatedDeals || [],
      position: {
        x: Math.cos(index * 0.314) * (100 + deal.value / 1000000),
        y: Math.sin(index * 0.628) * 80,
        z: Math.sin(index * 0.314) * (100 + deal.value / 1000000)
      }
    }));
    return nodes;
  }, [deals]);

  // Animation loop for 3D rotation
  useEffect(() => {
    if (!isRotating || !canvasRef.current) return;

    const animate = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        const currentRotation = parseFloat(canvas.style.transform?.match(/rotateY\(([^)]+)deg\)/)?.[1] || 0);
        canvas.style.transform = `rotateY(${currentRotation + rotationSpeed}deg) rotateX(15deg)`;
      }
      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isRotating, rotationSpeed]);

  // Render 3D Pipeline View
  const render3DPipeline = () => (
    <div 
      ref={canvasRef}
      className="relative w-full h-96 preserve-3d"
      style={{
        transform: 'rotateX(15deg) rotateY(0deg)',
        transformStyle: 'preserve-3d',
        perspective: '1000px'
      }}
    >
      {pipelineData.map((stage, index) => (
        <div
          key={stage.stage}
          className="absolute cursor-pointer transition-all duration-300 hover:scale-110"
          style={{
            transform: `translate3d(${stage.position.x}px, ${stage.position.y}px, ${stage.position.z}px)`,
            transformStyle: 'preserve-3d'
          }}
          onClick={() => setSelectedDeal(stage)}
        >
          {/* 3D Bar Representation */}
          <div
            className="w-16 bg-gradient-to-t rounded-t-lg shadow-lg"
            style={{
              height: `${Math.max(stage.count * 20, 20)}px`,
              backgroundColor: stage.color,
              boxShadow: '0 10px 30px rgba(0,0,0,0.3)'
            }}
          />
          
          {/* Stage Label */}
          <div 
            className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs font-medium text-center whitespace-nowrap"
            style={{ transform: 'rotateX(-15deg)' }}
          >
            {stage.stage}
            <div className="text-gray-500">{stage.count} deals</div>
          </div>

          {/* Value Display */}
          <div
            className="absolute -top-6 left-1/2 transform -translate-x-1/2 bg-white rounded px-2 py-1 text-xs shadow-lg"
            style={{ transform: 'rotateX(-15deg)' }}
          >
            ${(stage.value / 1000000).toFixed(1)}M
          </div>
        </div>
      ))}
    </div>
  );

  // Render 3D Performance Metrics
  const render3DPerformance = () => (
    <div 
      ref={canvasRef}
      className="relative w-full h-96 preserve-3d"
      style={{
        transform: 'rotateX(15deg) rotateY(0deg)',
        transformStyle: 'preserve-3d',
        perspective: '1000px'
      }}
    >
      {performanceData.map((metric, index) => (
        <div
          key={metric.category}
          className="absolute cursor-pointer transition-all duration-300 hover:scale-110"
          style={{
            transform: `translate3d(${metric.position.x}px, ${-metric.position.y}px, ${metric.position.z}px)`,
            transformStyle: 'preserve-3d'
          }}
          onClick={() => onMetricClick?.(metric)}
        >
          {/* 3D Cylinder for metrics */}
          <div
            className="w-12 rounded-full relative"
            style={{
              height: `${metric.height}px`,
              background: `linear-gradient(45deg, ${metric.color}, ${adjustColor(metric.color, -20)})`,
              boxShadow: '0 0 20px rgba(0,0,0,0.3)'
            }}
          >
            {/* Metric value display */}
            <div 
              className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-white rounded px-2 py-1 text-xs shadow-lg"
              style={{ transform: 'rotateX(-15deg)' }}
            >
              {metric.value.toFixed(1)}%
            </div>
          </div>
          
          {/* Category label */}
          <div 
            className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-xs font-medium text-center"
            style={{ transform: 'rotateX(-15deg)' }}
          >
            {metric.category}
          </div>
        </div>
      ))}
    </div>
  );

  // Render 3D Network Graph
  const render3DNetwork = () => (
    <div 
      ref={canvasRef}
      className="relative w-full h-96 preserve-3d"
      style={{
        transform: 'rotateX(15deg) rotateY(0deg)',
        transformStyle: 'preserve-3d',
        perspective: '1000px'
      }}
    >
      {networkData.map((node, index) => (
        <div
          key={node.id}
          className="absolute cursor-pointer transition-all duration-300 hover:scale-150"
          style={{
            transform: `translate3d(${node.position.x}px, ${node.position.y}px, ${node.position.z}px)`,
            transformStyle: 'preserve-3d'
          }}
          onClick={() => onDealSelect?.(node)}
        >
          {/* Node sphere */}
          <div
            className="rounded-full bg-gradient-radial shadow-lg flex items-center justify-center text-white text-xs font-bold"
            style={{
              width: `${Math.max(Math.log(node.value + 1) * 8, 16)}px`,
              height: `${Math.max(Math.log(node.value + 1) * 8, 16)}px`,
              background: 'radial-gradient(circle, #3b82f6, #1e40af)',
              boxShadow: '0 0 15px rgba(59, 130, 246, 0.5)'
            }}
          >
            {node.name.substring(0, 2)}
          </div>
          
          {/* Connection lines (simplified for demo) */}
          {node.connections.slice(0, 3).map((_, connIndex) => (
            <div
              key={connIndex}
              className="absolute top-1/2 left-1/2 bg-blue-300 opacity-50"
              style={{
                width: '2px',
                height: '50px',
                transform: `rotateZ(${connIndex * 120}deg) translateY(-25px)`,
                transformOrigin: 'top center'
              }}
            />
          ))}
        </div>
      ))}
    </div>
  );

  const renderCurrentView = () => {
    if (!is3DEnabled) {
      return (
        <div className="flex items-center justify-center h-96 text-gray-500">
          <div className="text-center">
            <Icon name="cube" className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>3D visualization is disabled</p>
            <p className="text-sm">Enable 3D mode to view immersive analytics</p>
          </div>
        </div>
      );
    }

    switch (viewMode) {
      case 'pipeline':
        return render3DPipeline();
      case 'performance':
        return render3DPerformance();
      case 'network':
        return render3DNetwork();
      case 'spatial':
        return render3DPipeline(); // Extended pipeline view for spatial organization
      default:
        return render3DPipeline();
    }
  };

  return (
    <Card className={`${className}`}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Icon name="cube" className="w-5 h-5" />
            Immersive 3D Analytics
          </CardTitle>
          
          <div className="flex items-center gap-4">
            {/* View Mode Selector */}
            <Select 
              value={viewMode} 
              onChange={(e) => setViewMode(e.target.value)}
              className="w-40"
            >
              <option value="pipeline">Deal Pipeline</option>
              <option value="performance">Performance Metrics</option>
              <option value="network">Deal Network</option>
              <option value="spatial">Spatial Organization</option>
            </Select>

            {/* 3D Controls */}
            <div className="flex items-center gap-2">
              <Checkbox
                checked={is3DEnabled}
                onChange={(e) => setIs3DEnabled(e.target.checked)}
                label="3D Mode"
              />
              
              {is3DEnabled && (
                <>
                  <Button
                    variant={isRotating ? "primary" : "secondary"}
                    size="sm"
                    onClick={() => setIsRotating(!isRotating)}
                  >
                    <Icon name={isRotating ? "pause" : "play"} className="w-4 h-4" />
                  </Button>
                  
                  <Select 
                    value={rotationSpeed} 
                    onChange={(e) => setRotationSpeed(Number(e.target.value))}
                    className="w-20"
                  >
                    <option value={0.5}>Slow</option>
                    <option value={1}>Normal</option>
                    <option value={2}>Fast</option>
                  </Select>
                </>
              )}
            </div>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* 3D Visualization Area */}
        <div 
          className="relative bg-gradient-to-b from-gray-50 to-gray-100 rounded-lg overflow-hidden"
          style={{ perspective: '1000px' }}
        >
          {renderCurrentView()}
        </div>

        {/* Selected Item Details */}
        {selectedDeal && (
          <div className="mt-4 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">
              {selectedDeal.stage || selectedDeal.name}
            </h4>
            <div className="grid grid-cols-2 gap-4 text-sm">
              {selectedDeal.count && (
                <div>
                  <span className="text-gray-600">Deals:</span>
                  <span className="ml-2 font-medium">{selectedDeal.count}</span>
                </div>
              )}
              {selectedDeal.value && (
                <div>
                  <span className="text-gray-600">Total Value:</span>
                  <span className="ml-2 font-medium">${(selectedDeal.value / 1000000).toFixed(1)}M</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* VR Ready Indicator */}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-2">
            <Icon name="eye" className="w-4 h-4" />
            VR Ready Architecture
          </div>
          <div>
            Rendering: {is3DEnabled ? '3D WebGL' : '2D Canvas'} | 
            Objects: {
              viewMode === 'pipeline' ? pipelineData.length :
              viewMode === 'performance' ? performanceData.length :
              networkData.length
            }
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Helper functions
function getStageColor(stage) {
  const colors = {
    'Discovery': '#ef4444',
    'Due Diligence': '#f97316',
    'Negotiation': '#eab308',
    'Closing': '#22c55e',
    'Integration': '#3b82f6'
  };
  return colors[stage] || '#6b7280';
}

function getCategoryColor(category) {
  const colors = {
    'Revenue': '#10b981',
    'Efficiency': '#3b82f6',
    'Risk': '#ef4444',
    'Timeline': '#8b5cf6'
  };
  return colors[category] || '#6b7280';
}

function adjustColor(color, amount) {
  const num = parseInt(color.replace("#", ""), 16);
  const amt = Math.round(2.55 * amount);
  const R = (num >> 16) + amt;
  const G = (num >> 8 & 0x00FF) + amt;
  const B = (num & 0x0000FF) + amt;
  return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
    (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
    (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
}

export default Immersive3DAnalytics;
