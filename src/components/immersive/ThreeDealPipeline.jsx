import React, { Suspense, useRef, useState, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text, Box, Sphere, Line } from '@react-three/drei';
import { Vector3 } from 'three';
import * as THREE from 'three';

// 3D Deal Node Component
function DealNode({ deal, position, onClick, isSelected }) {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.01;
      if (hovered) {
        meshRef.current.scale.setScalar(1.2);
      } else {
        meshRef.current.scale.setScalar(1);
      }
    }
  });

  const color = useMemo(() => {
    switch (deal.status) {
      case 'active':
        return '#10b981'; // green
      case 'pending':
        return '#f59e0b'; // yellow
      case 'completed':
        return '#3b82f6'; // blue
      case 'cancelled':
        return '#ef4444'; // red
      default:
        return '#6b7280'; // gray
    }
  }, [deal.status]);

  return (
    <group position={position}>
      <Sphere
        ref={meshRef}
        args={[0.5, 32, 32]}
        onClick={onClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <meshStandardMaterial 
          color={color} 
          transparent 
          opacity={isSelected ? 0.8 : 0.6}
          roughness={0.3}
          metalness={0.1}
        />
      </Sphere>
      
      {/* Deal Value Indicator */}
      <Text
        position={[0, 1, 0]}
        fontSize={0.2}
        color="white"
        anchorX="center"
        anchorY="middle"
      >
        ${(deal.value / 1000000).toFixed(1)}M
      </Text>
      
      {/* Deal Name */}
      <Text
        position={[0, -1, 0]}
        fontSize={0.15}
        color="white"
        anchorX="center"
        anchorY="middle"
        maxWidth={2}
      >
        {deal.name}
      </Text>
    </group>
  );
}

// Connection Lines between Related Deals
function DealConnections({ deals, connections }) {
  return (
    <>
      {connections.map((connection, index) => {
        const startDeal = deals.find(d => d.id === connection.from);
        const endDeal = deals.find(d => d.id === connection.to);
        
        if (!startDeal || !endDeal) return null;
        
        const points = [
          new Vector3(...startDeal.position),
          new Vector3(...endDeal.position)
        ];
        
        return (
          <Line
            key={index}
            points={points}
            color="#64748b"
            lineWidth={2}
            transparent
            opacity={0.6}
          />
        );
      })}
    </>
  );
}

// 3D Environment/Scene
function DealPipelineScene({ deals, onDealSelect, selectedDeal }) {
  const { camera } = useThree();
  
  // Position deals in 3D space based on their stage and timeline
  const positionedDeals = useMemo(() => {
    return deals.map((deal, index) => {
      const angle = (index / deals.length) * Math.PI * 2;
      const radius = 5;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      
      // Y position based on deal value (higher value = higher position)
      const y = (deal.value / 100000000) * 3; // Scale to reasonable height
      
      return {
        ...deal,
        position: [x, y, z]
      };
    });
  }, [deals]);

  // Generate connections based on deal relationships
  const connections = useMemo(() => {
    const conns = [];
    positionedDeals.forEach((deal, i) => {
      // Connect deals from the same company or sector
      positionedDeals.forEach((otherDeal, j) => {
        if (i < j && deal.sector === otherDeal.sector) {
          conns.push({ from: deal.id, to: otherDeal.id });
        }
      });
    });
    return conns;
  }, [positionedDeals]);

  return (
    <>
      {/* Ambient and directional lighting */}
      <ambientLight intensity={0.4} />
      <directionalLight position={[10, 10, 5]} intensity={0.8} />
      <pointLight position={[-10, -10, -5]} intensity={0.4} />

      {/* Deal Nodes */}
      {positionedDeals.map((deal) => (
        <DealNode
          key={deal.id}
          deal={deal}
          position={deal.position}
          onClick={() => onDealSelect(deal)}
          isSelected={selectedDeal?.id === deal.id}
        />
      ))}

      {/* Deal Connections */}
      <DealConnections deals={positionedDeals} connections={connections} />

      {/* Reference Grid */}
      <gridHelper args={[20, 20, '#404040', '#404040']} />
      
      {/* Orbit Controls */}
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={3}
        maxDistance={20}
      />
    </>
  );
}

// Loading Fallback
function LoadingFallback() {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-white text-xl">Loading 3D Pipeline...</div>
    </div>
  );
}

// Main 3D Deal Pipeline Component
export default function ThreeDealPipeline({ deals = [], className = '' }) {
  const [selectedDeal, setSelectedDeal] = useState(null);

  const handleDealSelect = (deal) => {
    setSelectedDeal(deal);
    console.log('Selected deal:', deal);
  };

  return (
    <div className={`w-full h-96 bg-gray-900 rounded-lg ${className}`}>
      {/* 3D Canvas */}
      <Canvas
        camera={{ position: [10, 5, 10], fov: 60 }}
        style={{ width: '100%', height: '100%' }}
      >
        <Suspense fallback={<LoadingFallback />}>
          <DealPipelineScene
            deals={deals}
            onDealSelect={handleDealSelect}
            selectedDeal={selectedDeal}
          />
        </Suspense>
      </Canvas>

      {/* Deal Details Overlay */}
      {selectedDeal && (
        <div className="absolute top-4 left-4 bg-gray-800 bg-opacity-90 text-white p-4 rounded-lg max-w-xs">
          <h3 className="font-semibold text-lg mb-2">{selectedDeal.name}</h3>
          <div className="space-y-1 text-sm">
            <p><span className="text-gray-300">Value:</span> ${(selectedDeal.value / 1000000).toFixed(1)}M</p>
            <p><span className="text-gray-300">Status:</span> {selectedDeal.status}</p>
            <p><span className="text-gray-300">Sector:</span> {selectedDeal.sector}</p>
            <p><span className="text-gray-300">Stage:</span> {selectedDeal.stage}</p>
          </div>
          <button
            onClick={() => setSelectedDeal(null)}
            className="mt-2 text-xs text-gray-400 hover:text-white"
          >
            Close
          </button>
        </div>
      )}

      {/* Controls Help */}
      <div className="absolute bottom-4 right-4 bg-gray-800 bg-opacity-75 text-white p-2 rounded text-xs">
        <p>🖱️ Drag to rotate • 🔍 Scroll to zoom • Click deals for details</p>
      </div>
    </div>
  );
}
